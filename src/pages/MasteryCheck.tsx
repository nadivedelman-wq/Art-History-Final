import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TERMS, TERM_BY_ID } from '../content/terms';
import { presentMcq, reverseQuestion } from '../lib/mcqGen';
import { heatStatus } from '../lib/stats';
import { getState, markCheckPassed, markMasteredManually, overrideAttempt, recordAttempt, startSession, unmarkMastered, useStore } from '../lib/store';
import { redactTerm, shuffle } from '../lib/text';
import type { Mcq } from '../types';
import { OverrideButton } from '../components/OverrideButton';
import { feedbackForMatch } from './Flashcards';
import { McqQuestion } from './MultipleChoice';

/**
 * Mastery Check: proves in-progress terms directly. Each chosen term gets two
 * questions in different formats (type the term from its definition; pick the
 * definition for the term). A term passes only if BOTH are right on the first try.
 */
type Q = { termId: string; kind: 'typed' } | { termId: string; kind: 'mcq'; mcq: Mcq };
type Outcome = Record<string, { typed?: boolean; mcq?: boolean }>;

function buildQuestions(termIds: string[]): Q[] {
  const typed: Q[] = shuffle(termIds).map((termId) => ({ termId, kind: 'typed' }));
  const mcq: Q[] = shuffle(termIds).map((termId) => ({ termId, kind: 'mcq', mcq: presentMcq(reverseQuestion(TERM_BY_ID[termId])) }));
  // all typed questions first, then multiple choice, so the options can't hint the typed answers
  return [...typed, ...mcq];
}

function TypedQuestion({ termId, onAnswered, onOverride }: { termId: string; onAnswered: (correct: boolean, answer: string) => void; onOverride: () => void }) {
  const t = TERM_BY_ID[termId];
  const [typed, setTyped] = useState('');
  const [fb, setFb] = useState<ReturnType<typeof feedbackForMatch> | null>(null);
  const [overridden, setOverridden] = useState(false);
  return (
    <div>
      <p className="muted" style={{ marginTop: 0 }}>Type the term this describes:</p>
      <p style={{ fontSize: '1.1rem' }}>{redactTerm(t.definition, t)}</p>
      <form className="row" onSubmit={(e) => { e.preventDefault(); if (fb) return; const r = feedbackForMatch(typed, t); setFb(r); onAnswered(r.correct, typed); }}>
        <label htmlFor="mc-typed" className="sr-only">Your answer</label>
        <input id="mc-typed" type="text" autoComplete="off" autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} readOnly={Boolean(fb)} />
        <button type="submit" className="primary" disabled={Boolean(fb)}>Check</button>
      </form>
      {fb && <div className={`feedback ${fb.correct ? 'good' : 'bad'}`} role="status"><strong>{fb.correct ? 'Correct' : 'Incorrect'}</strong>{fb.msg}
        {(!fb.correct || overridden) && <OverrideButton done={overridden} onOverride={() => { setOverridden(true); setFb({ ...fb, correct: true, msg: `The expected answer is ${t.term}.` }); onOverride(); }} />}
      </div>}
    </div>
  );
}

