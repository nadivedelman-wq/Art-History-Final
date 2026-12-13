import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TERMS, TERM_BY_ID } from '../content/terms';
import { presentMcq, reverseQuestion } from '../lib/mcqGen';
import { heatStatus } from '../lib/stats';
import { getState, markCheckPassed, overrideAttempt, recordAttempt, startSession, useStore } from '../lib/store';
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

export default function MasteryCheck() {
  const s = useStore((x) => x);
  const inProgress = useMemo(() => TERMS.filter((t) => { const h = heatStatus(s, t.id); return h === 'learning' || h === 'missed'; }), [s]);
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

  const start = (only?: string[]) => {
    const ids = only ?? inProgress.map((t) => t.id).filter((id) => selected.has(id));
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
    const failed = ids.filter((id) => !passed.includes(id));
    return (
      <div className="stack">
        <h1>Mastery check results</h1>
        <div className="card">
          <p className="stat">{passed.length}/{ids.length}</p>
          <p className="muted">terms proven mastered (both questions right on the first try)</p>
        </div>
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
          <div><button type="button" className="primary" onClick={() => start()} disabled={count === 0}>Quiz me on {count} term{count === 1 ? '' : 's'} ({count * 2} questions)</button></div>
        </div>
      )}
    </div>
  );
}
