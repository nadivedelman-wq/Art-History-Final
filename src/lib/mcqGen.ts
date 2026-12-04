import { APPLICATION_MCQS } from '../content/applicationMcqs';
import { ARTWORKS, ARTWORK_BY_ID } from '../content/artworks';
import { TERMS, TERM_BY_ID } from '../content/terms';
import type { Artwork, Mcq, McqOption, Term } from '../types';
import { firstSentence, normalize, redactTerm, seeded, shuffle } from './text';

/*
 * Deterministic MCQ generation from the canonical content. Rules that prevent
 * ambiguous options:
 * - never use a term listed in the answer's overlapsWith (or that lists the answer)
 * - never use two distractors that overlap each other
 * - for example-to-term, never use a term that also applies to that artwork
 * - option texts must be unique after normalization
 */

function overlaps(a: Term, b: Term): boolean {
  return (a.overlapsWith ?? []).includes(b.id) || (b.overlapsWith ?? []).includes(a.id) || a.id === b.id;
}

function pickDistractors(answer: Term, seed: string, exclude: Set<string> = new Set()): Term[] {
  const rand = seeded(seed);
  const ok = (t: Term, chosen: Term[]) =>
    !overlaps(answer, t) && !exclude.has(t.id) && !chosen.some((c) => overlaps(c, t) || normalize(c.term) === normalize(t.term))
    && normalize(t.term) !== normalize(answer.term);
  const chosen: Term[] = [];
  const pools: Term[][] = [
    shuffle(answer.confusableWith.map((id) => TERM_BY_ID[id]).filter(Boolean), rand),
    shuffle(TERMS.filter((t) => t.confusableWith.includes(answer.id)), rand),
    shuffle(TERMS.filter((t) => t.units.some((u) => answer.units.includes(u))), rand),
    shuffle(TERMS, rand),
  ];
  for (const pool of pools) {
    for (const t of pool) {
      if (chosen.length >= 3) break;
      if (ok(t, chosen)) chosen.push(t);
    }
  }
  return chosen;
}

function explainWrong(t: Term, answer: Term): string {
  const base = `${t.term}: ${firstSentence(t.definition)}`;
  if (t.commonConfusion && (t.confusableWith.includes(answer.id) || answer.confusableWith.includes(t.id))) {
    return `${base} Tip: ${t.commonConfusion}`;
  }
  if (answer.commonConfusion && answer.confusableWith.includes(t.id)) return `${base} Tip: ${answer.commonConfusion}`;
  return base;
}

function build(id: string, kind: Mcq['kind'], prompt: string, answer: Term, correct: McqOption, wrong: McqOption[], extra: Partial<Mcq> = {}): Mcq {
  return {
    id, kind, prompt, options: [correct, ...wrong], answerIndex: 0,
    termIds: [answer.id], units: answer.units, difficulty: answer.difficulty, ...extra,
  };
}

export function definitionQuestion(term: Term): Mcq {
  const d = pickDistractors(term, `def-${term.id}`);
  return build(`mcq-def-${term.id}`, 'definition',
    `Which term matches this definition? “${redactTerm(term.definition, term)}”`, term,
    { text: term.term, explanation: `Correct. ${term.term}: ${firstSentence(term.definition)}`, termId: term.id },
    d.map((t) => ({ text: t.term, explanation: explainWrong(t, term), termId: t.id })));
}

