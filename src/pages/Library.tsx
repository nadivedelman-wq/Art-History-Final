import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ARTWORKS, ARTWORK_BY_ID } from '../content/artworks';
import { TERM_BY_ID } from '../content/terms';
import { UNITS, unitName } from '../content/units';
import { ArtImage } from '../components/ArtImage';
import { hasImage } from '../lib/images';
import { normalize } from '../lib/text';
import type { Artwork, UnitId } from '../types';

const COVERAGE: Record<Artwork['coverage'], string> = {
  'prior-study': 'From your prior study list',
  'new-unit': 'New-unit example (general study; confirm it was covered in lecture)',
  comparative: 'Comparative example (not necessarily covered in lecture)',
};

function Detail({ art }: { art: Artwork }) {
  const [hide, setHide] = useState(false);
  return (
    <div>
      <Link to="/library">← Library</Link>
      <div className="grid grid-2" style={{ marginTop: '0.75rem', alignItems: 'start' }}>
        <ArtImage id={art.id} alt={art.alt} hideMeta={hide} />
        <div>
          <label className="row" style={{ marginBottom: '0.5rem' }}><input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} /> Self-test: hide identification</label>
          {hide ? (
            <div className="card"><p>Identify the work, culture, period and medium, then untick the box to check.</p></div>
          ) : (
            <div className="card">
              <h1 style={{ fontSize: '1.5rem' }}>{art.title}</h1>
              <p><strong>{art.culture}</strong> · {art.period}</p>
              <p><strong>Medium:</strong> {art.medium}</p>
              <p><strong>Purpose:</strong> {art.purpose}</p>
              <div className="chips">{art.units.map((u) => <span key={u} className="chip">{unitName(u)}</span>)}<span className="chip info">{COVERAGE[art.coverage]}</span></div>
            </div>
          )}
        </div>
      </div>
      {!hide && (
        <div className="grid grid-2">
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Visual cues</h2>
            <ul>{art.visualCues.map((c, i) => <li key={i}>{c}</li>)}</ul>
            <h2>Interpretation</h2>
            <p>{art.interpretation}</p>
            {art.uncertainty && <div className="feedback warn"><strong>Uncertainty / debate</strong>{art.uncertainty}</div>}
          </section>
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Vocabulary</h2>
            <dl>
              {art.termIds.map((id) => TERM_BY_ID[id] && (
                <div key={id} style={{ marginBottom: '0.5rem' }}>
                  <dt><strong>{TERM_BY_ID[id].term}</strong></dt>
                  <dd style={{ margin: 0 }} className="muted">{TERM_BY_ID[id].definition}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}

export default function Library() {
  const { id } = useParams();
  const nav = useNavigate();
  const [unit, setUnit] = useState<UnitId | ''>('');
  const [q, setQ] = useState('');
  const [hideTitles, setHideTitles] = useState(false);
  const list = useMemo(() => ARTWORKS.filter((a) => (!unit || a.units.includes(unit))
    && (!q || normalize([a.title, a.culture, a.period, a.medium, ...a.termIds].join(' ')).includes(normalize(q)))), [unit, q]);
  if (id) {
    const art = ARTWORK_BY_ID[id];
    return art ? <Detail key={id} art={art} /> : <div><h1>Not found</h1><Link to="/library">Back to library</Link></div>;
  }
  const withImg = ARTWORKS.filter((a) => hasImage(a.id)).length;
  return (
    <div>
      <h1>Artwork Library</h1>
      <p className="muted">{ARTWORKS.length} studied works ({withImg} with openly licensed images from Wikimedia Commons, with attribution). Works without a verified image show a placeholder.</p>
      <div className="card row">
        <label>Unit <select value={unit} onChange={(e) => setUnit(e.target.value as UnitId | '')}><option value="">All</option>{UNITS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
        <label htmlFor="lib-q" className="sr-only">Search artworks</label>
        <input id="lib-q" type="search" placeholder="Search title, culture, term…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="row"><input type="checkbox" checked={hideTitles} onChange={(e) => setHideTitles(e.target.checked)} /> Hide titles (self-test)</label>
      </div>
      <p className="muted" aria-live="polite">{list.length} works</p>
      <div className="grid grid-3">
        {list.map((a) => (
          <article key={a.id} className="card" style={{ cursor: 'pointer' }} onClick={() => nav(`/library/${a.id}`)}>
            <ArtImage id={a.id} alt={hideTitles ? 'Artwork thumbnail (title hidden)' : a.alt} thumb />
            <h2 style={{ fontSize: '1rem', margin: '0.5rem 0 0.2rem' }}>
              <Link to={`/library/${a.id}`} onClick={(e) => e.stopPropagation()}>{hideTitles ? 'Identify this work →' : a.title}</Link>
            </h2>
            {!hideTitles && <p className="muted" style={{ fontSize: '0.85rem', margin: 0 }}>{a.culture} · {a.period}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
