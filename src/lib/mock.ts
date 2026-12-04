import type { Mcq, MockConfig } from '../types';

export const DEFAULT_MOCK: MockConfig = {
  mcq: 20, short: 3, essay: 1, icon: 1,
  // Invented practice weights: NOT your professor's grading scheme. Edit freely.
  weights: { mcq: 40, short: 25, essay: 25, icon: 10 },
  minutes: 90, mode: 'exam',
};

export interface MockInProgress {
  config: MockConfig;
  startedAt: number;
  elapsed: number;
  mcqs: Mcq[]; // already option-shuffled, so the order is stable across reloads
  mcqAnswers: Record<string, number>;
  shortIds: string[];
  shortAnswers: Record<string, string>;
  essayId?: string;
  essayText: string;
  iconId?: string;
  iconAnswers: Record<string, string>;
  submitted?: boolean;
  selfScores: Record<string, number>; // section item id -> points
}

/** Objective (auto-graded) part: multiple choice only. Unanswered counts as wrong. */
export function gradeObjective(mcqs: Mcq[], answers: Record<string, number>) {
  const earned = mcqs.filter((m) => answers[m.id] === m.answerIndex).length;
  return { earned, possible: mcqs.length, unanswered: mcqs.filter((m) => answers[m.id] === undefined).length };
}

/**
 * Weighted estimate, only over sections that have a score. Sections that are
 * empty (count 0) or not yet self-scored are excluded rather than counted as 0,
 * and the result says which sections it includes.
 */
export function weightedEstimate(
  parts: { key: keyof MockConfig['weights']; earned: number | null; possible: number }[],
  weights: MockConfig['weights'],
): { percent: number | null; included: string[]; excluded: string[] } {
  let wsum = 0; let acc = 0;
  const included: string[] = []; const excluded: string[] = [];
  for (const p of parts) {
    if (p.possible <= 0) continue;
    if (p.earned === null) { excluded.push(p.key); continue; }
    const w = Math.max(0, weights[p.key] ?? 0);
    if (!w) { excluded.push(p.key); continue; }
    wsum += w; acc += w * (p.earned / p.possible);
    included.push(p.key);
  }
  return { percent: wsum ? Math.round((acc / wsum) * 1000) / 10 : null, included, excluded };
}
