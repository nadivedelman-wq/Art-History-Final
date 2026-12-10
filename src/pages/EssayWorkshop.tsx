import { askConfirm } from '../components/ConfirmDialog';
import { useEffect, useRef, useState } from 'react';
import { ARTWORK_BY_ID } from '../content/artworks';
import { ESSAYS, ESSAY_RUBRIC, ESSAY_TOTAL } from '../content/essays';
import { TERM_BY_ID } from '../content/terms';
import { unitName } from '../content/units';
import { AiFeedback } from '../components/AiFeedback';
import { TimerDisplay, useTimer } from '../components/Timer';
import { checkEssay, wordCount, type EssayCheckResult } from '../lib/grading';
import { recordAttempt, saveEssay, startSession, useStore } from '../lib/store';
import type { EssayPrompt } from '../types';
import { SelfScore, SELF_SCORE_PASS } from './ShortAnswer';

function Workshop({ p, onExit }: { p: EssayPrompt; onExit: () => void }) {
  const draft = useStore((s) => s.essays[p.id]);
  const [text, setText] = useState(draft?.text ?? '');
  const [outline, setOutline] = useState(draft?.outline ?? '');
  const [check, setCheck] = useState<EssayCheckResult | null>(null);
  const [saved, setSaved] = useState(false);
  const [limit, setLimit] = useState(30);
  const timer = useTimer();
  const session = useRef('');
  const [savedAt, setSavedAt] = useState<number | null>(draft?.updatedAt ?? null);
  useEffect(() => { session.current = startSession('essay'); }, []);
  // autosave
  useEffect(() => {
    if (text === (draft?.text ?? '') && outline === (draft?.outline ?? '')) return;
    const id = setTimeout(() => { saveEssay(p.id, { text, outline }); setSavedAt(Date.now()); }, 600);
    return () => clearTimeout(id);
  }, [text, outline]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    timer.pause();
    const revisions = [...(draft?.revisions ?? []), { at: Date.now(), text }].slice(-20);
    saveEssay(p.id, { text, outline, revisions, submittedAt: Date.now() });
    setCheck(checkEssay(p, text));
    setSaved(false);
  };
  const saveScore = (scores: Record<string, number>) => {
    const score = Object.values(scores).reduce((a, b) => a + b, 0);
    saveEssay(p.id, { selfScores: scores });
    recordAttempt({
      itemId: p.id, kind: 'essay', format: 'essay', termIds: p.termIds, units: p.units, correct: score / ESSAY_TOTAL >= SELF_SCORE_PASS,
      answer: text, score, maxScore: ESSAY_TOTAL, scoreSource: 'self', sessionId: session.current,
      mistake: { prompt: p.prompt, yourAnswer: text.slice(0, 600), correctAnswer: p.outlines[0]?.points.join(' / ') ?? '', explanation: `Self-score ${score}/${ESSAY_TOTAL}.` },
    });
    setSaved(true);
  };
  const revisions = draft?.revisions ?? [];

  return (
    <div>
      <div className="spread">
        <h1>Essay Workshop</h1>
        <button type="button" onClick={onExit}>← All prompts</button>
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{p.title}</h2>
        <p style={{ fontSize: '1.05rem' }} id="essay-prompt">{p.prompt}</p>
        <div className="chips">{p.units.map((u) => <span key={u} className="chip">{unitName(u)}</span>)}<span className="chip">/{ESSAY_TOTAL} rubric (shown after you submit)</span></div>
      </div>
      <div className="card row">
        <TimerDisplay seconds={timer.elapsed} limit={limit * 60} label="Essay time remaining" />
        {timer.running ? <button type="button" onClick={timer.pause}>Pause timer</button> : <button type="button" onClick={timer.start}>{timer.elapsed ? 'Resume' : 'Start'} timer</button>}
        <button type="button" onClick={() => timer.reset()}>Reset</button>
        <label>Limit <select value={limit} onChange={(e) => setLimit(Number(e.target.value))}>{[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} min</option>)}</select></label>
      </div>
      <div className="card">
        <label htmlFor="essay-outline"><strong>Your outline / plan</strong> <span className="muted">(optional)</span></label>
        <textarea id="essay-outline" rows={4} value={outline} onChange={(e) => setOutline(e.target.value)} placeholder="Thesis… Work 1 evidence… Work 2 evidence… Why the difference matters…" />
        <label htmlFor="essay-text" style={{ display: 'block', marginTop: '0.75rem' }}><strong>Essay</strong></label>
        <textarea id="essay-text" rows={16} value={text} onChange={(e) => { setText(e.target.value); setCheck(null); }} aria-describedby="essay-prompt" />
        <div className="spread">
          <span className="muted">{wordCount(text)} words · {savedAt ? `autosaved ${new Date(savedAt).toLocaleTimeString()}` : 'not saved yet'} · {revisions.length} submitted revision(s)</span>
          <button type="button" className="primary" onClick={submit} disabled={wordCount(text) < 20}>Submit this version</button>
        </div>
      </div>

      {check && (
        <div className="stack" aria-live="polite">
          <div className="card">
            <div className="spread"><h3 style={{ margin: 0 }}>Provisional structural check</h3><span className="chip warn">Provisional, not a grade</span></div>
            <p className="muted" style={{ fontSize: '0.88rem' }}>Counts and keyword checks only. It cannot judge the quality of your argument.</p>
            <p>{check.wordCount} words · {check.paragraphs} paragraphs · thesis-like first paragraph: {check.hasThesisLike ? 'yes' : 'not detected'}</p>
            <p>Library works detected: {check.artworksMentioned.length ? check.artworksMentioned.map((id) => ARTWORK_BY_ID[id]?.title).join('; ') : 'none'}</p>
            <p>Prompt vocabulary used: {check.termsMentioned.length ? check.termsMentioned.map((id) => TERM_BY_ID[id]?.term).join(', ') : 'none'}</p>
            <table>
              <thead><tr><th>Content check</th><th>Found</th><th>Possibly missing</th></tr></thead>
              <tbody>{check.checks.map((c) => <tr key={c.label}><td>{c.label}</td><td>{c.recognized.join(', ') || '—'}</td><td>{c.missing.map((g) => g[0]).join(', ') || '—'}</td></tr>)}</tbody>
            </table>
            {check.flags.length > 0 && <div className="feedback warn"><strong>Things to check</strong><ul style={{ margin: 0 }}>{check.flags.map((f, i) => <li key={i}>{f}</li>)}</ul></div>}
          </div>
          <SelfScore key={revisions.length} criteria={ESSAY_RUBRIC.map((c) => ({ ...c }))} onSave={saveScore} saved={saved} />
          <details className="card">
            <summary>Sample outlines (possibilities, not the one right answer)</summary>
            {p.outlines.map((o) => <div key={o.label}><h4>{o.label}</h4><ul>{o.points.map((x, i) => <li key={i}>{x}</li>)}</ul></div>)}
          </details>
          <details className="card">
            <summary>Evidence bank</summary>
            <ul>{p.evidenceBank.map((e, i) => <li key={i}>{e.artworkId && <strong>{ARTWORK_BY_ID[e.artworkId]?.title}: </strong>}{e.point}</li>)}</ul>
          </details>
          <details className="card">
            <summary>Common pitfalls</summary>
            <ul>{p.pitfalls.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </details>
          <AiFeedback prompt={p.prompt} rubric={ESSAY_RUBRIC.map((c) => ({ ...c }))} answer={text} kind="comparative essay" />
        </div>
      )}

      {revisions.length > 0 && (
        <details className="card">
          <summary>Revision history ({revisions.length})</summary>
          <ol>
            {revisions.map((r, i) => (
              <li key={r.at}>
                {new Date(r.at).toLocaleString()} · {wordCount(r.text)} words
                <button type="button" className="link" style={{ marginLeft: '0.5rem' }} onClick={async () => { if (await askConfirm('Replace the current text with this revision?')) setText(r.text); }}>Restore</button>
                {i === revisions.length - 1 && <span className="muted"> (latest)</span>}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

export default function EssayWorkshop() {
  const essays = useStore((s) => s.essays);
  const [active, setActive] = useState<EssayPrompt | null>(null);
  if (active) return <Workshop key={active.id} p={active} onExit={() => setActive(null)} />;
  return (
    <div>
      <h1>Essay Workshop</h1>
      <p className="muted">{ESSAYS.length} comparative prompts. Write first; the /25 rubric, sample outlines and evidence bank are revealed after you submit. Drafts autosave.</p>
      <div className="grid grid-2">
        {ESSAYS.map((e) => {
          const d = essays[e.id];
          const self = d?.selfScores ? Object.values(d.selfScores).reduce((a, b) => a + b, 0) : null;
          return (
            <article key={e.id} className="card">
              <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>{e.title}</h2>
              <p style={{ fontSize: '0.92rem' }}>{e.prompt}</p>
              <div className="spread">
                <span className="muted" style={{ fontSize: '0.85rem' }}>
                  {d?.text ? `${wordCount(d.text)} words drafted` : 'not started'}{self !== null ? ` · self-score ${self}/${ESSAY_TOTAL}` : ''}
                </span>
                <button type="button" className="primary" onClick={() => setActive(e)}>{d?.text ? 'Continue' : 'Start'}</button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
