import { TERMS, TERM_BY_ID } from '../content/terms';
import type { Term } from '../types';

export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(a|an|the) /, '');
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

/** All normalized surface forms that count as this term. */
export function termForms(term: Term, extra: string[] = []): string[] {
  const base = [term.term, ...term.aliases, ...extra];
  // "Low relief (bas-relief)" -> "low relief", "bas relief"; "Ionic order" -> "ionic"
  for (const f of [term.term]) {
    const paren = f.match(/^(.*?)\s*\((.*)\)\s*$/);
    if (paren) base.push(paren[1], paren[2]);
    if (/ order$/i.test(f)) base.push(f.replace(/ order$/i, ''));
    if (f.includes('/')) base.push(...f.split('/'));
  }
  const out = new Set<string>();
  for (const f of base) {
    const n = normalize(f);
    if (!n) continue;
    out.add(n);
    out.add(n.replace(/ /g, '')); // "post and lintel" == "postandlintel"
  }
  return [...out];
}

let formIndex: { id: string; form: string }[] | null = null;
function allForms() {
  if (!formIndex) formIndex = TERMS.flatMap((t) => termForms(t).map((form) => ({ id: t.id, form })));
  return formIndex;
}

function allowance(len: number): number {
  if (len <= 4) return 0;
  if (len <= 7) return 1;
  return 2;
}

export type MatchResult =
  | { status: 'exact'; correct: true }
  | { status: 'spelling'; correct: true; closest: string }
  | { status: 'other-term'; correct: false; otherTermId: string }
  | { status: 'ambiguous'; correct: false; otherTermId: string }
  | { status: 'wrong'; correct: false }
  | { status: 'empty'; correct: false };

/**
 * Spelling-tolerant matching that never accepts a different term:
 * 1. exact match to the target's term/alias/accept list → correct
 * 2. exact match to ANY other term → wrong, reports which term
 * 3. within edit distance of the target, AND strictly closer to the target
 *    than to every other term → correct (spelling)
 * Otherwise wrong.
 */
export function matchTermAnswer(input: string, targetId: string, extraAccept: string[] = []): MatchResult {
  const target = TERM_BY_ID[targetId];
  if (!target) throw new Error(`Unknown term ${targetId}`);
  const n = normalize(input);
  if (!n) return { status: 'empty', correct: false };
  const compact = n.replace(/ /g, '');
  const forms = termForms(target, extraAccept);
  if (forms.includes(n) || forms.includes(compact)) return { status: 'exact', correct: true };
  const others = allForms().filter((f) => f.id !== targetId && !forms.includes(f.form));
  const exactOther = others.find((f) => f.form === n || f.form === compact);
  if (exactOther) return { status: 'other-term', correct: false, otherTermId: exactOther.id };
  if (n.length < 3) return { status: 'wrong', correct: false };

  let best = Infinity;
  let bestForm = '';
  for (const f of forms) {
    const d = Math.min(levenshtein(n, f), levenshtein(compact, f.replace(/ /g, '')));
    if (d < best) { best = d; bestForm = f; }
  }
  if (best > allowance(bestForm.length)) return { status: 'wrong', correct: false };
  let bestOther = Infinity;
  let bestOtherId = '';
  for (const f of others) {
    const d = levenshtein(n, f.form);
    if (d < bestOther) { bestOther = d; bestOtherId = f.id; }
  }
  if (bestOther <= best) return { status: 'ambiguous', correct: false, otherTermId: bestOtherId };
  return { status: 'spelling', correct: true, closest: bestForm };
}

/** Redact a term and its aliases from text (for definition-to-term prompts). */
export function redactTerm(text: string, term: Term): string {
  const words = [term.term, ...term.aliases, term.term.replace(/\s*\(.*\)/, '')]
    .filter((w) => w.length > 2)
    .sort((a, b) => b.length - a.length);
  let out = text;
  for (const w of words) {
    const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`\\b${esc}\\b`, 'gi'), '____');
  }
  return out;
}

export function firstSentence(s: string): string {
  const m = s.match(/^(.+?[.;:])(\s|$)/);
  if (!m) return s;
  // A short lead-in such as "A formal element:" is not a useful gist; keep going.
  if (m[1].endsWith(':') && m[1].length < 30) return m[1] + firstSentence(s.slice(m[0].length)).replace(/^/, ' ');
  return m[1].replace(/[;:]$/, '.');
}

/** Seeded PRNG (mulberry32) for deterministic content generation. */
export function seeded(seedStr: string): () => number {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Does `text` mention concept group (any synonym as substring of normalized text)? */
export function mentions(text: string, synonyms: string[]): string | null {
  const n = ` ${normalize(text)} `;
  for (const s of synonyms) {
    if (s.includes('.*')) {
      const pattern = s.split('.*').map((part) => normalize(part).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*');
      if (new RegExp(pattern).test(n)) return s;
      continue;
    }
    const ns = normalize(s);
    if (!ns) continue;
    // Short synonyms must match a whole word ("ur" must not match "your").
    if (ns.length <= 3 ? n.includes(` ${ns} `) : n.includes(ns)) return s;
  }
  return null;
}