export function reverseQuestion(term: Term): Mcq {
  // distractor definitions must not mention the answer term
  const exclude = new Set(TERMS.filter((t) => new RegExp(`\\b${term.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(t.definition)).map((t) => t.id));
  const d = pickDistractors(term, `rev-${term.id}`, exclude);
  return build(`mcq-rev-${term.id}`, 'reverse-definition', `What does “${term.term}” mean?`, term,
    { text: firstSentence(term.definition), explanation: `Correct. ${term.visualCue ? `Visual cue: ${term.visualCue}` : ''}`.trim(), termId: term.id },
    d.map((t) => ({ text: firstSentence(t.definition), explanation: `That describes ${t.term}. ${t.commonConfusion ?? ''}`.trim(), termId: t.id })));
}

export function exampleQuestion(term: Term, art: Artwork): Mcq {
  const exclude = new Set(art.termIds);
  for (const t of TERMS) if (t.exampleArtworkIds.includes(art.id)) exclude.add(t.id);
  exclude.delete(term.id);
  const d = pickDistractors(term, `ex-${term.id}-${art.id}`, exclude);
  return build(`mcq-ex-${term.id}-${art.id}`, 'example-to-term',
    `In “${art.title},” look for this feature: ${redactTerm(term.visualCue, term)} Which term names it?`, term,
    { text: term.term, explanation: `Correct. ${term.term}: ${firstSentence(term.definition)}`, termId: term.id },
    d.map((t) => ({ text: t.term, explanation: explainWrong(t, term), termId: t.id })), { imageArtworkId: undefined });
}

/** Broad culture labels for culture-identification questions. */
const CULTURE_GROUPS: Record<string, string> = {
  'prehistoric-near-east': 'Prehistoric or ancient Near Eastern (Mesopotamian)',
  egypt: 'Ancient Egyptian',
  'early-china-japan': 'Neolithic/early dynastic China or Jōmon Japan',
  'aegean-greek': 'Aegean or ancient Greek',
  roman: 'Etruscan or Roman',
  'china-japan': 'Han China or Heian Japan',
  americas: 'Ancient Americas (Andean or Mesoamerican)',
  'jewish-christian-islamic': 'Late antique Jewish, early Christian or early Islamic',
  'medieval-europe': 'Early medieval European (Insular/Anglo-Saxon)',
  buddhism: 'Buddhist South, Southeast or East Asia',
  byzantine: 'Byzantine',
};

const RELATED: Record<string, string[]> = {
  'early-china-japan': ['china-japan', 'buddhism'],
  'china-japan': ['early-china-japan', 'buddhism'],
  buddhism: ['china-japan', 'early-china-japan'],
  'aegean-greek': ['roman'],
  roman: ['aegean-greek', 'jewish-christian-islamic'],
  'jewish-christian-islamic': ['byzantine', 'roman', 'medieval-europe'],
  byzantine: ['jewish-christian-islamic', 'medieval-europe'],
  'medieval-europe': ['byzantine', 'jewish-christian-islamic'],
  'prehistoric-near-east': ['egypt'],
  egypt: ['prehistoric-near-east'],
  americas: [],
};

export function cultureQuestion(art: Artwork): Mcq {
  const rand = seeded(`cult-${art.id}`);
  const unit = art.units[0];
  const answer = CULTURE_GROUPS[unit];
  // Exclude neighbouring traditions so only one option is defensible.
  const related = new Set<string>(art.units);
  for (const u of art.units) for (const r of RELATED[u] ?? []) related.add(r);
  const others = shuffle(Object.entries(CULTURE_GROUPS).filter(([u]) => !related.has(u)), rand).slice(0, 3);
  const cues = art.visualCues.slice(0, 3).join('; ');
  return {
    id: `mcq-cult-${art.id}`, kind: 'culture-id',
    prompt: `A work shows these features: ${cues}. Medium: ${art.medium}. Which broad tradition does it most likely belong to?`,
    options: [
      { text: answer, explanation: `Correct: ${art.title} (${art.culture}). ${art.interpretation}` },
      ...others.map(([, label]) => ({ text: label, explanation: `The combination of features and medium does not fit ${label}.` })),
    ],
    answerIndex: 0, termIds: art.termIds.slice(0, 2), units: art.units, difficulty: 2,
  };
}

export function imageQuestion(art: Artwork): Mcq {
  const rand = seeded(`img-${art.id}`);
  const sameUnit = ARTWORKS.filter((x) => x.id !== art.id && x.units.some((u) => art.units.includes(u)));
  const pool = sameUnit.length >= 3 ? sameUnit : ARTWORKS.filter((x) => x.id !== art.id);
  const others = shuffle(pool, rand).slice(0, 3);
  return {
    id: `mcq-img-${art.id}`, kind: 'image', imageArtworkId: art.id,
    prompt: 'Which work is shown in the image?',
    options: [
      { text: art.title, explanation: `Correct. Clues: ${art.visualCues.slice(0, 3).join('; ')}.` },
      ...others.map((o) => ({ text: o.title, explanation: `${o.title} looks different: ${o.visualCues[0]}.` })),
    ],
    answerIndex: 0, termIds: art.termIds.slice(0, 2), units: art.units, difficulty: 2,
  };
}

let cache: Mcq[] | null = null;

export function allMcqs(): Mcq[] {
  if (cache) return cache;
  const out: Mcq[] = [];
  for (const t of TERMS) {
    out.push(definitionQuestion(t));
    out.push(reverseQuestion(t));
    const art = t.exampleArtworkIds.map((id) => ARTWORK_BY_ID[id]).find(Boolean);
    if (art) out.push(exampleQuestion(t, art));
  }
  for (const a of ARTWORKS) {
    out.push(cultureQuestion(a));
    out.push(imageQuestion(a));
  }
  out.push(...APPLICATION_MCQS);
  cache = out;
  return out;
}

export const MCQ_BY_ID = (): Record<string, Mcq> => Object.fromEntries(allMcqs().map((m) => [m.id, m]));

/** Present a question with shuffled options; returns new answerIndex. */
export function presentMcq(m: Mcq, rand: () => number = Math.random): Mcq {
  const idx = shuffle(m.options.map((_, i) => i), rand);
  return { ...m, options: idx.map((i) => m.options[i]), answerIndex: idx.indexOf(m.answerIndex) };
}
