import { exportProgress, getState, importProgress, markCheckPassed, masteryOf, overrideAttempt, recordAttempt, reloadFromStorage, resetProgress, STORAGE_KEY, updateSettings } from '../lib/store';
import type { RecordInput } from '../lib/store';

const HOUR = 3600_000;
const base = (over: Partial<RecordInput> = {}): RecordInput => ({
  itemId: 'mcq-def-ashlar', kind: 'mcq', format: 'mcq', termIds: ['ashlar'], units: ['aegean-greek'],
  correct: true, answer: 'Ashlar', sessionId: 's1', ...over,
});

beforeEach(() => { localStorage.clear(); reloadFromStorage(); });

describe('persistence', () => {
  it('saves attempts to localStorage and restores them after reload', () => {
    recordAttempt(base());
    expect(localStorage.getItem(STORAGE_KEY)).toContain('mcq-def-ashlar');
    reloadFromStorage();
    expect(getState().attempts).toHaveLength(1);
    expect(getState().terms.ashlar.correct).toBe(1);
  });

  it('records mistakes and confusion pairs on wrong answers; a correct retry resolves them', () => {
    recordAttempt(base({ correct: false, chosenTermId: 'course', mistake: { prompt: 'p', yourAnswer: 'Course', correctAnswer: 'Ashlar', explanation: 'e' } }));
    expect(getState().mistakes).toHaveLength(1);
    expect(getState().confusions['ashlar|course']).toBe(1);
    recordAttempt(base());
    expect(getState().mistakes[0].resolved).toBe(true);
  });

  it('reset clears progress but keeps settings', () => {
    updateSettings({ sessionSize: 25 });
    recordAttempt(base());
    resetProgress(true);
    expect(getState().attempts).toHaveLength(0);
    expect(getState().settings.sessionSize).toBe(25);
    reloadFromStorage();
    expect(getState().attempts).toHaveLength(0);
  });

  it('export/import round-trips progress', () => {
    recordAttempt(base());
    const json = exportProgress();
    resetProgress();
    importProgress(json);
    expect(getState().attempts).toHaveLength(1);
    expect(getState().terms.ashlar).toBeDefined();
  });

  it('rejects invalid imports without touching existing progress', () => {
    recordAttempt(base());
    expect(() => importProgress('not json')).toThrow();
    expect(() => importProgress(JSON.stringify({ version: 99 }))).toThrow();
    expect(getState().attempts).toHaveLength(1);
  });
});

describe('mastery rule', () => {
  it('unattempted is unknown, never mastered', () => {
    expect(masteryOf(undefined)).toBe('unknown');
    expect(getState().terms.ashlar).toBeUndefined();
  });

  it('three correct answers in ONE session is not mastery', () => {
    const t0 = Date.now();
    for (let i = 0; i < 3; i++) recordAttempt(base({ sessionId: 'same' }), t0 + i * 25 * HOUR);
    expect(masteryOf(getState().terms.ashlar, t0 + 80 * HOUR)).toBe('learning');
  });

  it('three sessions plus delayed recall and no recent error is mastery', () => {
    const t0 = Date.now() - 100 * HOUR;
    recordAttempt(base({ sessionId: 'a' }), t0);
    recordAttempt(base({ sessionId: 'b' }), t0 + 2 * HOUR);
    expect(masteryOf(getState().terms.ashlar, t0 + 3 * HOUR)).toBe('learning'); // no delayed recall yet
    recordAttempt(base({ sessionId: 'c' }), t0 + 24 * HOUR);
    expect(masteryOf(getState().terms.ashlar, t0 + 25 * HOUR)).toBe('mastered');
  });

  it('a recent error removes mastery', () => {
    const t0 = Date.now() - 100 * HOUR;
    ['a', 'b', 'c'].forEach((s, i) => recordAttempt(base({ sessionId: s }), t0 + i * 24 * HOUR));
    recordAttempt(base({ sessionId: 'd', correct: false }), t0 + 72 * HOUR);
    recordAttempt(base({ sessionId: 'e' }), t0 + 73 * HOUR);
    expect(masteryOf(getState().terms.ashlar, t0 + 74 * HOUR)).toBe('learning');
  });
});

describe('mastery check', () => {
  it('passing a mastery check marks an in-progress term mastered right away', () => {
    const t0 = Date.now() - 10 * HOUR;
    recordAttempt(base({ sessionId: 'a', correct: false }), t0);
    recordAttempt(base({ sessionId: 'check' }), t0 + HOUR);
    expect(masteryOf(getState().terms.ashlar, t0 + HOUR)).toBe('learning');
    markCheckPassed(['ashlar'], t0 + HOUR);
    expect(masteryOf(getState().terms.ashlar, t0 + 2 * HOUR)).toBe('mastered');
  });

  it('a wrong answer after the check sends the term back to learning', () => {
    const t0 = Date.now() - 10 * HOUR;
    recordAttempt(base({ sessionId: 'check' }), t0);
    markCheckPassed(['ashlar'], t0);
    recordAttempt(base({ sessionId: 'later', correct: false }), t0 + 2 * HOUR);
    recordAttempt(base({ sessionId: 'later2' }), t0 + 3 * HOUR);
    expect(masteryOf(getState().terms.ashlar, t0 + 4 * HOUR)).toBe('learning');
  });

  it('never marks a term that was never answered', () => {
    markCheckPassed(['ashlar']);
    expect(getState().terms.ashlar).toBeUndefined();
  });
});

describe('practically-correct override', () => {
  it('turns a wrong answer into a correct one and undoes its side effects', () => {
    const t0 = Date.now() - HOUR;
    const id = recordAttempt(base({ correct: false, chosenTermId: 'course', mistake: { prompt: 'p', yourAnswer: 'ashler', correctAnswer: 'Ashlar', explanation: 'e' } }), t0);
    expect(getState().terms.ashlar.lastResult).toBe('incorrect');
    overrideAttempt(id, t0 + 1000);
    const tp = getState().terms.ashlar;
    expect(tp.correct).toBe(1);
    expect(tp.incorrect).toBe(0);
    expect(tp.recentErrors).toHaveLength(0);
    expect(tp.lastResult).toBe('correct');
    expect(tp.due).toBeGreaterThan(t0 + 20 * HOUR);
    expect(getState().mistakes).toHaveLength(0);
    expect(getState().confusions['ashlar|course']).toBeUndefined();
    const a = getState().attempts.find((x) => x.id === id)!;
    expect(a.correct).toBe(true);
    expect(a.overridden).toBe(true);
  });

  it('does nothing to an answer that was already correct', () => {
    const id = recordAttempt(base());
    const before = JSON.stringify(getState().terms.ashlar);
    overrideAttempt(id);
    expect(JSON.stringify(getState().terms.ashlar)).toBe(before);
  });
});

describe('manual mastery', () => {
  it('marks unattempted terms mastered and drops them on a later miss', async () => {
    const { markMasteredManually, unmarkMastered } = await import('../lib/store');
    resetProgress(false);
    markMasteredManually(['apse']);
    expect(masteryOf(getState().terms.apse)).toBe('mastered');
    recordAttempt({ itemId: 'x', kind: 'flashcard', format: 'flashcard', termIds: ['apse'], units: [], correct: false, answer: '', sessionId: 's' });
    expect(masteryOf(getState().terms.apse)).toBe('learning');
    markMasteredManually(['apse'], Date.now() + 1000);
    expect(masteryOf(getState().terms.apse, Date.now() + 2000)).toBe('mastered');
    unmarkMastered(['apse']);
    expect(masteryOf(getState().terms.apse)).not.toBe('mastered');
  });
});
