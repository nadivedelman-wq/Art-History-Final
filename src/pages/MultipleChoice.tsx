import { useEffect, useRef, useState } from 'react';
import { ARTWORK_BY_ID } from '../content/artworks';
import { termName } from '../content/terms';
import { ArtImage } from '../components/ArtImage';
import { ConfidencePicker } from '../components/ConfidencePicker';
import { FilterBar } from '../components/FilterBar';
import { hasImage } from '../lib/images';
import { presentMcq } from '../lib/mcqGen';
import { buildMcqSession, DEFAULT_FILTERS } from '../lib/scheduler';
import { getState, recordAttempt, startSession, updateSettings, useStore } from '../lib/store';
import type { Confidence, Mcq, McqKind } from '../types';
import { SessionSize } from './Flashcards';

const KINDS: [McqKind, string][] = [
  ['definition', 'Definition → term'], ['reverse-definition', 'Term → definition'], ['example-to-term', 'Artwork → term'],
  ['culture-id', 'Culture identification'], ['image', 'Image identification'], ['application', 'Application / scenario'],
];
const LETTERS = ['A', 'B', 'C', 'D'];

export function McqQuestion({ q, onAnswered, showConfidence, examMode }: { q: Mcq; onAnswered: (choice: number, conf?: Confidence) => void; showConfidence: boolean; examMode?: boolean }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [conf, setConf] = useState<Confidence | undefined>();
  const [done, setDone] = useState(false);
  const submit = () => { if (choice === null || done) return; setDone(true); onAnswered(choice, conf); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || done) return;
      const k = e.key.toUpperCase();
      const idx = ['1', '2', '3', '4'].indexOf(k) >= 0 ? Number(k) - 1 : LETTERS.indexOf(k);
      if (idx >= 0 && idx < q.options.length) setChoice(idx);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, done]);
  const reveal = done && !examMode;
  return (
    <div>
      <p style={{ fontSize: '1.1rem' }} id={`q-${q.id}`}>{q.prompt}</p>
      {q.imageArtworkId && <div style={{ maxWidth: 560 }}><ArtImage id={q.imageArtworkId} alt="Artwork to identify (details hidden until you answer)" hideMeta={!reveal} /></div>}
      <ul className="options" role="radiogroup" aria-labelledby={`q-${q.id}`}>
        {q.options.map((o, i) => {
          const cls = reveal ? (i === q.answerIndex ? ' correct' : i === choice ? ' incorrect' : '') : '';
          return (
            <li key={i}>
              <button type="button" role="radio" aria-checked={choice === i} className={`option${cls}`} disabled={done} onClick={() => setChoice(i)}>
                <span className="key" aria-hidden="true">{LETTERS[i]}</span>
                <span>{o.text}</span>
                {reveal && i === q.answerIndex && <span className="sr-only"> (correct answer)</span>}
                {reveal && i === choice && i !== q.answerIndex && <span className="sr-only"> (your answer, incorrect)</span>}
              </button>
              {reveal && (i === q.answerIndex || i === choice) && <div className="option-expl">{o.explanation}</div>}
            </li>
          );
        })}
      </ul>
      {!done && (
        <div className="stack">
          {showConfidence && <ConfidencePicker value={conf} onChange={setConf} />}
          <button type="button" className="primary" onClick={submit} disabled={choice === null}>Check answer</button>
        </div>
      )}
      {reveal && (
        <details>
          <summary>Why the other options are wrong</summary>
          <ul>{q.options.map((o, i) => (i !== q.answerIndex && i !== choice ? <li key={i}><strong>{o.text}</strong>: {o.explanation}</li> : null))}</ul>
        </details>
      )}
    </div>
  );
}

