import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ARTWORK_BY_ID } from '../content/artworks';
import { COMPARISONS } from '../content/comparisons';
import { MIDTERM_66, REVIEW_SLIDE, TERMS, TERM_BY_ID, termName } from '../content/terms';
import { unitName } from '../content/units';
import { Diagram } from '../components/Diagrams';
import { FilterBar } from '../components/FilterBar';
import { TermPicture } from '../components/TermPicture';
import { DEFAULT_FILTERS, termMatchesFilters } from '../lib/scheduler';
import { heatStatus } from '../lib/stats';
import { useStore } from '../lib/store';
import { normalize } from '../lib/text';
import type { Term } from '../types';

const TABS = [['glossary', 'Glossary'], ['compare', 'Comparison guides'], ['lists', 'Official term lists']] as const;
const ORIGIN_LABEL = { 'review-slide': 'Final review slide', 'midterm-list': 'Midterm list', extra: 'Extra concept' } as const;

export function TermCard({ t }: { t: Term }) {
  const s = useStore((x) => x);
  const h = heatStatus(s, t.id);
  return (
    <article className="card" id={`term-${t.id}`}>
      <div className="spread">
        <h3 style={{ margin: 0 }}>{t.term}</h3>
        <span className={`chip ${h === 'mastered' ? 'good' : h === 'missed' ? 'bad' : h === 'learning' ? 'warn' : ''}`}>{h === 'unknown' ? 'not attempted' : h}</span>
      </div>
      {t.slideLabel && <p className="muted" style={{ fontSize: '0.85rem' }}>Printed on the slide as “{t.slideLabel}”.</p>}
      <p>{t.definition}</p>
      <p><strong>Look for:</strong> {t.visualCue}</p>
      {t.commonConfusion && <p><strong>Don’t confuse:</strong> {t.commonConfusion}</p>}
      {(t.exampleArtworkIds.length > 0 || t.exampleNote) && (
        <p><strong>Example:</strong>{' '}
          {t.exampleArtworkIds.map((id, i) => <span key={id}>{i > 0 && ', '}<Link to={`/library/${id}`}>{ARTWORK_BY_ID[id]?.title ?? id}</Link></span>)}
          {t.exampleNote && <span>{t.exampleArtworkIds.length ? '. ' : ''}{t.exampleNote}</span>}
        </p>
      )}
      <TermPicture t={t} />
      {t.confusableWith.length > 0 && (
        <p style={{ fontSize: '0.9rem' }}><strong>Compare with:</strong> {t.confusableWith.map((id) => termName(id)).join(', ')}</p>
      )}
      {t.needsVerification && <div className="feedback warn"><strong>Verify</strong>{t.needsVerification}</div>}
      <div className="chips">
        {t.units.map((u) => <span key={u} className="chip">{unitName(u)}</span>)}
        {t.origins.map((o) => <span key={o} className="chip info">{ORIGIN_LABEL[o]}</span>)}
        {t.aliases.length > 0 && <span className="chip">also: {t.aliases.slice(0, 4).join(', ')}</span>}
        <span className="chip" title="No lecture slides were supplied; content is general study material.">source: general study</span>
      </div>
    </article>
  );
}

function Glossary() {
  const s = useStore((x) => x);
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const list = useMemo(() => {
    const nq = normalize(q);
    return TERMS.filter((t) => termMatchesFilters(t, filters, s))
      .filter((t) => !nq || normalize([t.term, ...t.aliases, t.definition].join(' ')).includes(nq))
      .sort((a, b) => a.term.localeCompare(b.term));
  }, [q, filters, s]);
  return (
    <div>
      <FilterBar value={filters} onChange={setFilters} />
      <label htmlFor="vocab-search" className="sr-only">Search terms</label>
      <input id="vocab-search" type="search" placeholder="Search terms, aliases, definitions…" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', marginBottom: '1rem' }} />
      <p className="muted" aria-live="polite">{list.length} of {TERMS.length} terms</p>
      <div className="grid grid-2">{list.map((t) => <TermCard key={t.id} t={t} />)}</div>
    </div>
  );
}

function Compare() {
  return (
    <div>
      <p className="muted">Commonly confused groups, with how to tell them apart. Diagrams are schematic.</p>
      {COMPARISONS.map((c) => (
        <section key={c.id} className="card" aria-labelledby={`${c.id}-h`}>
          <h2 id={`${c.id}-h`} style={{ marginTop: 0 }}>{c.title}</h2>
          <p><strong>Key distinction:</strong> {c.keyDistinction}</p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Term</th><th>Definition</th><th>How to tell</th></tr></thead>
              <tbody>
                {c.rows.map((r) => (
                  <tr key={r.termId}>
                    <td><strong>{termName(r.termId)}</strong></td>
                    <td>{TERM_BY_ID[r.termId]?.definition}</td>
                    <td>{r.howToTell}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {c.diagramId && <Diagram id={c.diagramId} />}
        </section>
      ))}
    </div>
  );
}

function Lists() {
  return (
    <div className="grid grid-2">
      <section className="card">
        <h2>Final review slide</h2>
        {[...new Set(REVIEW_SLIDE.map((r) => r.unit))].map((u) => (
          <div key={u}>
            <h3>{unitName(u)}</h3>
            <p>{REVIEW_SLIDE.filter((r) => r.unit === u).map((r) => r.ids.map(termName).join(' / ')).join(' · ')}</p>
          </div>
        ))}
      </section>
      <section className="card">
        <h2>Original 66 midterm terms</h2>
        <p className="muted" style={{ fontSize: '0.88rem' }}>Each original label maps to a canonical term (duplicates merged, misspellings fixed).</p>
        <ol>
          {MIDTERM_66.map((m) => (
            <li key={m.n}>{m.label}{m.ids.length && normalize(m.label) !== normalize(termName(m.ids[0])) ? <span className="muted"> → {m.ids.map(termName).join(' + ')}</span> : null}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export default function Vocabulary() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') ?? 'glossary') as (typeof TABS)[number][0];
  return (
    <div>
      <h1>Vocabulary</h1>
      <div className="tabs" role="tablist" aria-label="Vocabulary views">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => setParams({ tab: id })}>{label}</button>
        ))}
      </div>
      <div role="tabpanel">
        {tab === 'glossary' && <Glossary />}
        {tab === 'compare' && <Compare />}
        {tab === 'lists' && <Lists />}
      </div>
    </div>
  );
}
