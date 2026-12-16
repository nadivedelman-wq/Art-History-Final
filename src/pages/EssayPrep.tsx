import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ARTWORK_BY_ID } from '../content/artworks';
import { KEY_ARTWORKS, THEMES, type Theme } from '../content/keyArtworks';
import { ESSAY_KIT, ESSAY_PLANS, KIT_CARDS, PLAN_BY_THEME, mentionedArtworks, type EssayPlan } from '../content/essayPlans';
import { Markdown } from '../components/Markdown';
import { ArtImage } from '../components/ArtImage';
import method from '../content/guides/essay-method.md?raw';
import { RELIGION_ESSAY, RELIGION_WORKS } from '../content/religionGuide';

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
const TABS = [['sprint', '⏱ 90-minute sprint'], ['religion', '✡ Religion guide'], ['method', 'How to study it'], ['plans', 'Theme plans'], ['drill', 'Recall drill'], ['timed', 'Timed essay']] as const;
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

function DrillView({ saved, setSaved, initial = 'Power & leadership' }: { saved: Saved; setSaved: (s: Saved) => void; initial?: Theme }) {
  const [theme, setTheme] = useState<Theme>(initial);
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

function TimedView({ saved, setSaved, initial = 'Religion' }: { saved: Saved; setSaved: (s: Saved) => void; initial?: Theme }) {
  const [theme, setTheme] = useState<Theme>(initial);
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


/** Flip through the six kit artworks: say what it is and two details, then check. */
function KitCards() {
  const [queue, setQueue] = useState<string[]>(ESSAY_KIT);
  const [shown, setShown] = useState(false);
  const [round, setRound] = useState(1);
  const id = queue[0];
  if (!id) {
    return (
      <div className="card stack">
        <p style={{ margin: 0 }}><strong>All 6 done.</strong> You know your evidence for any topic.</p>
        <div><button type="button" onClick={() => { setQueue(ESSAY_KIT); setRound(round + 1); setShown(false); }}>Go through them again</button></div>
      </div>
    );
  }
  const c = KIT_CARDS[id];
  const k = KEY_ARTWORKS.find((x) => x.artworkId === id);
  const next = (again: boolean) => { const rest = queue.slice(1); setQueue(again ? [...rest, id] : rest); setShown(false); };
  return (
    <div className="card stack">
      <span className="muted">{queue.length} left{round > 1 ? ` · round ${round}` : ''}</span>
      <div className="essay-body">
        <div className="essay-body-img"><ArtImage id={id} alt={title(id)} thumb hideMeta /></div>
        <div className="stack">
          <h3 style={{ margin: 0 }}>{title(id)}</h3>
          {!shown ? (
            <>
              <p style={{ margin: 0 }}>Say out loud: <strong>what is it</strong> (where, when, material) and <strong>two things you can see</strong>.</p>
              <div><button type="button" className="primary" onClick={() => setShown(true)}>Check</button></div>
            </>
          ) : (
            <>
              <p style={{ margin: 0 }}>{c.what}</p>
              <ul style={{ margin: 0 }}>{c.details.map((d) => <li key={d}>{d}</li>)}</ul>
              <p className="muted" style={{ margin: 0 }}>Fits: {THEMES.filter((t) => k?.themes[t]).join(', ')}</p>
              <div className="row">
                <button type="button" className="danger" onClick={() => next(true)}>Not yet (see it again)</button>
                <button type="button" className="primary" onClick={() => next(false)}>Got it</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** One page to re-read right before the exam. */
function CheatSheet() {
  return (
    <div className="card stack cheat-sheet">
      <h2 style={{ margin: 0 }}>Essay cheat sheet</h2>
      <p style={{ margin: 0 }}><strong>Format:</strong> pick 1 of 4 topics · 5 paragraphs · 3 artworks.</p>
      <ol style={{ margin: 0 }}>
        <li><strong>Intro:</strong> one opening line, then the thesis: “Across [cultures], [theme] shaped art: [work 1], [work 2] and [work 3] each use [materials/images/spaces] to [purpose].”</li>
        <li><strong>Body 1–3</strong> (one artwork each): topic sentence → two details you can see → <em>so what</em> for the theme.</li>
        <li><strong>Conclusion:</strong> back to the thesis; what the three works show together.</li>
      </ol>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Artwork</th><th>What it is</th><th>Two details</th><th>Themes</th></tr></thead>
          <tbody>
            {ESSAY_KIT.map((id) => {
              const k = KEY_ARTWORKS.find((x) => x.artworkId === id);
              return (
                <tr key={id}>
                  <td><strong>{title(id)}</strong></td>
                  <td>{KIT_CARDS[id].what}</td>
                  <td><ul style={{ margin: 0, paddingLeft: '1.1rem' }}>{KIT_CARDS[id].details.map((d) => <li key={d}>{d}</li>)}</ul></td>
                  <td>{THEMES.filter((t) => k?.themes[t]).join(', ')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p style={{ margin: 0 }}><strong>Which 3 for which theme:</strong></p>
      <ul style={{ margin: 0 }}>
        {ESSAY_PLANS.map((p) => <li key={p.theme}><strong>{p.theme}:</strong> {p.body.map((b) => title(b.artworkId).split(/[,(]/)[0].trim()).join(' · ')}</li>)}
      </ul>
      <p className="muted" style={{ margin: 0 }}>Topic worded differently? Use the closest theme and reword the thesis.</p>
    </div>
  );
}

const SPRINT_KEY = 'arth110-study-center:essay-sprint';
interface SprintState { step: number; stepStartedAt: number }

function Sprint({ saved, setSaved }: { saved: Saved; setSaved: (s: Saved) => void }) {
  const [st, setSt] = useState<SprintState | null>(() => { try { return JSON.parse(localStorage.getItem(SPRINT_KEY) ?? 'null'); } catch { return null; } });
  const [now, setNow] = useState(Date.now());
  const [planTheme, setPlanTheme] = useState<Theme>('Power & leadership');
  useEffect(() => { if (!st) return; const iv = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(iv); }, [st]);
  const put = (v: SprintState | null) => { try { if (v) localStorage.setItem(SPRINT_KEY, JSON.stringify(v)); else localStorage.removeItem(SPRINT_KEY); } catch { /* ignore */ } setSt(v); };
  const steps: { title: string; minutes: number; how: string; body: ReactNode }[] = [
    { title: 'Learn your evidence: the 6-artwork kit', minutes: 15,
      how: 'For each artwork, say what it is and two details out loud BEFORE you check. Tap “Not yet” to see it again. Go around twice if you have time.',
      body: <KitCards /> },
    { title: 'Read two model plans', minutes: 10,
      how: 'Read Power & leadership and Religion slowly. Notice the pattern in each body paragraph: topic sentence → two details → so what.',
      body: (
        <div className="stack">
          <div className="chips" role="group" aria-label="Themes">
            {(['Power & leadership', 'Religion'] as Theme[]).map((t) => <button key={t} type="button" className={`chip ${planTheme === t ? 'good' : ''}`} aria-pressed={planTheme === t} onClick={() => setPlanTheme(t)}>{t}</button>)}
          </div>
          <PlanView key={planTheme} p={PLAN_BY_THEME[planTheme]} />
        </div>
      ) },
    { title: 'Recall drill: write the plans from memory', minutes: 20,
      how: 'About 10 minutes each: Power & leadership, then switch the theme to Funerary art (a new one). Write the thesis and the three body points without looking, then compare with the model.',
      body: <DrillView saved={saved} setSaved={setSaved} initial="Power & leadership" /> },
    { title: 'Write one full timed essay', minutes: 35,
      how: 'Pick a theme you haven’t drilled (Trade routes is set). Start the 35-minute timer. Spend the first 5 minutes planning, then write all 5 paragraphs. Check it with the checklist at the end.',
      body: <TimedView saved={saved} setSaved={setSaved} initial="Trade routes" /> },
    { title: 'Final review: the cheat sheet', minutes: 10,
      how: 'Read the cheat sheet once, then cover it and say which three artworks you’d use for each theme. You’re ready.',
      body: <CheatSheet /> },
  ];
  const total = steps.reduce((a, x) => a + x.minutes, 0);
  if (!st) {
    return (
      <div className="stack">
        <div className="card stack">
          <h2 style={{ margin: 0 }}>The 90-minute essay sprint</h2>
          <p style={{ margin: 0 }}>One guided path, nothing to decide. Each step has its own timer; when it runs out, move on.</p>
          <ol style={{ margin: 0 }}>
            {steps.map((x) => <li key={x.title}><strong>{x.minutes} min</strong>: {x.title}</li>)}
          </ol>
          <p className="muted" style={{ margin: 0 }}>Total {total} minutes. Your place is saved if you close the page.</p>
          <div><button type="button" className="primary" onClick={() => put({ step: 0, stepStartedAt: Date.now() })}>Start the sprint</button></div>
        </div>
      </div>
    );
  }
  const step = steps[Math.min(st.step, steps.length - 1)];
  const left = Math.max(0, st.stepStartedAt + step.minutes * 60000 - now);
  const mm = Math.floor(left / 60000); const ss = Math.floor((left % 60000) / 1000);
  const go = (i: number) => put({ step: i, stepStartedAt: Date.now() });
  return (
    <div className="stack">
      <div className="card stack sprint-head">
        <div className="spread">
          <strong>Step {st.step + 1} of {steps.length}: {step.title}</strong>
          <span className="countdown-time" style={{ fontSize: '1.4rem' }}>{mm}:{String(ss).padStart(2, '0')}</span>
        </div>
        <div className="sprint-bar" aria-hidden="true">{steps.map((x, i) => <span key={x.title} className={i < st.step ? 'done' : i === st.step ? 'now' : ''} style={{ flex: x.minutes }} />)}</div>
        <p style={{ margin: 0 }}>{step.how}</p>
        {left === 0 && <div className="feedback good" role="status">Time for this step is up. Wrap up and go to the next one.</div>}
        <div className="row">
          {st.step > 0 && <button type="button" onClick={() => go(st.step - 1)}>← Back</button>}
          {st.step < steps.length - 1
            ? <button type="button" className="primary" onClick={() => go(st.step + 1)}>Next step →</button>
            : <span className="muted">Last step. Good luck at 2 pm!</span>}
          <button type="button" className="link" onClick={() => put(null)}>Restart sprint</button>
        </div>
      </div>
      <div key={st.step}>{step.body}</div>
    </div>
  );
}


/** Easy-to-remember guide for a religion essay: one artwork per faith. */
export function ReligionGuide() {
  const [quiz, setQuiz] = useState(false);
  const byId = Object.fromEntries(RELIGION_WORKS.map((w) => [w.artworkId, w]));
  return (
    <div className="stack">
      <div className="card stack" style={{ background: 'var(--accent-soft)' }}>
        <h2 style={{ margin: 0 }}>One faith, one artwork, one word</h2>
        <p style={{ margin: 0 }}>Memorize the four words in order: <strong>STORIES · SHINE · BODY · SPACE</strong>. Each one tells you the artwork and how it reaches the sacred.</p>
        <ul style={{ margin: 0 }}>
          {RELIGION_WORKS.map((w) => <li key={w.artworkId}><strong>{w.keyword}</strong> = {w.faith}: {title(w.artworkId)}</li>)}
        </ul>
        <p className="muted" style={{ margin: 0 }}>For the essay you need 3. The easy set: <strong>Dura-Europos (Jewish), San Vitale (Christian), Córdoba (Islamic)</strong>. The Gandharan Buddha is your backup.</p>
      </div>
      {RELIGION_WORKS.map((w) => (
        <div key={w.artworkId} className="card essay-body">
          <div className="essay-body-img"><ArtImage id={w.artworkId} alt={title(w.artworkId)} thumb hideMeta /></div>
          <div className="stack" style={{ gap: '0.35rem' }}>
            <div><span className="chip good">{w.faith}</span> <strong style={{ fontSize: '1.05rem' }}>{w.keyword}: {title(w.artworkId)}</strong></div>
            <p style={{ margin: 0 }}><strong>Memory hook:</strong> {w.hook}</p>
            <p style={{ margin: 0 }}><strong>What it is:</strong> {w.what}</p>
            <p style={{ margin: 0 }}><strong>What you see:</strong></p>
            <ul style={{ margin: 0 }}>{w.details.map((d) => <li key={d}>{d}</li>)}</ul>
            <p style={{ margin: 0 }}><strong>So what (religion):</strong> {w.soWhat}</p>
          </div>
        </div>
      ))}
      <div className="card stack">
        <h2 style={{ margin: 0 }}>Ready-made religion essay (5 paragraphs)</h2>
        <p style={{ margin: 0 }}><strong>¶1 Intro:</strong> {RELIGION_ESSAY.hook} <strong>Thesis:</strong> {RELIGION_ESSAY.thesis}</p>
        {RELIGION_ESSAY.order.map((id, i) => {
          const w = byId[id];
          return <p key={id} style={{ margin: 0 }}><strong>¶{i + 2} {w.faith} ({title(id)}):</strong> {w.what} {w.details.slice(0, 2).join(' ')} {w.soWhat}</p>;
        })}
        <p style={{ margin: 0 }}><strong>¶5 Conclusion:</strong> {RELIGION_ESSAY.conclusion}</p>
        <p className="muted" style={{ margin: 0 }}>{RELIGION_ESSAY.swap}</p>
      </div>
      <div className="card stack">
        <h3 style={{ margin: 0 }}>Extra points: compare, don’t just list</h3>
        <ul style={{ margin: 0 }}>{RELIGION_ESSAY.compare.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>
      <div className="card stack">
        <h3 style={{ margin: 0 }}>Quick self-test</h3>
        {!quiz ? <div><button type="button" className="primary" onClick={() => setQuiz(true)}>Test me</button></div> : (
          <div className="stack">
            {RELIGION_WORKS.map((w) => (
              <details key={w.artworkId}>
                <summary><strong>{w.keyword}</strong>: which artwork, and two things you can see?</summary>
                <p style={{ margin: '0.4rem 0 0' }}>{title(w.artworkId)} ({w.faith}). {w.details.slice(0, 2).join(' ')}</p>
              </details>
            ))}
            <details>
              <summary>Why did the Dura-Europos paintings survive?</summary>
              <p style={{ margin: '0.4rem 0 0' }}>The town filled the synagogue with earth to strengthen its defenses before it fell in 256 CE, burying the paintings.</p>
            </details>
            <details>
              <summary>What does Dura-Europos prove about Jewish art?</summary>
              <p style={{ margin: '0.4rem 0 0' }}>That Jewish worship spaces could have figural, narrative paintings, not only symbols.</p>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}

export default function EssayPrep() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') ?? 'sprint') as Tab;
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
        {tab === 'sprint' && <Sprint saved={saved} setSaved={setSaved} />}
        {tab === 'religion' && <ReligionGuide />}
        {tab === 'method' && (
          <div className="stack">
            <section className="card prose"><Markdown source={method} /></section>
            <Coverage />
            <CheatSheet />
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
