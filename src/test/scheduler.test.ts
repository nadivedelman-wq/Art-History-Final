import { buildMcqSession, DEFAULT_FILTERS, reviewQueue, termMatchesFilters } from '../lib/scheduler';
import { emptyState, scheduleTerm } from '../lib/store';
import { TERM_BY_ID } from '../content/terms';
import { seeded } from '../lib/text';
import type { ProgressState, TermProgress } from '../types';

const now = Date.now();
function withTerms(entries: [string, boolean[], ('low' | 'high')?][]): ProgressState {
  const s = emptyState();
  for (const [id, results, conf] of entries) {
    let tp: TermProgress | undefined;
    results.forEach((ok, i) => { tp = scheduleTerm(tp, ok, `s${i}`, now - (results.length - i) * 3600_000, conf); });
    s.terms[id] = tp!;
  }
  return s;
}

describe('adaptive scheduling', () => {
  it('orders: missed/overdue > repeatedly missed > low-confidence > new > scheduled later', () => {
    const s = withTerms([
      ['ashlar', [true]], // scheduled later
      ['fresco', [false]], // missed 1h ago -> due (retry after 10 min)
      ['entasis', [true], 'low'], // correct, low confidence, not due
    ]);
    const q = reviewQueue(s, DEFAULT_FILTERS, now);
    const pos = (id: string) => q.findIndex((p) => p.termId === id);
    expect(pos('fresco')).toBe(0);
    expect(pos('entasis')).toBeLessThan(pos('cella')); // low confidence before new
    expect(pos('cella')).toBeLessThan(pos('ashlar')); // new before scheduled later
  });

  it('a wrong answer is due again in about 10 minutes', () => {
    const tp = scheduleTerm(undefined, false, 's', now);
    expect(tp.due - now).toBe(10 * 60 * 1000);
    const ok = scheduleTerm(undefined, true, 's', now);
    expect(ok.due - now).toBe(86400000);
  });

  it('filters by unit, scope and missed-only', () => {
    const s = withTerms([['fresco', [false]]]);
    expect(termMatchesFilters(TERM_BY_ID.fresco, { ...DEFAULT_FILTERS, missedOnly: true }, s)).toBe(true);
    expect(termMatchesFilters(TERM_BY_ID.ashlar, { ...DEFAULT_FILTERS, missedOnly: true }, s)).toBe(false);
    expect(termMatchesFilters(TERM_BY_ID.mihrab, { ...DEFAULT_FILTERS, scope: 'cumulative' }, s)).toBe(false);
    expect(termMatchesFilters(TERM_BY_ID.mihrab, { ...DEFAULT_FILTERS, units: ['jewish-christian-islamic'] }, s)).toBe(true);
  });

  it('builds sessions of the requested size, one question per term, honoring image availability', () => {
    const s = emptyState();
    const qs = buildMcqSession(s, { size: 15, filters: DEFAULT_FILTERS, hasImage: () => false, rand: seeded('x') });
    expect(qs).toHaveLength(15);
    expect(new Set(qs.map((q) => q.termIds[0])).size).toBe(15);
    expect(qs.some((q) => q.kind === 'image')).toBe(false);
  });

  it('puts a missed term first and avoids repeating the item just answered', () => {
    const s = withTerms([['fresco', [false]]]);
    s.attempts.push({ id: 'a', itemId: 'mcq-def-fresco', kind: 'mcq', format: 'mcq', termIds: ['fresco'], units: ['aegean-greek'], correct: false, answer: '', sessionId: 's', at: now - 3600_000 });
    const qs = buildMcqSession(s, { size: 5, filters: DEFAULT_FILTERS, hasImage: () => true, rand: seeded('y'), now });
    expect(qs[0].termIds).toContain('fresco');
    expect(qs[0].id).not.toBe('mcq-def-fresco');
  });
});
