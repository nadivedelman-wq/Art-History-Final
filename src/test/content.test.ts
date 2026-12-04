import { ESSAYS } from '../content/essays';
import { SHORT_ANSWERS } from '../content/shortAnswers';
import { MIDTERM_66, TERMS, TERM_BY_ID } from '../content/terms';
import { WORD_BANKS } from '../content/wordBank';
import { allMcqs, presentMcq } from '../lib/mcqGen';
import { seeded, normalize } from '../lib/text';
import { auditContent } from '../lib/validate';

describe('content integrity', () => {
  const report = auditContent();
  it('passes the content audit with no errors', () => {
    expect(report.errors).toEqual([]);
  });
  it('meets content targets', () => {
    expect(MIDTERM_66).toHaveLength(66);
    expect(SHORT_ANSWERS.length).toBeGreaterThanOrEqual(60);
    expect(ESSAYS).toHaveLength(16);
    expect(WORD_BANKS.length).toBeGreaterThanOrEqual(10);
    expect(WORD_BANKS.length).toBeLessThanOrEqual(15);
  });
  it('deduplicates terms with aliases instead of duplicate records', () => {
    const names = TERMS.map((t) => normalize(t.term));
    expect(new Set(names).size).toBe(names.length);
    expect(TERM_BY_ID['warp-and-weft'].slideLabel).toBe('Wrap&weft');
    expect(TERM_BY_ID['rock-cut'].needsVerification).toBeTruthy();
  });
  it('every term has at least one MCQ; every MCQ has 4 unique options with explanations', () => {
    const mcqs = allMcqs();
    const covered = new Set(mcqs.flatMap((m) => m.termIds));
    for (const t of TERMS) expect(covered.has(t.id), t.id).toBe(true);
    for (const m of mcqs) {
      expect(m.options).toHaveLength(4);
      expect(new Set(m.options.map((o) => normalize(o.text))).size).toBe(4);
      expect(m.options.every((o) => o.explanation.trim().length > 0)).toBe(true);
    }
  });
  it('never uses an overlapping term (e.g. vellum/parchment) as a distractor', () => {
    for (const m of allMcqs()) {
      const ans = m.options[m.answerIndex];
      const t = ans.termId ? TERM_BY_ID[ans.termId] : undefined;
      if (!t) continue;
      for (const o of m.options) if (o !== ans && o.termId) expect((t.overlapsWith ?? []).includes(o.termId), `${m.id}: ${o.termId}`).toBe(false);
    }
  });
  it('shuffling options keeps the correct answer', () => {
    const m = allMcqs()[5];
    for (let i = 0; i < 10; i++) {
      const p = presentMcq(m, seeded(`t${i}`));
      expect(p.options[p.answerIndex].text).toBe(m.options[m.answerIndex].text);
    }
  });
});
