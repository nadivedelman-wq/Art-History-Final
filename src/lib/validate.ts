import { APPLICATION_MCQS } from '../content/applicationMcqs';
import { ARTWORKS, ARTWORK_BY_ID } from '../content/artworks';
import { ATTRIBUTES, ATTRIBUTE_BY_ID } from '../content/attributes';
import { COMPARISONS } from '../content/comparisons';
import { ESSAYS, ESSAY_TOTAL } from '../content/essays';
import { SHORT_ANSWERS } from '../content/shortAnswers';
import { MIDTERM_66, REVIEW_SLIDE, TERMS, TERM_BY_ID } from '../content/terms';
import { UNITS } from '../content/units';
import { UNSEEN } from '../content/unseen';
import { WORD_BANKS } from '../content/wordBank';
import { DIAGRAMS } from '../components/diagramIds';
import { hasImage } from './images';
import { allMcqs } from './mcqGen';
import { normalize } from './text';

export interface AuditReport {
  errors: string[];
  warnings: string[];
  counts: Record<string, number>;
  missingImages: { id: string; title: string; pool: 'library' | 'unseen' }[];
  verify: { id: string; term: string; note: string }[];
}

function dupes(ids: string[]): string[] {
  const seen = new Set<string>();
  const out = new Set<string>();
  for (const id of ids) { if (seen.has(id)) out.add(id); seen.add(id); }
  return [...out];
}

