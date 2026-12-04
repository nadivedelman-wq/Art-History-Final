import { useEffect, useMemo, useRef, useState } from 'react';
import { ARTWORK_BY_ID } from '../content/artworks';
import { SHORT_ANSWERS } from '../content/shortAnswers';
import { TERM_BY_ID } from '../content/terms';
import { UNITS, unitName } from '../content/units';
import { AiFeedback } from '../components/AiFeedback';
import { TimerDisplay, useTimer } from '../components/Timer';
import { gradeShortAnswer, wordCount, type ProvisionalResult } from '../lib/grading';
import { recordAttempt, startSession, useStore } from '../lib/store';
import type { ShortAnswerPrompt, ShortAnswerType, UnitId } from '../types';

const TYPE_LABEL: Record<ShortAnswerType, string> = {
  'define-example': 'Define + example', distinguish: 'Distinguish', 'culture-id': 'Identify culture', symbol: 'Symbol/attribute', 'form-meaning': 'Form → meaning',
};

/** Self-scored answers at or above this fraction count as "correct" for spaced repetition. */
export const SELF_SCORE_PASS = 0.7;

export function ProvisionalPanel({ result }: { result: ProvisionalResult }) {
  return (
    <div className="card">
      <div className="spread">
        <h3 style={{ margin: 0 }}>Provisional offline check</h3>
        <span className="chip warn">Provisional: keyword matching, not a grade</span>
      </div>
      <p className="muted" style={{ fontSize: '0.88rem' }}>
        This checks whether key concepts appear in your answer. It cannot judge whether your explanation is correct, so score yourself against the rubric below.
      </p>
      <table>
        <thead><tr><th>Criterion</th><th>Concepts found</th><th>Possibly missing</th><th>Suggested</th></tr></thead>
        <tbody>
          {result.checks.map((c) => (
            <tr key={c.criterion.id}>
              <td>{c.criterion.label}</td>
              <td>{c.checkable ? (c.recognized.length ? c.recognized.join(', ') : '—') : <span className="muted">not auto-checkable</span>}</td>
              <td>{c.missing.map((g) => g[0]).join(', ') || '—'}</td>
              <td>{c.checkable ? `${c.suggested}/${c.criterion.points}` : `?/${c.criterion.points}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {result.flags.length > 0 && (
        <div className="feedback warn"><strong>Things to check</strong><ul style={{ margin: 0 }}>{result.flags.map((f, i) => <li key={i}>{f}</li>)}</ul></div>
      )}
    </div>
  );
}

export function SelfScore({ criteria, onSave, saved }: { criteria: { id: string; label: string; points: number; description: string }[]; onSave: (scores: Record<string, number>) => void; saved?: boolean }) {
  const [scores, setScores] = useState<Record<string, number>>({});
  const total = criteria.reduce((s, c) => s + c.points, 0);
  const sum = criteria.reduce((s, c) => s + (scores[c.id] ?? 0), 0);
  const complete = criteria.every((c) => scores[c.id] !== undefined);
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Rubric and self-score</h3>
      <table>
        <thead><tr><th>Criterion</th><th>What earns it</th><th>Your score</th></tr></thead>
        <tbody>
          {criteria.map((c) => (
            <tr key={c.id}>
              <td><strong>{c.label}</strong></td>
              <td>{c.description}</td>
              <td>
                <label className="sr-only" htmlFor={`self-${c.id}`}>{c.label} score out of {c.points}</label>
                <input id={`self-${c.id}`} type="number" min={0} max={c.points} step={0.5} style={{ width: 70 }} disabled={saved}
                  value={scores[c.id] ?? ''} onChange={(e) => setScores((s) => ({ ...s, [c.id]: Math.max(0, Math.min(c.points, Number(e.target.value))) }))} /> / {c.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="spread" style={{ marginTop: '0.5rem' }}>
        <strong>Self-score: {sum}/{total}</strong>
        <button type="button" className="primary" disabled={!complete || saved} onClick={() => onSave(scores)}>{saved ? 'Saved' : 'Save self-score'}</button>
      </div>
    </div>
  );
}

function PromptRunner({ p, onExit }: { p: ShortAnswerPrompt; onExit: () => void }) {
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<ProvisionalResult | null>(null);
  const [saved, setSaved] = useState(false);
  const timer = useTimer();
  const session = useRef('');
  useEffect(() => { session.current = startSession('short'); timer.start(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => { timer.pause(); setResult(gradeShortAnswer(p, answer)); };
  const save = (scores: Record<string, number>) => {
    const score = Object.values(scores).reduce((a, b) => a + b, 0);
    const pass = score / p.rubric.total >= SELF_SCORE_PASS;
    recordAttempt({
      itemId: p.id, kind: 'short', format: 'short', termIds: p.termIds, units: p.units, correct: pass, answer,
      score, maxScore: p.rubric.total, scoreSource: 'self', sessionId: session.current,
      mistake: { prompt: p.prompt, yourAnswer: answer, correctAnswer: p.exampleResponse, explanation: `Self-score ${score}/${p.rubric.total}.` },
    });
    setSaved(true);
  };

  return (
    <div>
      <div className="spread">
        <h1>Short Answer</h1>
        <button type="button" onClick={onExit}>← All prompts</button>
      </div>
      <div className="card">
        <div className="chips" style={{ marginBottom: '0.5rem' }}>
          <span className="chip info">{TYPE_LABEL[p.type]}</span>
          {p.units.map((u) => <span key={u} className="chip">{unitName(u)}</span>)}
          <span className="chip">{p.rubric.total} pts</span>
        </div>
        <p style={{ fontSize: '1.1rem' }} id="sa-prompt">{p.prompt}</p>
        <textarea aria-labelledby="sa-prompt" value={answer} onChange={(e) => setAnswer(e.target.value)} readOnly={Boolean(result)} rows={7} placeholder="Write 3–6 sentences: define, give a specific example, explain why it matters." />
        <div className="spread">
          <span className="muted">{wordCount(answer)} words · <TimerDisplay seconds={timer.elapsed} label="Elapsed time" /></span>
          {!result && <button type="button" className="primary" onClick={submit} disabled={!answer.trim()}>Submit for feedback</button>}
        </div>
      </div>
      {result && (
        <>
          <ProvisionalPanel result={result} />
          <SelfScore criteria={p.rubric.criteria} onSave={save} saved={saved} />
          <details className="card" open>
            <summary>Model answer (one good possibility)</summary>
            <p>{p.exampleResponse}</p>
            {p.artworkIds.length > 0 && <p className="muted">Relevant works: {[...p.artworkIds, ...(p.acceptableExamples ?? [])].map((id) => ARTWORK_BY_ID[id]?.title ?? id).join('; ')}</p>}
            {p.termIds.length > 0 && <p className="muted">Terms: {p.termIds.map((id) => TERM_BY_ID[id]?.term).join(', ')}</p>}
          </details>
          <AiFeedback prompt={p.prompt} rubric={p.rubric.criteria.map(({ id, label, points, description }) => ({ id, label, points, description }))} answer={answer} kind={`short answer (${p.type})`} />
        </>
      )}
    </div>
  );
}

export default function ShortAnswer() {
  const attempts = useStore((s) => s.attempts);
  const [unit, setUnit] = useState<UnitId | ''>('');
  const [type, setType] = useState<ShortAnswerType | ''>('');
  const [active, setActive] = useState<ShortAnswerPrompt | null>(null);
  const last = useMemo(() => {
    const m = new Map<string, { score?: number; max?: number }>();
    for (const a of attempts) if (a.kind === 'short') m.set(a.itemId, { score: a.score, max: a.maxScore });
    return m;
  }, [attempts]);
  const list = SHORT_ANSWERS.filter((p) => (!unit || p.units.includes(unit)) && (!type || p.type === type));
  if (active) return <PromptRunner key={active.id} p={active} onExit={() => setActive(null)} />;
  const unattempted = list.filter((p) => !last.has(p.id));
  return (
    <div>
      <h1>Short Answer</h1>
      <p className="muted">{SHORT_ANSWERS.length} prompts with rubrics. Feedback is provisional (offline keyword checks) plus your own rubric score. Optional AI feedback requires opt-in.</p>
      <div className="card row">
        <label>Unit <select value={unit} onChange={(e) => setUnit(e.target.value as UnitId | '')}><option value="">All</option>{UNITS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
        <label>Type <select value={type} onChange={(e) => setType(e.target.value as ShortAnswerType | '')}><option value="">All</option>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <button type="button" className="primary" disabled={!list.length} onClick={() => { const pool = unattempted.length ? unattempted : list; setActive(pool[Math.floor(Math.random() * pool.length)]); }}>Random prompt</button>
      </div>
      <p className="muted" aria-live="polite">{list.length} prompts · {list.length - unattempted.length} attempted</p>
      <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
        {list.map((p) => {
          const l = last.get(p.id);
          return (
            <li key={p.id} className="card spread">
              <div style={{ flex: 1, minWidth: 240 }}>
                <span className="chip info">{TYPE_LABEL[p.type]}</span> {p.prompt}
              </div>
              <div className="row">
                {l && <span className="chip">{l.score !== undefined ? `last: ${l.score}/${l.max}` : 'attempted'}</span>}
                <button type="button" onClick={() => setActive(p)}>Answer</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
