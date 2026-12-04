import { ARTWORK_BY_ID } from '../content/artworks';
import { ESSAY_RUBRIC } from '../content/essays';
import { TERM_BY_ID } from '../content/terms';
import type { EssayPrompt, RubricCriterion, ShortAnswerPrompt, UnseenWork } from '../types';
import { mentions, normalize } from './text';

/*
 * PROVISIONAL feedback only. Keyword/concept matching cannot tell whether an
 * answer is actually understood, so results are labeled “provisional” and the
 * student self-scores against the rubric. Student text is treated as data: it
 * is only searched for concepts, never executed or interpreted as instructions.
 */

export interface CriterionCheck {
  criterion: RubricCriterion;
  recognized: string[];
  missing: string[][];
  /** Suggested points from matching; NOT a grade. */
  suggested: number;
  checkable: boolean;
}

export interface ProvisionalResult {
  checks: CriterionCheck[];
  suggestedTotal: number;
  total: number;
  flags: string[];
  wordCount: number;
}

function wordsOf(title: string): string[] {
  const stop = new Set(['the', 'of', 'and', 'from', 'with', 'at', 'in', 'a', 'an', 'its', 'incl', 'or']);
  return normalize(title).split(' ').filter((w) => w.length > 3 && !stop.has(w));
}

/** Concept groups that count as naming one of the prompt's example artworks. */
export function exampleConcepts(p: ShortAnswerPrompt): string[][] {
  const ids = new Set([...p.artworkIds, ...(p.acceptableExamples ?? [])]);
  const group: string[] = [];
  for (const id of ids) {
    const art = ARTWORK_BY_ID[id];
    if (!art) continue;
    group.push(...wordsOf(art.title).filter((w) => w.length > 4).slice(0, 3));
  }
  return group.length ? [group] : [];
}

export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function gradeShortAnswer(p: ShortAnswerPrompt, answer: string): ProvisionalResult {
  const flags: string[] = [];
  const checks: CriterionCheck[] = p.rubric.criteria.map((c) => {
    let concepts = c.concepts ?? [];
    if (c.id === 'example') concepts = [...concepts, ...exampleConcepts(p)];
    if (!concepts.length) return { criterion: c, recognized: [], missing: [], suggested: 0, checkable: false };
    const recognized: string[] = [];
    const missing: string[][] = [];
    for (const group of concepts) {
      const hit = mentions(answer, group);
      if (hit) recognized.push(hit); else missing.push(group);
    }
    // For multi-concept criteria, any hit on an example group counts fully.
    const ratio = c.id === 'example' ? (recognized.length ? 1 : 0) : recognized.length / concepts.length;
    const suggested = Math.round(c.points * ratio * 2) / 2;
    return { criterion: c, recognized, missing, suggested, checkable: true };
  });
  for (const m of p.misconceptions ?? []) {
    if (mentions(answer, [m.pattern])) flags.push(m.note);
  }
  const wc = wordCount(answer);
  if (wc < 15) flags.push('Very short answer: a full-credit response usually needs a definition, an example and an explanation.');
  // Mentions a confusable term without the target term → possible mix-up.
  for (const id of p.termIds) {
    const t = TERM_BY_ID[id];
    if (!t) continue;
    const mentionsTarget = mentions(answer, [t.term.replace(/\s*\(.*\)/, ''), ...t.aliases]);
    for (const cid of t.confusableWith) {
      const c = TERM_BY_ID[cid];
      if (c && !p.termIds.includes(cid) && mentions(answer, [c.term.replace(/\s*\(.*\)/, '')]) && !mentionsTarget) {
        flags.push(`You mention “${c.term}” but not “${t.term}”. Check you have not confused them: ${t.commonConfusion ?? ''}`.trim());
      }
    }
  }
  return {
    checks,
    suggestedTotal: checks.reduce((s, c) => s + c.suggested, 0),
    total: p.rubric.total,
    flags,
    wordCount: wc,
  };
}

export interface EssayCheckResult {
  checks: { label: string; recognized: string[]; missing: string[][]; met: boolean }[];
  artworksMentioned: string[];
  termsMentioned: string[];
  wordCount: number;
  paragraphs: number;
  hasThesisLike: boolean;
  flags: string[];
}

export function checkEssay(p: EssayPrompt, text: string): EssayCheckResult {
  const checks = p.checks.map((c) => {
    const recognized: string[] = [];
    const missing: string[][] = [];
    for (const g of c.concepts) {
      const hit = mentions(text, g);
      if (hit) recognized.push(hit); else missing.push(g);
    }
    return { label: c.label, recognized, missing, met: missing.length === 0 };
  });
  const artworksMentioned = Object.values(ARTWORK_BY_ID)
    .filter((a) => {
      const w = wordsOf(a.title).filter((x) => x.length > 4);
      return w.length > 0 && w.some((x) => normalize(text).includes(x));
    })
    .map((a) => a.id);
  const termsMentioned = p.termIds.filter((id) => {
    const t = TERM_BY_ID[id];
    return t && mentions(text, [t.term.replace(/\s*\(.*\)/, ''), ...t.aliases]);
  });
  const paragraphs = text.split(/\n\s*\n/).filter((x) => x.trim()).length;
  const firstPara = text.split(/\n\s*\n/)[0] ?? '';
  const hasThesisLike = /\b(while|whereas|although|both|but|because|argue|thesis|in contrast|however)\b/i.test(firstPara);
  const flags: string[] = [];
  if (wordCount(text) < 250) flags.push('Under ~250 words: most exam essays need several developed paragraphs.');
  if (paragraphs < 3) flags.push('Fewer than 3 paragraphs: consider intro/thesis, body comparisons, conclusion.');
  if (!hasThesisLike) flags.push('The first paragraph has no obvious comparative claim (e.g., “While X…, Y…”). Check your thesis.');
  if (artworksMentioned.length < 2) flags.push('Fewer than two library artworks detected by name. Name specific works.');
  if (/\b(always|never|all|every)\b/i.test(text)) flags.push('Absolute words (always/never/all) detected—check for unsupported generalizations.');
  return { checks, artworksMentioned, termsMentioned, wordCount: wordCount(text), paragraphs, hasThesisLike, flags };
}