/** Validates content integrity. Used by the Audit page, `npm run audit:content` and tests. */
export function auditContent(): AuditReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const term = (id: string, where: string) => { if (!TERM_BY_ID[id]) errors.push(`${where}: unknown term id "${id}"`); };
  const art = (id: string, where: string) => { if (!ARTWORK_BY_ID[id]) errors.push(`${where}: unknown artwork id "${id}"`); };
  const unitIds = new Set(UNITS.map((u) => u.id));

  const mcqs = allMcqs();
  const collections: [string, string[]][] = [
    ['terms', TERMS.map((t) => t.id)], ['artworks', ARTWORKS.map((a) => a.id)], ['unseen works', UNSEEN.map((u) => u.id)],
    ['attributes', ATTRIBUTES.map((a) => a.id)], ['comparisons', COMPARISONS.map((c) => c.id)],
    ['short answers', SHORT_ANSWERS.map((s) => s.id)], ['essays', ESSAYS.map((e) => e.id)],
    ['word bank sets', WORD_BANKS.map((w) => w.id)], ['word bank items', WORD_BANKS.flatMap((w) => w.items.map((i) => i.id))],
    ['MCQs', mcqs.map((m) => m.id)],
  ];
  for (const [name, ids] of collections) for (const d of dupes(ids)) errors.push(`Duplicate id in ${name}: "${d}"`);
  // ids shared between library and unseen pools would let a "new" image be a studied one
  for (const u of UNSEEN) if (ARTWORK_BY_ID[u.id]) errors.push(`Unseen work "${u.id}" is also in the studied library`);

  // duplicate term names / aliases across terms
  const formOwner = new Map<string, string>();
  for (const t of TERMS) {
    for (const f of [t.term, ...t.aliases].map(normalize)) {
      const o = formOwner.get(f);
      if (o && o !== t.id) errors.push(`Term form "${f}" used by both "${o}" and "${t.id}"`);
      formOwner.set(f, t.id);
    }
  }

  for (const t of TERMS) {
    if (!t.definition.trim()) errors.push(`Term ${t.id}: empty definition`);
    if (!t.units.length) errors.push(`Term ${t.id}: no unit`);
    for (const u of t.units) if (!unitIds.has(u)) errors.push(`Term ${t.id}: unknown unit ${u}`);
    t.exampleArtworkIds.forEach((id) => art(id, `Term ${t.id} example`));
    t.confusableWith.forEach((id) => term(id, `Term ${t.id} confusableWith`));
    (t.overlapsWith ?? []).forEach((id) => term(id, `Term ${t.id} overlapsWith`));
    if (!t.exampleArtworkIds.length && !t.exampleNote) warnings.push(`Term ${t.id}: no example artwork or note`);
  }
  for (const a of ARTWORKS) {
    a.termIds.forEach((id) => term(id, `Artwork ${a.id}`));
    if (!a.alt.trim()) errors.push(`Artwork ${a.id}: missing alt text`);
  }
  for (const u of UNSEEN) {
    u.attributeIds.forEach((id) => { if (!ATTRIBUTE_BY_ID[id]) errors.push(`Unseen ${u.id}: unknown attribute ${id}`); });
    u.termIds.forEach((id) => term(id, `Unseen ${u.id}`));
    if (!u.neutralAlt.trim()) errors.push(`Unseen ${u.id}: missing neutral alt text`);
    // proper nouns from the title (capitalized words) must not appear in the neutral description
    const leak = normalize(u.neutralAlt);
    const generic = new Set(['seated', 'relief', 'portrait', 'statue', 'panel', 'mosaic', 'interior', 'tunic', 'virgin', 'child', 'with', 'from', 'the']);
    for (const w of u.title.split(/[\s,:()“”"]+/).filter((x) => /^[A-Z]/.test(x) && x.length > 3).map((x) => normalize(x))) {
      if (!generic.has(w) && leak.split(' ').includes(w)) warnings.push(`Unseen ${u.id}: neutral alt text may reveal the title ("${w}")`);
    }
    for (const step of ['observe', 'symbols', 'culture', 'message'] as const) {
      if (!u.expected[step].length) errors.push(`Unseen ${u.id}: no expected ideas for ${step}`);
    }
  }
  for (const a of ATTRIBUTES) a.relatedTermIds.forEach((id) => term(id, `Attribute ${a.id}`));
  for (const c of COMPARISONS) {
    c.termIds.forEach((id) => term(id, `Comparison ${c.id}`));
    c.rows.forEach((r) => term(r.termId, `Comparison ${c.id} row`));
    if (c.diagramId && !DIAGRAMS.includes(c.diagramId)) errors.push(`Comparison ${c.id}: unknown diagram ${c.diagramId}`);
  }

  // MCQs
  for (const m of mcqs) {
    if (m.options.length !== 4) errors.push(`MCQ ${m.id}: ${m.options.length} options (needs 4)`);
    const texts = m.options.map((o) => normalize(o.text));
    if (new Set(texts).size !== texts.length) errors.push(`MCQ ${m.id}: duplicate option text`);
    if (m.answerIndex < 0 || m.answerIndex >= m.options.length) errors.push(`MCQ ${m.id}: answerIndex out of range`);
    m.options.forEach((o, i) => { if (!o.explanation?.trim()) errors.push(`MCQ ${m.id}: option ${i + 1} has no explanation`); });
    m.termIds.forEach((id) => term(id, `MCQ ${m.id}`));
    if (m.imageArtworkId) art(m.imageArtworkId, `MCQ ${m.id} image`);
    // a distractor must not be a term that overlaps with the answer term
    const ans = m.options[m.answerIndex];
    const ansTerm = ans?.termId ? TERM_BY_ID[ans.termId] : undefined;
    if (ansTerm) {
      for (const o of m.options) {
        if (o !== ans && o.termId && (ansTerm.overlapsWith ?? []).includes(o.termId)) errors.push(`MCQ ${m.id}: distractor "${o.text}" overlaps with the answer`);
      }
    }
  }
  const mcqTerms = new Set(mcqs.flatMap((m) => m.termIds));
  for (const t of TERMS) if (!mcqTerms.has(t.id)) errors.push(`Term ${t.id}: no multiple-choice question`);

  // Word banks
  for (const w of WORD_BANKS) {
    w.distractorTermIds.forEach((id) => term(id, `Word bank ${w.id} distractor`));
    const answers = w.items.map((i) => i.answerTermId);
    for (const i of w.items) {
      term(i.answerTermId, `Word bank item ${i.id}`);
      if ((i.sentence.match(/___/g) ?? []).length !== 1) errors.push(`Word bank item ${i.id}: needs exactly one ___ blank`);
      const t = TERM_BY_ID[i.answerTermId];
      if (t) {
        const clash = [...answers, ...w.distractorTermIds].filter((id) => id !== t.id && (t.overlapsWith ?? []).includes(id));
        if (clash.length) errors.push(`Word bank item ${i.id}: bank also contains overlapping term(s) ${clash.join(', ')}`);
      }
    }
    if (dupes(answers).length) warnings.push(`Word bank ${w.id}: the same term answers more than one blank`);
  }

  // Rubrics
  for (const s of SHORT_ANSWERS) {
    const sum = s.rubric.criteria.reduce((a, c) => a + c.points, 0);
    if (sum !== s.rubric.total) errors.push(`Short answer ${s.id}: rubric criteria sum ${sum} ≠ total ${s.rubric.total}`);
    s.termIds.forEach((id) => term(id, `Short answer ${s.id}`));
    s.artworkIds.forEach((id) => art(id, `Short answer ${s.id}`));
    (s.acceptableExamples ?? []).forEach((id) => art(id, `Short answer ${s.id} acceptable example`));
    if (!s.exampleResponse.trim()) errors.push(`Short answer ${s.id}: no example response`);
  }
  if (ESSAY_TOTAL !== 25) errors.push(`Essay rubric totals ${ESSAY_TOTAL}, expected 25`);
  for (const e of ESSAYS) {
    e.artworkIds.forEach((id) => art(id, `Essay ${e.id}`));
    e.termIds.forEach((id) => term(id, `Essay ${e.id}`));
    e.evidenceBank.forEach((x) => x.artworkId && art(x.artworkId, `Essay ${e.id} evidence`));
  }

  // Coverage of official lists
  for (const m of MIDTERM_66) {
    if (!m.ids.length) errors.push(`Midterm term #${m.n} "${m.label}" is not mapped`);
    m.ids.forEach((id) => term(id, `Midterm #${m.n} ${m.label}`));
  }
  if (MIDTERM_66.length !== 66) errors.push(`Midterm list has ${MIDTERM_66.length} entries, expected 66`);
  for (const r of REVIEW_SLIDE) r.ids.forEach((id) => term(id, `Review slide ${r.unit} "${r.label}"`));

  // Images
  const missingImages: AuditReport['missingImages'] = [
    ...ARTWORKS.filter((a) => !hasImage(a.id)).map((a) => ({ id: a.id, title: a.title, pool: 'library' as const })),
    ...UNSEEN.filter((u) => !hasImage(u.id)).map((u) => ({ id: u.id, title: u.title, pool: 'unseen' as const })),
  ];
  const unseenWithImages = UNSEEN.filter((u) => hasImage(u.id)).length;
  if (unseenWithImages < 30) warnings.push(`Only ${unseenWithImages} unseen practice works have images (target 30+).`);

  const counts: Record<string, number> = {
    'Canonical terms': TERMS.length,
    'Review-slide terms': TERMS.filter((t) => t.origins.includes('review-slide')).length,
    'Midterm-list terms': TERMS.filter((t) => t.origins.includes('midterm-list')).length,
    'Extra concepts': TERMS.filter((t) => t.origins.length === 1 && t.origins[0] === 'extra').length,
    'Library artworks': ARTWORKS.length,
    'Library artworks with images': ARTWORKS.filter((a) => hasImage(a.id)).length,
    'Unseen practice works': UNSEEN.length,
    'Unseen works with images': unseenWithImages,
    'Attributes (encyclopedia)': ATTRIBUTES.length,
    'Comparison guides': COMPARISONS.length,
    'SVG diagrams': DIAGRAMS.length,
    'Multiple-choice questions': mcqs.length,
    'Hand-written application MCQs': APPLICATION_MCQS.length,
    'Word bank sets': WORD_BANKS.length,
    'Word bank blanks': WORD_BANKS.reduce((s, w) => s + w.items.length, 0),
    'Short-answer prompts': SHORT_ANSWERS.length,
    'Essay prompts': ESSAYS.length,
  };
  const verify = TERMS.filter((t) => t.needsVerification).map((t) => ({ id: t.id, term: t.term, note: t.needsVerification! }));
  return { errors, warnings, counts, missingImages, verify };
}
