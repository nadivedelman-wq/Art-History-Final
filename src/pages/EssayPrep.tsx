import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ARTWORK_BY_ID } from '../content/artworks';
import { KEY_ARTWORKS, THEMES, type Theme } from '../content/keyArtworks';
import { ESSAY_KIT, ESSAY_PLANS, PLAN_BY_THEME, mentionedArtworks, type EssayPlan } from '../content/essayPlans';
import { Markdown } from '../components/Markdown';
import { ArtImage } from '../components/ArtImage';
import method from '../content/guides/essay-method.md?raw';

/*
 * Essay Prep: built for the final's long essay as described by the exam guide and a
 * classmate (pick 1 of 4 topics; 5 paragraphs; 3 artworks). Drafts are kept only in
 * this browser's localStorage.
 */
const KEY = 'arth110-study-center:essay-prep';
interface Saved { drafts: Record<string, string>; drills: Record<string, Drill> }
interface Drill { thesis: string; rows: { artworkId: string; details: string; soWhat: string }[] }

function load(): Saved {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? ''); if (v && typeof v === 'object') return { drafts: v.drafts ?? {}, drills: v.drills ?? {} }; } catch { /* nothing saved yet */ }
  return { drafts: {}, drills: {} };
}
function save(s: Saved) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full */ } }

const title = (id: string) => ARTWORK_BY_ID[id]?.title ?? id;
const TABS = [['method', 'How to study it'], ['plans', 'Theme plans'], ['drill', 'Recall drill'], ['timed', 'Timed essay']] as const;
type Tab = (typeof TABS)[number][0];

/** The plan assembled into a full 5-paragraph model essay. */
function modelEssay(p: EssayPlan): string[] {
  return [
    `${p.hook} ${p.thesis}`,
    ...p.body.map((b) => `${b.topic} Look closely: ${b.details.join('; ')}. ${b.soWhat}`),
    p.conclusion,
  ];
}

function PlanView({ p }: { p: EssayPlan }) {
  const [full, setFull] = useState(false);
  return (
    <div className="stack">
      <p className="muted" style={{ margin: 0 }}><strong>What it asks:</strong> {p.meaning}</p>
      <div className="card" style={{ background: 'var(--accent-soft)' }}><strong>¶1 Intro:</strong> {p.hook} <strong>Thesis:</strong> {p.thesis}</div>
      {p.body.map((b, i) => (
        <div key={b.artworkId} className="card essay-body">
          <div className="essay-body-img"><ArtImage id={b.artworkId} alt={title(b.artworkId)} thumb hideMeta /></div>
          <div>
            <strong>¶{i + 2} {title(b.artworkId)}</strong>
            <p style={{ margin: '0.3rem 0' }}><em>Topic sentence:</em> {b.topic}</p>
            <p style={{ margin: '0.3rem 0' }}><em>Evidence (what you see):</em></p>
            <ul style={{ margin: 0 }}>{b.details.map((d) => <li key={d}>{d}</li>)}</ul>
            <p style={{ margin: '0.3rem 0 0' }}><em>So what:</em> {b.soWhat}</p>
          </div>
        </div>
      ))}
      <div className="card" style={{ background: 'var(--info-soft)' }}><strong>¶5 Conclusion:</strong> {p.conclusion}</div>
      <div><button type="button" onClick={() => setFull(!full)}>{full ? 'Hide' : 'Show'} the full model essay (5 paragraphs)</button></div>
      {full && <div className="card prose">{modelEssay(p).map((para, i) => <p key={i}>{para}</p>)}</div>}
    </div>
  );
}

function ThemeSelect({ value, onChange }: { value: Theme; onChange: (t: Theme) => void }) {
  return (
    <label>Theme{' '}
      <select value={value} onChange={(e) => onChange(e.target.value as Theme)}>
        {THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
    </label>
  );
}

function Coverage() {
  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>The any-theme kit: 6 works, every theme covered</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Artwork</th>{THEMES.map((t) => <th key={t} style={{ fontSize: '0.8rem' }}>{t}</th>)}</tr></thead>
          <tbody>
            {ESSAY_KIT.map((id) => {
              const k = KEY_ARTWORKS.find((x) => x.artworkId === id);
              return <tr key={id}><td>{title(id)}</td>{THEMES.map((t) => <td key={t} style={{ textAlign: 'center' }}>{k?.themes[t] ? '✓' : ''}</td>)}</tr>;
            })}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ marginBottom: 0 }}>Each theme has at least three ✓, so any topic you pick already has its three examples.</p>
    </div>
  );
}