export const ESSAY_CRITERIA = ESSAY_RUBRIC;

// ---------------- Iconography lab ----------------

export const ICON_RUBRIC = [
  { id: 'observe', label: 'Formal observation', points: 5, description: 'Describes what is literally visible (figures, pose, materials, composition, color, scale) without jumping to identification.' },
  { id: 'symbols', label: 'Symbol identification', points: 5, description: 'Identifies meaningful attributes, gestures, symbols and materials and what they conventionally signify.' },
  { id: 'context', label: 'Contextual interpretation', points: 5, description: 'Proposes a plausible culture/tradition and religious/political/funerary message.' },
  { id: 'evidence', label: 'Evidence & reasoning', points: 5, description: 'Links each claim to visible evidence, considers alternatives, and calibrates certainty.' },
] as const;

export const ICON_STEPS = [
  { id: 'observe', label: '1. What do you literally see?', help: 'Describe only what is visible: figures, poses, clothing, objects, materials, composition, color, scale. No identifications yet.' },
  { id: 'symbols', label: '2. Which attributes, gestures, symbols, materials and compositional features seem meaningful?', help: 'List features that might carry meaning, and what they conventionally signify (with caution).' },
  { id: 'culture', label: '3. What culture or tradition might it belong to, and why?', help: 'Give your best hypothesis and the evidence. Naming an alternative is welcome.' },
  { id: 'message', label: '4. What religious, political or funerary message might it communicate?', help: 'Connect form and symbols to purpose. Evidence first, then claim.' },
] as const;

export interface IconFeedback {
  perStep: { stepId: string; recognized: string[]; missing: string[] }[];
  notes: string[];
  suggested: Record<string, number>;
}

const CERTAINTY = /\b(definitely|certainly|obviously|clearly|must be|without a doubt|100%|undoubtedly)\b/i;
const HEDGE = /\b(might|may|perhaps|possibly|likely|suggest|could|probably|seems|appears)\b/i;
const EVIDENCE = /\b(because|since|as shown|evidence|suggests|indicates|the .* (shows|signals)|which (shows|suggests))\b/i;
const INFERENCE_IN_OBS = /\b(represents|symboli[sz]es|means|god|goddess|buddha|christ|emperor|king|saint)\b/i;

export function iconFeedback(work: UnseenWork, answers: Record<string, string>): IconFeedback {
  const steps: (keyof UnseenWork['expected'])[] = ['observe', 'symbols', 'culture', 'message'];
  const perStep = steps.map((s) => {
    const text = answers[s] ?? '';
    const recognized: string[] = [];
    const missing: string[] = [];
    for (const idea of work.expected[s]) {
      const syns = idea.split('|');
      if (mentions(text, syns)) recognized.push(syns[0]); else missing.push(syns[0]);
    }
    return { stepId: s, recognized, missing };
  });
  const notes: string[] = [];
  const all = steps.map((s) => answers[s] ?? '').join('\n');
  if (INFERENCE_IN_OBS.test(answers.observe ?? '')) {
    notes.push('Step 1 includes identifications or meanings (e.g., “god,” “represents”). Keep observation separate: describe first, infer later.');
  }
  if (CERTAINTY.test(all) && !EVIDENCE.test(all)) {
    notes.push('You state conclusions with strong certainty but give little explicit evidence (“because…”). Tie each claim to something visible.');
  }
  if (!HEDGE.test(answers.culture ?? '') && (answers.culture ?? '').trim().length > 0) {
    notes.push('Consider calibrating certainty for an unfamiliar work (“likely,” “suggests”) and naming one alternative.');
  }
  if (!EVIDENCE.test(answers.culture ?? '') && !EVIDENCE.test(answers.message ?? '')) {
    notes.push('Steps 3–4 should explain WHY (“because the ushnisha and robe…”), not only WHAT.');
  }
  // single-attribute caution
  const halo = /\bhalo|nimbus\b/i.test(all);
  if (halo && perStep[1].recognized.length <= 1) {
    notes.push('A halo supports sacred status but appears in many traditions; combine it with other attributes before identifying a figure.');
  }
  const ratio = (i: number) => {
    const p = perStep[i];
    const n = p.recognized.length + p.missing.length;
    return n ? p.recognized.length / n : 0;
  };
  const evidenceScore = (EVIDENCE.test(all) ? 2.5 : 0) + (HEDGE.test(all) ? 1.5 : 0) + (notes.length <= 1 ? 1 : 0);
  return {
    perStep,
    notes,
    suggested: {
      observe: Math.round(5 * ratio(0) * 2) / 2,
      symbols: Math.round(5 * ratio(1) * 2) / 2,
      context: Math.round(5 * ((ratio(2) + ratio(3)) / 2) * 2) / 2,
      evidence: Math.min(5, evidenceScore),
    },
  };
}