/** Lets you mark terms you already know as mastered (or undo that). */
function ManualMastery() {
  const s = useStore((x) => x);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [done, setDone] = useState('');
  const notMastered = TERMS.filter((t) => heatStatus(s, t.id) !== 'mastered');
  const manual = TERMS.filter((t) => s.terms[t.id]?.manualMasteredAt !== undefined && heatStatus(s, t.id) === 'mastered');
  const shown = notMastered.filter((t) => !q.trim() || t.term.toLowerCase().includes(q.trim().toLowerCase()));
  const toggle = (id: string) => { const n = new Set(sel); if (n.has(id)) n.delete(id); else n.add(id); setSel(n); };
  return (
    <details className="card" style={{ marginTop: '1rem' }}>
      <summary><strong>Already know some terms? Mark them mastered yourself</strong></summary>
      <div className="stack" style={{ marginTop: '0.75rem' }}>
        <p className="muted" style={{ margin: 0 }}>Tick terms you know cold. They count as mastered right away, still show up in random spot checks, and drop back to in progress if you miss one later.</p>
        <label>Find a term <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. apse" /></label>
        <div className="row">
          <button type="button" className="link" onClick={() => setSel(new Set([...sel, ...shown.map((t) => t.id)]))}>Select all shown</button>
          <button type="button" className="link" onClick={() => setSel(new Set())}>Clear</button>
        </div>
        <div className="grid grid-3" style={{ maxHeight: 320, overflowY: 'auto' }}>
          {shown.map((t) => (
            <label key={t.id} className="row"><input type="checkbox" checked={sel.has(t.id)} onChange={() => toggle(t.id)} /> {t.term}</label>
          ))}
        </div>
        <div className="row">
          <button type="button" className="primary" disabled={!sel.size} onClick={() => { markMasteredManually([...sel]); setDone(`Marked ${sel.size} term${sel.size === 1 ? '' : 's'} mastered.`); setSel(new Set()); }}>Mark {sel.size} as mastered</button>
          {done && <span role="status" className="muted">{done}</span>}
        </div>
        {manual.length > 0 && (
          <p className="muted" style={{ margin: 0 }}>Marked by you: {manual.map((t, k) => (
            <span key={t.id}>{k ? ', ' : ''}{t.term} <button type="button" className="link" aria-label={`Undo ${t.term}`} onClick={() => unmarkMastered([t.id])}>undo</button></span>
          ))}</p>
        )}
      </div>
    </details>
  );
}

