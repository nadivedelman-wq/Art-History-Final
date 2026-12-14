import { useSyncExternalStore } from 'react';
import type {
  Attempt, Confidence, EssayDraft, ItemKind, ExamFormat, MistakeEntry, MockFinalRecord, ProgressState, Settings, TermProgress, UnitId,
} from '../types';

/*
 * Local-first persistence. Everything lives in localStorage under one key so it
 * can be exported/imported as JSON. Nothing is sent anywhere.
 */

export const STORAGE_KEY = 'arth110-study-center:v1';
const DAY = 24 * 60 * 60 * 1000;

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  sessionSize: 10,
  aiOptIn: false,
  familiarImages: [],
  showConfidence: true,
};

export function emptyState(): ProgressState {
  return {
    version: 1, attempts: [], terms: {}, mistakes: [], confusions: {}, essays: {}, iconDrafts: {},
    mockFinals: [], settings: { ...DEFAULT_SETTINGS }, sessions: [],
  };
}

function load(): ProgressState {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return sanitize(JSON.parse(raw));
  } catch {
    return emptyState();
  }
}

/** Validate/merge imported data so a malformed file can't break the app. */
export function sanitize(data: unknown): ProgressState {
  const base = emptyState();
  if (!data || typeof data !== 'object') throw new Error('Not a progress file');
  const d = data as Partial<ProgressState>;
  if (d.version !== 1) throw new Error('Unsupported progress file version');
  return {
    ...base,
    attempts: Array.isArray(d.attempts) ? d.attempts.filter((a) => a && typeof a.itemId === 'string') : [],
    terms: d.terms && typeof d.terms === 'object' ? d.terms : {},
    mistakes: Array.isArray(d.mistakes) ? d.mistakes : [],
    confusions: d.confusions && typeof d.confusions === 'object' ? d.confusions : {},
    essays: d.essays && typeof d.essays === 'object' ? d.essays : {},
    iconDrafts: d.iconDrafts && typeof d.iconDrafts === 'object' ? d.iconDrafts : {},
    mockFinals: Array.isArray(d.mockFinals) ? d.mockFinals : [],
    mockInProgress: d.mockInProgress,
    settings: { ...DEFAULT_SETTINGS, ...(d.settings ?? {}) },
    sessions: Array.isArray(d.sessions) ? d.sessions : [],
  };
}

let state: ProgressState = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or unavailable: keep in memory */
  }
}

export function getState(): ProgressState {
  return state;
}

