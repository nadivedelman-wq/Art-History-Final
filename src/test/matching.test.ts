import { TERMS, TERM_BY_ID } from '../content/terms';
import { matchTermAnswer, mentions, normalize } from '../lib/text';
import { gradeBlank } from '../lib/wordbank';

describe('term matching (aliases, spelling, confusables)', () => {
  it('accepts canonical terms, aliases and original slide misspellings', () => {
    expect(matchTermAnswer('Warp and weft', 'warp-and-weft').correct).toBe(true);
    expect(matchTermAnswer('Wrap&weft', 'warp-and-weft').correct).toBe(true);
    expect(matchTermAnswer('Budhisattva', 'bodhisattva').correct).toBe(true);
    expect(matchTermAnswer('Narthrex', 'narthex').correct).toBe(true);
    expect(matchTermAnswer('rock-cut', 'rock-cut').correct).toBe(true);
    expect(matchTermAnswer('  CONTRAPPOSTO ', 'contrapposto').correct).toBe(true);
  });

  it('tolerates small spelling slips', () => {
    const r = matchTermAnswer('contraposto', 'contrapposto');
    expect(r.correct).toBe(true);
    expect(r.status).toBe('spelling');
    expect(matchTermAnswer('chryselephantin', 'chryselephantine').correct).toBe(true);
  });

  it('never accepts a different term, even a confusable one', () => {
    let checked = 0;
    for (const t of TERMS) {
      for (const cid of t.confusableWith) {
        const other = TERM_BY_ID[cid];
        if (!other || (t.overlapsWith ?? []).includes(cid) || (other.overlapsWith ?? []).includes(t.id)) continue;
        const r = matchTermAnswer(other.term, t.id);
        expect(r.correct, `${other.term} accepted for ${t.term}`).toBe(false);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('reports which term was given instead', () => {
    const r = matchTermAnswer('urna', 'ushnisha');
    expect(r.status).toBe('other-term');
    if (r.status === 'other-term') expect(r.otherTermId).toBe('urna');
  });

  it('rejects a near-miss that is equally close to another term as ambiguous', () => {
    // "ioric order" is one letter from both "doric order" and "ionic order"
    const r = matchTermAnswer('ioric order', 'doric');
    expect(r.correct).toBe(false);
    expect(r.status).toBe('ambiguous');
    expect(matchTermAnswer('', 'ionic').status).toBe('empty');
  });

  it('word bank: bank choice must be the exact term; typed confusable is rejected', () => {
    const item = { id: 'x', sentence: 'The ___ marks the direction of prayer.', answerTermId: 'mihrab' };
    expect(gradeBlank(item, { termId: 'mihrab' }).correct).toBe(true);
    expect(gradeBlank(item, { termId: 'minbar' }).correct).toBe(false);
    const typed = gradeBlank(item, { text: 'minbar' });
    expect(typed.correct).toBe(false);
    expect(typed.otherTermId).toBe('minbar');
    expect(gradeBlank(item, { text: 'mihrabb' }).correct).toBe(true);
  });

  it('concept matching handles synonyms and short whole words', () => {
    expect(mentions('The figure holds a trident.', ['trident|three-pronged'.split('|')[0]])).toBe('trident');
    expect(mentions('a statue of Sakyamuni', ['sakyamuni', 'buddha'])).toBe('sakyamuni');
    expect(mentions('The urn is broken', ['urna'])).toBeNull();
    expect(normalize('Repoussé')).toBe('repousse');
  });
});