export default function MasteryCheck() {
  const s = useStore((x) => x);
  const inProgress = useMemo(() => TERMS.filter((t) => { const h = heatStatus(s, t.id); return h === 'learning' || h === 'missed'; }), [s]);
  const mastered = useMemo(() => TERMS.filter((t) => heatStatus(s, t.id) === 'mastered'), [s]);
  const [spotOn, setSpotOn] = useState(true);
  const spotIds = useRef<Set<string>>(new Set());
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>({});
  const [passed, setPassed] = useState<string[] | null>(null);
  const session = useRef('');
  const outcomeRef = useRef<Outcome>({});
  const lastAttempt = useRef('');

  const selected = picked ?? new Set(inProgress.map((t) => t.id));
  const toggle = (id: string) => { const n = new Set(selected); if (n.has(id)) n.delete(id); else n.add(id); setPicked(n); };

  const location = useLocation();
  const fromCram = (location.state as { termIds?: string[] } | null)?.termIds?.filter((id) => TERM_BY_ID[id]);
  // arriving from Cram Mode's 3-minute timer: start right away on exactly those terms
  useEffect(() => { if (fromCram?.length) start(fromCram); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = (only?: string[], spotCount?: number) => {
    const base = only ?? inProgress.map((t) => t.id).filter((id) => selected.has(id));
    // mix in a few random mastered terms to double-check they stuck
    const n = spotCount ?? (spotOn ? Math.min(5, Math.max(1, Math.ceil(base.length * 0.25))) : 0);
    const spots = shuffle(mastered.map((t) => t.id).filter((id) => !base.includes(id))).slice(0, n);
    spotIds.current = new Set(spots);
    const ids = [...base, ...spots];
    session.current = startSession('mastery-check');
    outcomeRef.current = {};
    setQs(buildQuestions(ids)); setI(0); setAnswered(false); setOutcome({}); setPassed(null);
  };

  const answer = (q: Q, correct: boolean, text: string, chosenTermId?: string) => {
    setAnswered(true);
    outcomeRef.current = { ...outcomeRef.current, [q.termId]: { ...outcomeRef.current[q.termId], [q.kind]: correct } };
    setOutcome(outcomeRef.current);
    const t = TERM_BY_ID[q.termId];
    lastAttempt.current = recordAttempt({
      itemId: q.kind === 'mcq' ? q.mcq.id : `recall-${q.termId}`, kind: q.kind === 'mcq' ? 'mcq' : 'recall', format: q.kind === 'mcq' ? 'mcq' : 'flashcard',
      termIds: [q.termId], units: t.units, correct, answer: text, chosenTermId, sessionId: session.current, scoreSource: 'objective',
      mistake: { prompt: q.kind === 'mcq' ? q.mcq.prompt : `Type the term: ${redactTerm(t.definition, t)}`, yourAnswer: text || '(blank)', correctAnswer: q.kind === 'mcq' ? q.mcq.options[q.mcq.answerIndex].text : t.term, explanation: t.definition },
    });
  };

  const next = () => {
    if (!qs) return;
    if (i + 1 < qs.length) { setI(i + 1); setAnswered(false); return; }
    const ids = [...new Set(qs.map((q) => q.termId))];
    const o = outcomeRef.current;
    const ok = ids.filter((id) => o[id]?.typed && o[id]?.mcq);
    markCheckPassed(ok);
    setPassed(ok);
  };

  if (qs && passed) {
    const ids = [...new Set(qs.map((q) => q.termId))];
    const spots = ids.filter((id) => spotIds.current.has(id));
    const spotKept = spots.filter((id) => passed.includes(id));
    const spotSlipped = spots.filter((id) => !passed.includes(id));
    const failed = ids.filter((id) => !passed.includes(id));
    return (
      <div className="stack">
        <h1>Mastery check results</h1>
        <div className="card">
          <p className="stat">{passed.length}/{ids.length}</p>
          <p className="muted">terms proven mastered (both questions right on the first try)</p>
        </div>
        {spots.length > 0 && (
          <div className="card"><h2 style={{ marginTop: 0 }}>🔁 Spot checks of mastered terms</h2>
            {spotKept.length > 0 && <p style={{ margin: 0 }}>Still solid: <span className="chips">{spotKept.map((id) => <span key={id} className="chip good">{TERM_BY_ID[id].term}</span>)}</span></p>}
            {spotSlipped.length > 0 && <p style={{ marginBottom: 0 }}>Slipped, back to in progress: <span className="chips">{spotSlipped.map((id) => <span key={id} className="chip bad">{TERM_BY_ID[id].term}</span>)}</span></p>}
          </div>
        )}
        {passed.length > 0 && (
          <div className="card"><h2 style={{ marginTop: 0 }}>Now mastered</h2>
            <div className="chips">{passed.map((id) => <span key={id} className="chip good">{TERM_BY_ID[id].term}</span>)}</div>
            <p className="muted" style={{ marginBottom: 0 }}>If you miss one of these later, it goes back to “in progress”.</p>
          </div>
        )}
        {failed.length > 0 && (
          <div className="card"><h2 style={{ marginTop: 0 }}>Still in progress</h2>
            <ul>{failed.map((id) => <li key={id}><strong>{TERM_BY_ID[id].term}</strong>: {outcome[id]?.typed ? '' : 'typed answer missed'}{!outcome[id]?.typed && !outcome[id]?.mcq ? ', ' : ''}{outcome[id]?.mcq ? '' : 'multiple choice missed'}<div className="muted">{TERM_BY_ID[id].definition}</div></li>)}</ul>
            <p className="muted" style={{ marginBottom: 0 }}>Missed answers were added to your <Link to="/mistakes">Mistake Notebook</Link>. Review them, then check again.</p>
          </div>
        )}
        <div className="row">
          <button type="button" className="primary" onClick={() => { setQs(null); setPassed(null); setPicked(null); }}>Back to Mastery Check</button>
          <Link className="btn" to="/">Dashboard</Link>
        </div>
      </div>
    );
  }

  if (qs) {
    const q = qs[i];
    return (
      <div>
        <div className="spread">
          <h1>Mastery check</h1>
          <span className="muted">Question {i + 1} of {qs.length}</span>
        </div>
        <div className="card">
          {spotIds.current.has(q.termId) && <p className="chip good" style={{ marginTop: 0 }}>🔁 Spot check: you mastered this one. Still know it?</p>}
          {q.kind === 'typed'
            ? <TypedQuestion key={`t-${q.termId}`} termId={q.termId} onAnswered={(c, text) => answer(q, c, text)} onOverride={() => {
                overrideAttempt(lastAttempt.current);
                outcomeRef.current = { ...outcomeRef.current, [q.termId]: { ...outcomeRef.current[q.termId], typed: true } };
                setOutcome(outcomeRef.current);
              }} />
            : <McqQuestion key={q.mcq.id} q={q.mcq} showConfidence={false} onAnswered={(choice) => answer(q, choice === q.mcq.answerIndex, q.mcq.options[choice].text, choice !== q.mcq.answerIndex ? q.mcq.options[choice].termId : undefined)} />}
          {answered && <div className="row" style={{ marginTop: '0.75rem' }}><button type="button" className="primary" onClick={next}>{i + 1 < qs.length ? 'Next question' : 'See results'}</button></div>}
        </div>
      </div>
    );
  }

  const count = inProgress.filter((t) => selected.has(t.id)).length;
  return (
    <div>
      <h1>Mastery Check</h1>
      <p className="muted">Prove you know your in-progress terms. Each term gets two questions: type the term from its definition, then pick its definition from four choices. A term is marked <strong>mastered</strong> only if you get <strong>both</strong> right on the first try. Missing one later sends it back to in progress.</p>
      {inProgress.length === 0 ? (
        <div className="card"><p style={{ margin: 0 }}>No terms are in progress yet ({getState().attempts.length ? 'everything you have answered is already mastered' : 'answer some questions first'}). Try <Link to="/flashcards">Flashcards</Link> or the <Link to="/quiz">quiz</Link>.</p></div>
      ) : (
        <div className="card stack">
          <div className="spread">
            <h2 style={{ margin: 0 }}>{inProgress.length} terms in progress</h2>
            <div className="row">
              <button type="button" className="link" onClick={() => setPicked(new Set(inProgress.map((t) => t.id)))}>Select all</button>
              <button type="button" className="link" onClick={() => setPicked(new Set())}>Select none</button>
            </div>
          </div>
          <div className="grid grid-3">
            {inProgress.map((t) => {
              const h = heatStatus(s, t.id);
              return (
                <label key={t.id} className="row">
                  <input type="checkbox" checked={selected.has(t.id)} onChange={() => toggle(t.id)} />
                  {t.term} <span className={`chip ${h === 'missed' ? 'bad' : 'warn'}`}>{h === 'missed' ? 'last answer wrong' : 'learning'}</span>
                </label>
              );
            })}
          </div>
          {mastered.length > 0 && <label className="row"><input type="checkbox" checked={spotOn} onChange={(e) => setSpotOn(e.target.checked)} /> Also spot-check a few random <strong>mastered</strong> terms (a miss sends them back to in progress)</label>}
          <div><button type="button" className="primary" onClick={() => start()} disabled={count === 0}>Quiz me on {count} term{count === 1 ? '' : 's'} ({count * 2} questions{spotOn && mastered.length ? ' + spot checks' : ''})</button></div>
        </div>
      )}
      {mastered.length > 0 && (
        <div className="card stack" style={{ marginTop: '1rem' }}>
          <h2 style={{ margin: 0 }}>🔁 Double-check mastered terms</h2>
          <p className="muted" style={{ margin: 0 }}>You have {mastered.length} mastered term{mastered.length === 1 ? '' : 's'}. Quiz yourself on a random handful to make sure they stuck.</p>
          <div><button type="button" onClick={() => start([], Math.min(8, mastered.length))}>Spot-check {Math.min(8, mastered.length)} random mastered terms</button></div>
        </div>
      )}
      <ManualMastery />
    </div>
  );
}