export default function MultipleChoice() {
  const settings = useStore((s) => s.settings);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [kinds, setKinds] = useState<McqKind[]>(KINDS.map((k) => k[0]));
  const [qs, setQs] = useState<Mcq[] | null>(null);
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState<{ q: Mcq; choice: number }[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const session = useRef('');
  const nextRef = useRef<HTMLButtonElement>(null);

  const start = () => {
    const built = buildMcqSession(getState(), { size: settings.sessionSize, filters, hasImage, kinds }).map((m) => presentMcq(m));
    session.current = startSession('mcq');
    setQs(built); setI(0); setAnswered([]); setCurrent(null);
  };

  const onAnswered = (q: Mcq) => (choice: number, conf?: Confidence) => {
    const correct = choice === q.answerIndex;
    const chosen = q.options[choice];
    recordAttempt({
      itemId: q.id, kind: 'mcq', format: 'mcq', termIds: q.termIds, units: q.units, correct, confidence: conf,
      answer: chosen.text, chosenTermId: correct ? undefined : chosen.termId, sessionId: session.current, scoreSource: 'objective',
      mistake: { prompt: q.prompt, yourAnswer: chosen.text, correctAnswer: q.options[q.answerIndex].text, explanation: `${q.options[q.answerIndex].explanation} | Your choice: ${chosen.explanation}` },
    });
    setAnswered((a) => [...a, { q, choice }]);
    setCurrent(choice);
    setTimeout(() => nextRef.current?.focus(), 0);
  };

  if (!qs) {
    return (
      <div>
        <h1>Multiple Choice</h1>
        <p className="muted">Adaptive: questions favor overdue, missed and low-confidence terms, and avoid repeating recent items. Options are shuffled every time.</p>
        <FilterBar value={filters} onChange={setFilters} />
        <div className="card stack">
          <fieldset>
            <legend>Question types</legend>
            <div className="chips">
              {KINDS.map(([k, label]) => (
                <button key={k} type="button" className="toggle-chip" aria-pressed={kinds.includes(k)} onClick={() => setKinds((ks) => ks.includes(k) ? ks.filter((x) => x !== k) : [...ks, k])}>{label}</button>
              ))}
            </div>
          </fieldset>
          <div className="row">
            <SessionSize value={settings.sessionSize} />
            <label className="row"><input type="checkbox" checked={settings.showConfidence} onChange={(e) => updateSettings({ showConfidence: e.target.checked })} /> Ask for confidence</label>
          </div>
          <button type="button" className="primary" onClick={start} disabled={!kinds.length}>Start quiz</button>
          <p className="muted" style={{ fontSize: '0.85rem' }}>Keyboard: <kbd>1</kbd>–<kbd>4</kbd> or <kbd>A</kbd>–<kbd>D</kbd> to choose, then Check.</p>
        </div>
      </div>
    );
  }

  if (qs.length === 0) {
    return <div><h1>Multiple Choice</h1><div className="feedback warn"><strong>No questions match</strong>Loosen the filters (e.g., turn off “missed only”) and try again.</div><button type="button" onClick={() => setQs(null)}>Back</button></div>;
  }

  const q = qs[i];
  if (!q) {
    const score = answered.filter((a) => a.choice === a.q.answerIndex).length;
    return (
      <div>
        <h1>Quiz results</h1>
        <div className="card">
          <p className="stat">{score}/{answered.length}</p>
          <h2>Review</h2>
          <ol>
            {answered.map(({ q: aq, choice }) => (
              <li key={aq.id}>
                <span className={`chip ${choice === aq.answerIndex ? 'good' : 'bad'}`}>{choice === aq.answerIndex ? '✓' : '✗'}</span>{' '}
                {aq.prompt.length > 120 ? aq.prompt.slice(0, 120) + '…' : aq.prompt}
                {choice !== aq.answerIndex && <div className="muted">Answer: {aq.options[aq.answerIndex].text}{aq.options[choice].termId ? ` (you chose ${termName(aq.options[choice].termId!)})` : ''}</div>}
                {aq.imageArtworkId && <div className="muted">Artwork: {ARTWORK_BY_ID[aq.imageArtworkId]?.title}</div>}
              </li>
            ))}
          </ol>
          <div className="row"><button type="button" className="primary" onClick={start}>New quiz</button><button type="button" onClick={() => setQs(null)}>Change settings</button></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="spread"><h1>Multiple Choice</h1><span className="muted">Question {i + 1} of {qs.length}</span></div>
      <div className="card">
        <McqQuestion key={q.id + i} q={q} onAnswered={onAnswered(q)} showConfidence={settings.showConfidence} />
        {current !== null && (
          <div aria-live="polite">
            <div className={`feedback ${current === q.answerIndex ? 'good' : 'bad'}`}><strong>{current === q.answerIndex ? 'Correct' : 'Incorrect'}</strong>{current !== q.answerIndex && <>Correct answer: {q.options[q.answerIndex].text}</>}</div>
            <button type="button" ref={nextRef} className="primary" onClick={() => { setI(i + 1); setCurrent(null); }}>{i + 1 < qs.length ? 'Next question' : 'See results'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
