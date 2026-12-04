import { TERMS, TERM_BY_ID } from '../content/terms';
import { UNIT_BY_ID } from '../content/units';
import type { Mcq, ProgressState, Term, UnitId } from '../types';
import { allMcqs } from './mcqGen';
import { masteryOf } from './store';
import { shuffle } from './text';

export interface StudyFilters {
  units: UnitId[]; // empty = all
  difficulty: number[]; // empty = all
  scope: 'all' | 'new' | 'cumulative';
  missedOnly: boolean;
  origin: 'all' | 'review-slide' | 'midterm-list' | 'extra';
}

export const DEFAULT_FILTERS: StudyFilters = { units: [], difficulty: [], scope: 'all', missedOnly: false, origin: 'all' };

export function termMatchesFilters(t: Term, f: StudyFilters, s: ProgressState): boolean {
  if (f.units.length && !t.units.some((u) => f.units.includes(u))) return false;
  if (f.difficulty.length && !f.difficulty.includes(t.difficulty)) return false;
  if (f.scope !== 'all' && !t.units.some((u) => UNIT_BY_ID[u].scope === f.scope)) return false;
  if (f.origin !== 'all' && !t.origins.includes(f.origin)) return false;
  if (f.missedOnly && !((s.terms[t.id]?.incorrect ?? 0) > 0)) return false;
  return true;
}

export interface Priority { termId: string; score: number; reason: string }

/**
 * Review priority, highest first:
 * 1. overdue terms that were already studied (most errors / most overdue first)
 * 2. repeatedly missed terms (≥2 errors, not mastered)
 * 3. correct answers given with LOW confidence
 * 4. unattempted terms
 * 5. everything else by due date
 */
export function termPriority(termId: string, s: ProgressState, now = Date.now()): Priority {
  const tp = s.terms[termId];
  if (!tp || tp.attempts === 0) return { termId, score: 400, reason: 'New — not attempted yet' };
  const overdueDays = (now - tp.due) / 86400000;
  if (tp.due <= now) return { termId, score: 1000 + tp.incorrect * 10 + Math.min(overdueDays, 30), reason: tp.lastResult === 'incorrect' ? 'Missed — retry now' : 'Due for review' };
  if (tp.incorrect >= 2 && masteryOf(tp, now) !== 'mastered') return { termId, score: 800 + tp.incorrect, reason: 'Repeatedly missed' };
  if (tp.lastResult === 'correct' && tp.lastConfidence === 'low') return { termId, score: 600, reason: 'Correct but low confidence' };
  return { termId, score: 100 - Math.min(overdueDays * -1, 99), reason: 'Scheduled later' };
}

export function reviewQueue(s: ProgressState, filters: StudyFilters = DEFAULT_FILTERS, now = Date.now()): Priority[] {
  return TERMS.filter((t) => termMatchesFilters(t, filters, s))
    .map((t) => termPriority(t.id, s, now))
    .sort((a, b) => b.score - a.score);
}

export interface BuildOptions {
  size: number;
  filters: StudyFilters;
  hasImage: (artworkId: string) => boolean;
  rand?: () => number;
  now?: number;
  kinds?: Mcq['kind'][];
}

/**
 * Build an adaptive MCQ session: walk the priority queue, pick one question per
 * term, avoiding items answered in the last 30 attempts and preferring a
 * question kind not used last time for that term. Ties are shuffled so
 * sessions differ.
 */
export function buildMcqSession(s: ProgressState, opts: BuildOptions): Mcq[] {
  const rand = opts.rand ?? Math.random;
  const recent = new Set(s.attempts.slice(-30).map((a) => a.itemId));
  const lastKindByTerm: Record<string, string> = {};
  const mcqIndex = new Map(allMcqs().map((m) => [m.id, m]));
  for (const a of s.attempts) {
    const m = mcqIndex.get(a.itemId);
    if (m) for (const t of a.termIds) lastKindByTerm[t] = m.kind;
  }
  const pool = allMcqs().filter((m) =>
    (!m.imageArtworkId || opts.hasImage(m.imageArtworkId))
    && (!opts.kinds || opts.kinds.includes(m.kind))
    && m.termIds.some((id) => TERM_BY_ID[id] && termMatchesFilters(TERM_BY_ID[id], opts.filters, s)),
  );
  const byTerm = new Map<string, Mcq[]>();
  for (const m of pool) {
    const key = m.termIds[0];
    if (!byTerm.has(key)) byTerm.set(key, []);
    byTerm.get(key)!.push(m);
  }
  // shuffle within equal priority bands for variety
  const queue = reviewQueue(s, opts.filters, opts.now);
  const bands = new Map<number, Priority[]>();
  for (const p of queue) {
    const band = Math.floor(p.score / 100);
    if (!bands.has(band)) bands.set(band, []);
    bands.get(band)!.push(p);
  }
  const ordered = [...bands.keys()].sort((a, b) => b - a).flatMap((b) => shuffle(bands.get(b)!, rand));

  const out: Mcq[] = [];
  const used = new Set<string>();
  for (const p of ordered) {
    if (out.length >= opts.size) break;
    const qs = (byTerm.get(p.termId) ?? []).filter((m) => !used.has(m.id));
    if (!qs.length) continue;
    const fresh = qs.filter((m) => !recent.has(m.id));
    const candidates = fresh.length ? fresh : qs;
    const differentKind = candidates.filter((m) => m.kind !== lastKindByTerm[p.termId]);
    const pickFrom = differentKind.length ? differentKind : candidates;
    const pick = pickFrom[Math.floor(rand() * pickFrom.length)];
    out.push(pick);
    used.add(pick.id);
  }
  return out;
}
