import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ARTWORK_BY_ID } from '../content/artworks';
import { KEY_ARTWORKS, THEMES, TYPES, type ArtType, type Theme } from '../content/keyArtworks';
import { TERM_BY_ID } from '../content/terms';
import { UNITS, unitName } from '../content/units';
import { ArtImage } from '../components/ArtImage';
import type { UnitId } from '../types';

/** Key Artworks: multi-theme works for the long essay, filterable by theme, period and type. */
export default function KeyArtworks() {
  const [theme, setTheme] = useState<Theme | ''>('');
  const [unit, setUnit] = useState<UnitId | ''>('');
  const [type, setType] = useState<ArtType | ''>('');
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(() => KEY_ARTWORKS
    .filter((k) => (!theme || k.themes[theme]) && (!type || k.type === type) && (!unit || ARTWORK_BY_ID[k.artworkId].units.includes(unit)))
    .sort((a, b) => Object.keys(b.themes).length - Object.keys(a.themes).length), [theme, unit, type]);

  const units = UNITS.filter((u) => KEY_ARTWORKS.some((k) => ARTWORK_BY_ID[k.artworkId].units.includes(u.id)));

  return (
    <div>
      <h1>Key Artworks</h1>
      <p>Works that fit <strong>several essay themes at once</strong>. Know 4–5 of these well and you can write a 3-artwork essay for almost any theme prompt. Sorted by how many themes each one covers.</p>
      <div className="card stack">
        <div>
          <strong>Theme</strong>
          <div className="chips" style={{ marginTop: '0.3rem' }}>
            <button type="button" className="toggle-chip" aria-pressed={!theme} onClick={() => setTheme('')}>All</button>
            {THEMES.map((t) => <button key={t} type="button" className="toggle-chip" aria-pressed={theme === t} onClick={() => setTheme(theme === t ? '' : t)}>{t}</button>)}
          </div>
        </div>
        <div className="row">
          <label>Time period / culture{' '}
            <select value={unit} onChange={(e) => setUnit(e.target.value as UnitId | '')}>
              <option value="">All</option>
              {units.map((u) => <option key={u.id} value={u.id}>{u.name}{u.scope === 'new' ? '' : ' (1st half)'}</option>)}
            </select>
          </label>
          <label>Type of artwork{' '}
            <select value={type} onChange={(e) => setType(e.target.value as ArtType | '')}>
              <option value="">All</option>
              {TYPES.filter((t) => KEY_ARTWORKS.some((k) => k.type === t)).map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
        </div>
      </div>
      <p className="muted" aria-live="polite">{list.length} artwork{list.length === 1 ? '' : 's'}{theme ? ` for “${theme}”` : ''}</p>
      <div className="stack">
        {list.map((k) => {
          const a = ARTWORK_BY_ID[k.artworkId];
          const isOpen = open === k.artworkId;
          const themeList = Object.entries(k.themes) as [Theme, string][];
          return (
            <article key={k.artworkId} className="card">
              <div className="key-art">
                <ArtImage id={a.id} alt={a.alt} thumb />
                <div className="stack" style={{ gap: '0.4rem' }}>
                  <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{a.title}</h2>
                  <p className="muted" style={{ margin: 0 }}>{a.culture} · {a.period} · {a.medium}</p>
                  <div className="chips">
                    <span className="chip info">{k.type}</span>
                    {a.units.map((u) => <span key={u} className="chip">{unitName(u)}</span>)}
                    {k.half === 1 && <span className="chip warn">1st half: essay only</span>}
                  </div>
                  <div className="chips">{themeList.map(([t]) => <span key={t} className={`chip${t === theme ? ' good' : ''}`}>{t}</span>)}</div>
                  <p style={{ margin: 0 }}><strong>Essay sentence:</strong> {k.essayLine}</p>
                  {theme && k.themes[theme] && <p style={{ margin: 0 }}><strong>How it fits “{theme}”:</strong> {k.themes[theme]}</p>}
                  <div><button type="button" className={isOpen ? '' : 'primary'} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : k.artworkId)}>{isOpen ? 'Hide details' : 'Learn it: all key info'}</button></div>
                </div>
              </div>
              {isOpen && (
                <div className="grid grid-2" style={{ marginTop: '0.75rem', alignItems: 'start' }}>
                  <section>
                    <h3 style={{ marginTop: 0 }}>Who and when</h3>
                    <p>{k.who}</p>
                    <h3>Key facts</h3>
                    <ul>{k.keyFacts.map((f, i) => <li key={i}>{f}</li>)}</ul>
                    <h3>Vocabulary to use</h3>
                    <p>{a.termIds.map((id) => TERM_BY_ID[id]?.term).filter(Boolean).join(' · ')}</p>
                  </section>
                  <section>
                    <h3 style={{ marginTop: 0 }}>Themes it covers</h3>
                    <dl>{themeList.map(([t, why]) => <div key={t} style={{ marginBottom: '0.5rem' }}><dt><strong>{t}</strong></dt><dd style={{ margin: 0 }}>{why}</dd></div>)}</dl>
                    <ArtImage id={a.id} alt={a.alt} />
                    <p><Link to={`/library/${a.id}`}>Full library entry →</Link></p>
                  </section>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <p className="muted" style={{ fontSize: '0.85rem' }}>General study material, not your lecture notes: if your professor stressed different details, use those.</p>
    </div>
  );
}
