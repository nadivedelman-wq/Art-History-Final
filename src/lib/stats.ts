import { TERMS } from '../content/terms';
import { UNITS } from '../content/units';
import type { ProgressState, UnitId } from '../types';
import { masteryOf } from './store';

export type HeatStatus = 'unknown' | 'learning' | 'missed' | 'mastered';

/** Heat status from REAL attempts only. Unattempted terms are always "unknown". */
export function heatStatus(s: ProgressState, termId: string, now = Date.now()): HeatStatus {
  const tp = s.terms[termId];
  const m = masteryOf(tp, now);
  if (m === 'unknown') return 'unknown';
  if (m === 'mastered') return 'mastered';
  return tp!.lastResult === 'incorrect' ? 'missed' : 'learning';
}

export interface UnitStat { unit: UnitId; name: string; total: number; attempted: number; mastered: number; accuracy: number | null }

export function unitStats(s: ProgressState, now = Date.now()): UnitStat[] {
  return UNITS.map((u) => {
    const terms = TERMS.filter((t) => t.units.includes(u.id));
    let attempted = 0; let mastered = 0; let correct = 0; let answered = 0;
    for (const t of terms) {
      const tp = s.terms[t.id];
      if (!tp || !tp.attempts) continue;
      attempted++;
      correct += tp.correct; answered += tp.attempts;
      if (masteryOf(tp, now) === 'mastered') mastered++;
    }
    return { unit: u.id, name: u.name, total: terms.length, attempted, mastered, accuracy: answered ? correct / answered : null };
  });
}

export function overall(s: ProgressState, now = Date.now()) {
  let attempted = 0; let mastered = 0; let due = 0;
  for (const t of TERMS) {
    const tp = s.terms[t.id];
    if (!tp || !tp.attempts) continue;
    attempted++;
    if (masteryOf(tp, now) === 'mastered') mastered++;
    if (tp.due <= now) due++;
  }
  const week = s.attempts.filter((a) => a.correct !== null && now - a.at < 7 * 86400000);
  const accuracy7 = week.length ? week.filter((a) => a.correct).length / week.length : null;
  return { total: TERMS.length, attempted, mastered, learning: attempted - mastered, unknown: TERMS.length - attempted, due, accuracy7, answered7: week.length };
}

export function topConfusions(s: ProgressState, n = 6): { a: string; b: string; count: number }[] {
  return Object.entries(s.confusions)
    .sort((x, y) => y[1] - x[1])
    .slice(0, n)
    .map(([k, count]) => { const [a, b] = k.split('|'); return { a, b, count }; });
}