function DrillView({ saved, setSaved }: { saved: Saved; setSaved: (s: Saved) => void }) {
  const [theme, setTheme] = useState<Theme>('Power & leadership');
  const [shown, setShown] = useState(false);
  const p = PLAN_BY_THEME[theme];
  const d: Drill = saved.drills[theme] ?? { thesis: '', rows: [0, 1, 2].map(() => ({ artworkId: '', details: '', soWhat: '' })) };
  const set = (nd: Drill) => setSaved({ ...saved, drills: { ...saved.drills, [theme]: nd } });
  const options = KEY_ARTWORKS.filter((k) => k.themes[theme]);
  return (
    <div className="stack">
      <p className="muted" style={{ margin: 0 }}>Write the plan from memory: no peeking. Then compare with the model. This is the fastest way to make an essay plan stick.</p>
      <div className="row"><ThemeSelect value={theme} onChange={(t) => { setTheme(t); setShown(false); }} /></div>
      <label className="stack">¶1 Your thesis (name the theme and your three artworks)
        <textarea rows={3} value={d.thesis} onChange={(e) => set({ ...d, thesis: e.target.value })} />
      </label>
      {d.rows.map((r, i) => (
        <fieldset key={i} className="stack">
          <legend>¶{i + 2} Body paragraph {i + 1}</legend>
          <label>Artwork{' '}
            <select value={r.artworkId} onChange={(e) => set({ ...d, rows: d.rows.map((x, j) => (j === i ? { ...x, artworkId: e.target.value } : x)) })}>
              <option value="">Choose…</option>
              {options.map((k) => <option key={k.artworkId} value={k.artworkId}>{title(k.artworkId)}</option>)}
            </select>
          </label>
          <label className="stack">Two things you can see (evidence)
            <textarea rows={2} value={r.details} onChange={(e) => set({ ...d, rows: d.rows.map((x, j) => (j === i ? { ...x, details: e.target.value } : x)) })} />
          </label>
          <label className="stack">So what: how does that show the theme?
            <textarea rows={2} value={r.soWhat} onChange={(e) => set({ ...d, rows: d.rows.map((x, j) => (j === i ? { ...x, soWhat: e.target.value } : x)) })} />
          </label>
        </fieldset>
      ))}
      <div className="row">
        <button type="button" className="primary" onClick={() => setShown(true)}>Compare with the model</button>
        <button type="button" onClick={() => { set({ thesis: '', rows: [0, 1, 2].map(() => ({ artworkId: '', details: '', soWhat: '' })) }); setShown(false); }}>Clear and try again</button>
      </div>
      {shown && (
        <div className="stack">
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Check yourself</h3>
            <ul style={{ margin: 0 }}>
              <li>Does your thesis name the theme <strong>and</strong> make a claim (why or how), not just “they are similar”?</li>
              <li>Did you name <strong>three different</strong> artworks?</li>
              <li>Is each piece of evidence something you could <strong>point to</strong> in the artwork?</li>
              <li>Does each “so what” connect back to <strong>{theme.toLowerCase()}</strong>?</li>
            </ul>
            <p className="muted" style={{ marginBottom: 0 }}>Your artworks don’t have to match the model’s. Any three that fit the theme are fine.</p>
          </div>
          <h3 style={{ margin: 0 }}>Model plan</h3>
          <PlanView p={p} />
        </div>
      )}
    </div>
  );
}