export function setState(updater: (s: ProgressState) => ProgressState) {
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(selector: (s: ProgressState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}

/** Re-read from storage (used by tests to simulate a reload). */
export function reloadFromStorage() {
  state = load();
  listeners.forEach((l) => l());
}

export function resetProgress(keepSettings = true) {
  const settings = state.settings;
  setState(() => ({ ...emptyState(), settings: keepSettings ? settings : { ...DEFAULT_SETTINGS } }));
}

export function exportProgress(): string {
  return JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
}

export function importProgress(json: string) {
  const parsed = sanitize(JSON.parse(json));
  setState(() => parsed);
}

export function updateSettings(patch: Partial<Settings>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

// ---------------- sessions ----------------

export function startSession(mode: string): string {
  const id = `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  setState((s) => ({ ...s, sessions: [...s.sessions.slice(-199), { id, startedAt: Date.now(), mode }] }));
  return id;
}

// ---------------- term scheduling ----------------

function newTermProgress(now: number): TermProgress {
  return {
    attempts: 0, correct: 0, incorrect: 0, correctSessions: [], correctTimes: [], lastSeen: now,
    lastResult: 'incorrect', due: now, interval: 0, ease: 2.3, recentErrors: [],
  };
}

/**
 * Update a term's spaced-repetition record.
 * - Wrong: due again in 10 minutes (correction retry), ease drops.
 * - Correct: interval grows (1 → ~2.3 → ~5 days...). Low-confidence correct
 *   answers grow half as fast and are prioritized for review.
 */
export function scheduleTerm(tp: TermProgress | undefined, correct: boolean, sessionId: string, now: number, confidence?: Confidence): TermProgress {
  const p = { ...(tp ?? newTermProgress(now)) };
  p.attempts += 1;
  p.lastSeen = now;
  p.lastConfidence = confidence;
  if (correct) {
    p.correct += 1;
    p.lastResult = 'correct';
    if (!p.correctSessions.includes(sessionId)) p.correctSessions = [...p.correctSessions, sessionId].slice(-10);
    p.correctTimes = [...p.correctTimes, now].slice(-10);
    let next = p.interval <= 0 ? 1 : p.interval * p.ease;
    if (confidence === 'low') next = Math.max(1, next * 0.5);
    if (confidence === 'high') p.ease = Math.min(3, p.ease + 0.05);
    p.interval = Math.round(next * 10) / 10;
    p.due = now + p.interval * DAY;
  } else {
    p.incorrect += 1;
    p.lastResult = 'incorrect';
    p.ease = Math.max(1.3, p.ease - 0.2);
    p.interval = 0;
    p.due = now + 10 * 60 * 1000;
    p.recentErrors = [...p.recentErrors, now].slice(-5);
  }
  return p;
}

export type Mastery = 'unknown' | 'learning' | 'mastered';

/**
 * Documented mastery rule (also shown in Settings → “How mastery works”):
 * MASTERED requires ALL of:
 *   1. at least 3 correct answers in 3 different study sessions,
 *   2. at least one “delayed recall”: a correct answer ≥ 20 hours after the first correct answer,
 *   3. the most recent answer was correct, and no error in the last 3 days.
 * OR, as a direct route: the term passed a Mastery Check (typed recall AND a
 * multiple-choice question, both right on the first try) and every answer since
 * has been correct. A later wrong answer takes the term back to LEARNING.
 * You can also mark a term mastered yourself (manualMasteredAt); a later wrong
 * answer takes it back to LEARNING the same way.
 * UNKNOWN = never attempted. Everything else = LEARNING.
 * Unattempted material is never shown as mastered.
 */
export function masteryOf(tp: TermProgress | undefined, now = Date.now()): Mastery {
  if (tp?.manualMasteredAt !== undefined && (tp.attempts === 0 || tp.lastResult === 'correct') && !tp.recentErrors.some((t) => t >= tp.manualMasteredAt!)) return 'mastered';
  if (!tp || tp.attempts === 0) return 'unknown';
  const sessionsOk = tp.correctSessions.length >= 3;
  const first = tp.correctTimes[0];
  const delayed = first !== undefined && tp.correctTimes.some((t) => t - first >= 20 * 60 * 60 * 1000);
  const recentError = tp.recentErrors.some((t) => now - t < 3 * DAY);
  if (sessionsOk && delayed && tp.lastResult === 'correct' && !recentError) return 'mastered';
  if (tp.checkPassedAt !== undefined && tp.lastResult === 'correct' && !tp.recentErrors.some((t) => t >= tp.checkPassedAt!)) return 'mastered';
  return 'learning';
}

/** Records that these terms passed a Mastery Check now. */
export function markCheckPassed(termIds: string[], now = Date.now()) {
  setState((s) => {
    const terms = { ...s.terms };
    for (const id of termIds) if (terms[id]) terms[id] = { ...terms[id], checkPassedAt: now };
    return { ...s, terms };
  });
}

/** Marks terms mastered by your own call (for terms you already know). */
export function markMasteredManually(termIds: string[], now = Date.now()) {
  setState((s) => {
    const terms = { ...s.terms };
    for (const id of termIds) {
      const tp = terms[id] ?? newTermProgress(now);
      terms[id] = { ...tp, manualMasteredAt: now, lastResult: tp.attempts === 0 ? 'correct' : tp.lastResult === 'incorrect' ? 'correct' : tp.lastResult };
    }
    return { ...s, terms };
  });
}

/** Undoes a manual mark. */
export function unmarkMastered(termIds: string[]) {
  setState((s) => {
    const terms = { ...s.terms };
    for (const id of termIds) if (terms[id]) { const { manualMasteredAt: _m, ...rest } = terms[id]; void _m; terms[id] = rest; }
    return { ...s, terms };
  });
}

// ---------------- recording ----------------

export interface RecordInput {
  itemId: string;
  kind: ItemKind;
  format: ExamFormat;
  termIds: string[];
  units: UnitId[];
  correct: boolean | null;
  answer: string;
  sessionId: string;
  confidence?: Confidence;
  score?: number;
  maxScore?: number;
  scoreSource?: Attempt['scoreSource'];
  chosenTermId?: string;
  mistake?: Omit<MistakeEntry, 'id' | 'at' | 'resolved' | 'itemId' | 'kind' | 'termIds'>;
  /** Mock-exam answers are recorded but don't update spaced repetition until submitted. */
  skipSchedule?: boolean;
}

/** Records an answer and returns its attempt id (used by overrideAttempt). */
export function recordAttempt(input: RecordInput, now = Date.now()): string {
  const id = `a-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  setState((s) => {
    const attempt: Attempt = {
      id,
      itemId: input.itemId, kind: input.kind, format: input.format, termIds: input.termIds, units: input.units,
      correct: input.correct, score: input.score, maxScore: input.maxScore, scoreSource: input.scoreSource,
      confidence: input.confidence, answer: input.answer.slice(0, 5000), chosenTermId: input.chosenTermId,
      sessionId: input.sessionId, at: now,
    };
    const terms = { ...s.terms };
    if (input.correct !== null && !input.skipSchedule) {
      for (const id of input.termIds) terms[id] = scheduleTerm(terms[id], input.correct, input.sessionId, now, input.confidence);
    }
    const confusions = { ...s.confusions };
    if (input.correct === false && input.chosenTermId) {
      for (const id of input.termIds) {
        if (id === input.chosenTermId) continue;
        const key = [id, input.chosenTermId].sort().join('|');
        confusions[key] = (confusions[key] ?? 0) + 1;
      }
    }
    let mistakes = s.mistakes;
    if (input.correct === false && input.mistake) {
      mistakes = [
        { id: `m-${attempt.id}`, itemId: input.itemId, kind: input.kind, termIds: input.termIds, at: now, resolved: false, ...input.mistake },
        ...s.mistakes,
      ].slice(0, 500);
    } else if (input.correct === true) {
      // a correct retry resolves earlier mistakes on the same item
      mistakes = s.mistakes.map((m) => (m.itemId === input.itemId && !m.resolved ? { ...m, resolved: true } : m));
    }
    return { ...s, attempts: [...s.attempts, attempt].slice(-5000), terms, confusions, mistakes };
  });
  return id;
}

/**
 * “My answer was practically correct”: turns an auto-marked wrong answer into a
 * correct one. Undoes what the wrong answer did (error count, 10-minute retry,
 * mistake entry, confusion pair) and credits it as a correct answer instead.
 * The attempt is flagged `overridden` so the change stays visible in your data.
 */
export function overrideAttempt(attemptId: string, now = Date.now()) {
  setState((s) => {
    const a = s.attempts.find((x) => x.id === attemptId);
    if (!a || a.correct !== false) return s;
    const terms = { ...s.terms };
    for (const id of a.termIds) {
      const tp = terms[id];
      if (!tp) continue;
      const p = { ...tp };
      p.incorrect = Math.max(0, p.incorrect - 1);
      p.correct += 1;
      p.recentErrors = p.recentErrors.filter((t) => t !== a.at);
      p.correctTimes = [...p.correctTimes, a.at].sort((x, y) => x - y).slice(-10);
      if (!p.correctSessions.includes(a.sessionId)) p.correctSessions = [...p.correctSessions, a.sessionId].slice(-10);
      p.ease = Math.min(3, p.ease + 0.2);
      if (p.lastSeen === a.at) {
        // it was the latest answer on this term: schedule as a correct answer
        p.lastResult = 'correct';
        p.interval = Math.max(1, p.interval);
        p.due = now + p.interval * DAY;
      }
      terms[id] = p;
    }
    const confusions = { ...s.confusions };
    if (a.chosenTermId) {
      for (const id of a.termIds) {
        if (id === a.chosenTermId) continue;
        const key = [id, a.chosenTermId].sort().join('|');
        if (confusions[key]) confusions[key] -= 1;
        if (!confusions[key]) delete confusions[key];
      }
    }
    return {
      ...s,
      attempts: s.attempts.map((x) => (x.id === attemptId ? { ...x, correct: true, overridden: true } : x)),
      terms, confusions,
      mistakes: s.mistakes.filter((m) => m.id !== `m-${attemptId}`),
    };
  });
}

export function resolveMistake(id: string) {
  setState((s) => ({ ...s, mistakes: s.mistakes.map((m) => (m.id === id ? { ...m, resolved: true } : m)) }));
}

export function deleteMistake(id: string) {
  setState((s) => ({ ...s, mistakes: s.mistakes.filter((m) => m.id !== id) }));
}

export function saveEssay(promptId: string, patch: Partial<EssayDraft>) {
  setState((s) => {
    const prev = s.essays[promptId] ?? { promptId, text: '', outline: '', revisions: [], updatedAt: 0 };
    return { ...s, essays: { ...s.essays, [promptId]: { ...prev, ...patch, updatedAt: Date.now() } } };
  });
}

export function saveIconDraft(workId: string, answers: Record<string, string>) {
  setState((s) => ({ ...s, iconDrafts: { ...s.iconDrafts, [workId]: answers } }));
}

export function saveMockInProgress(data: unknown) {
  setState((s) => ({ ...s, mockInProgress: data }));
}

export function addMockFinal(rec: MockFinalRecord) {
  setState((s) => ({ ...s, mockFinals: [rec, ...s.mockFinals].slice(0, 50), mockInProgress: undefined }));
}

export function toggleFamiliar(workId: string) {
  setState((s) => {
    const set = new Set(s.settings.familiarImages);
    if (set.has(workId)) set.delete(workId); else set.add(workId);
    return { ...s, settings: { ...s.settings, familiarImages: [...set] } };
  });
}
