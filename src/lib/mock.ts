import type { Mcq, MockConfig } from '../types';

export const DEFAULT_MOCK: MockConfig = {
  mcq: 20, short: 3, essay: 1, icon: 2, iconChoices: 5,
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
  /** Iconography: the works offered (e.g. 5), the ones you chose (e.g. 2), and your analysis of each. */
  iconOptions: string[];
  iconChosen: string[];
  iconWork: Record<string, Record<string, string>>;
  /** Older saves: a single assigned work. Converted by upgradeMock(). */
  iconId?: string;
  iconAnswers?: Record<string, string>;
  submitted?: boolean;
  selfScores: Record<string, number>; // section item id -> points
}

/** How many iconography works must be analyzed (never more than are offered). */
export function iconRequired(m: MockInProgress): number {
  return Math.min(m.config.icon, m.iconOptions.length);
}

/** Converts an exam saved before the "choose N of 5" format so it still loads. */
export function upgradeMock(m: MockInProgress): MockInProgress {
  if (Array.isArray(m.iconOptions)) return m;
  const id = m.iconId;
  return {
    ...m,
    config: { ...m.config, icon: id ? 1 : 0, iconChoices: id ? 1 : 0 },
    iconOptions: id ? [id] : [], iconChosen: id ? [id] : [], iconWork: id ? { [id]: m.iconAnswers ?? {} } : {},
  };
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