function TimedView({ saved, setSaved }: { saved: Saved; setSaved: (s: Saved) => void }) {
  const [theme, setTheme] = useState<Theme>('Religion');
  const [minutes, setMinutes] = useState(35);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  const text = saved.drafts[theme] ?? '';
  useEffect(() => { if (!endAt) return; const iv = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(iv); }, [endAt]);
  const left = endAt ? Math.max(0, endAt - now) : minutes * 60000;
  const mm = Math.floor(left / 60000); const ss = Math.floor((left % 60000) / 1000);
  const paras = text.split(/\n\s*\n|\n/).map((x) => x.trim()).filter(Boolean);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const works = useMemo(() => mentionedArtworks(text), [text]);
  const p = PLAN_BY_THEME[theme];
  const thesisOnTopic = paras[0] ? p.keywords.test(paras[0]) : false;
  return (
    <div className="stack">
      <p className="muted" style={{ margin: 0 }}>Write the whole essay like the real exam: 5 paragraphs (intro with thesis, 3 body paragraphs, one artwork each, conclusion). Put a blank line or Enter between paragraphs. Your draft saves in this browser.</p>
      <div className="row">
        <ThemeSelect value={theme} onChange={(t) => { setTheme(t); setDone(false); }} />
        <label>Time{' '}
          <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} disabled={Boolean(endAt)}>
            {[25, 30, 35, 40, 45].map((m) => <option key={m} value={m}>{m} min</option>)}
          </select>
        </label>
        {!endAt
          ? <button type="button" className="primary" onClick={() => { setEndAt(Date.now() + minutes * 60000); setNow(Date.now()); setDone(false); }}>Start timer</button>
          : <button type="button" onClick={() => setEndAt(null)}>Stop timer</button>}
        <span className={`countdown-time ${endAt && left === 0 ? 'bad' : ''}`} aria-live="off" style={{ fontSize: '1.4rem' }}>{mm}:{String(ss).padStart(2, '0')}</span>
      </div>
      {endAt && left === 0 && <div className="feedback bad" role="status">Time’s up. Finish your sentence, then click “I’m done”.</div>}
      <p className="muted" style={{ margin: 0 }}>Plan first (about 5 minutes): thesis, three works, two details each.</p>
      <label htmlFor="essay-text" className="sr-only">Your essay</label>
      <textarea id="essay-text" rows={18} value={text} onChange={(e) => setSaved({ ...saved, drafts: { ...saved.drafts, [theme]: e.target.value } })} placeholder={`Topic: ${theme}\n\nIntroduction ending with your thesis…`} />
      <div className="row">
        <span className="muted">{words} words · {paras.length} paragraph{paras.length === 1 ? '' : 's'} · artworks spotted: {works.length ? works.map(title).join(', ') : 'none yet'}</span>
      </div>
      <div className="row">
        <button type="button" className="primary" onClick={() => { setDone(true); setEndAt(null); }} disabled={!text.trim()}>I’m done: check my essay</button>
        <button type="button" onClick={() => { setSaved({ ...saved, drafts: { ...saved.drafts, [theme]: '' } }); setDone(false); }}>Clear draft</button>
      </div>
      {done && (
        <div className="stack">
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Checklist</h3>
            <ul style={{ margin: 0 }}>
              <li>{paras.length === 5 ? '✅' : '⚠️'} <strong>5 paragraphs</strong>: you have {paras.length}.</li>
              <li>{works.length >= 3 ? '✅' : '⚠️'} <strong>3 artworks</strong>: spotted {works.length}{works.length ? ` (${works.map(title).join(', ')})` : ''}. {works.length < 3 && 'Name each artwork clearly.'}</li>
              <li>{thesisOnTopic ? '✅' : '⚠️'} <strong>Thesis on topic</strong>: {thesisOnTopic ? 'your first paragraph talks about the theme.' : `your first paragraph doesn’t clearly mention ${theme.toLowerCase()}.`}</li>
              <li>Check yourself: does each body paragraph have <strong>two specific details</strong> you can see, and a sentence saying <strong>why it matters</strong> for the theme?</li>
              <li>Check yourself: does the conclusion <strong>return to the thesis</strong> and say what the three works show together?</li>
            </ul>
            <p className="muted" style={{ marginBottom: 0 }}>The artwork and paragraph counts are automatic guesses; trust your own read.</p>
          </div>
          <h3 style={{ margin: 0 }}>Compare with the model plan</h3>
          <PlanView p={p} />
        </div>
      )}
    </div>
  );
}

export default function EssayPrep() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') ?? 'method') as Tab;
  const [saved, setSavedState] = useState<Saved>(() => load());
  const setSaved = (s: Saved) => { save(s); setSavedState(s); };
  const [theme, setTheme] = useState<Theme>('Power & leadership');
  return (
    <div>
      <h1>Essay Prep</h1>
      <p className="muted">For the long essay: you get <strong>4 topics</strong>, choose one, and write <strong>5 paragraphs</strong> with <strong>3 artworks</strong>.</p>
      <div className="tabs" role="tablist" aria-label="Essay prep sections">
        {TABS.map(([id, label]) => <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => setParams({ tab: id })}>{label}</button>)}
      </div>
      <div style={{ marginTop: '1rem' }}>
        {tab === 'method' && (
          <div className="stack">
            <section className="card prose"><Markdown source={method} /></section>
            <Coverage />
            <div className="row">
              <button type="button" className="primary" onClick={() => setParams({ tab: 'plans' })}>Step 1: read the theme plans →</button>
            </div>
          </div>
        )}
        {tab === 'plans' && (
          <div className="stack">
            <div className="chips" role="group" aria-label="Themes">
              {ESSAY_PLANS.map((p) => <button key={p.theme} type="button" className={`chip ${theme === p.theme ? 'good' : ''}`} aria-pressed={theme === p.theme} onClick={() => setTheme(p.theme)}>{p.theme}</button>)}
            </div>
            <PlanView key={theme} p={PLAN_BY_THEME[theme]} />
            <div className="row"><button type="button" className="primary" onClick={() => setParams({ tab: 'drill' })}>Step 2: recall drill →</button></div>
          </div>
        )}
        {tab === 'drill' && <DrillView saved={saved} setSaved={setSaved} />}
        {tab === 'timed' && <TimedView saved={saved} setSaved={setSaved} />}
      </div>
    </div>
  );
}
