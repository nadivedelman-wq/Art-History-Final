import { useEffect, useRef, useState } from 'react';
import { ARTWORK_BY_ID } from '../content/artworks';
import { TERM_BY_ID, termName } from '../content/terms';
import { FilterBar } from '../components/FilterBar';
import { TermPicture, termPicture } from '../components/TermPicture';
import { OverrideButton } from '../components/OverrideButton';
import { DEFAULT_FILTERS, reviewQueue } from '../lib/scheduler';
import { getState, overrideAttempt, recordAttempt, startSession, updateSettings, useStore } from '../lib/store';
import { matchTermAnswer, redactTerm, shuffle } from '../lib/text';
import type { Settings, Term } from '../types';

type Direction = 'term-def' | 'def-term';
type Mode = 'flip' | 'typed';
interface Result { termId: string; outcome: 'known' | 'unsure' | 'missed' }

function front(t: Term, dir: Direction) {
  return dir === 'term-def' ? t.term : redactTerm(t.definition, t);
}

export function feedbackForMatch(input: string, t: Term) {
  const r = matchTermAnswer(input, t.id);
  switch (r.status) {
    case 'exact': return { correct: true, msg: `Correct: ${t.term}.` };
    case 'spelling': return { correct: true, msg: `Accepted with a spelling slip. The correct spelling is “${t.term}”.` };
    case 'other-term': return { correct: false, msg: `“${input}” is a different term (${termName(r.otherTermId)}). The answer is ${t.term}.`, other: r.otherTermId };
    case 'ambiguous': return { correct: false, msg: `Too close to another term (${termName(r.otherTermId)}) to accept. The answer is ${t.term}.`, other: r.otherTermId };
    case 'empty': return { correct: false, msg: `No answer. The answer is ${t.term}.` };
    default: return { correct: false, msg: `Not quite. The answer is ${t.term}.` };
  }
}

export default function Flashcards() {
  const settings = useStore((s) => s.settings);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [dir, setDir] = useState<Direction>('def-term');
  const [mode, setMode] = useState<Mode>('flip');
  const [deck, setDeck] = useState<string[] | null>(null);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState('');
  const [check, setCheck] = useState<ReturnType<typeof feedbackForMatch> | null>(null);
  const [attemptId, setAttemptId] = useState('');
  const [overridden, setOverridden] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const session = useRef('');
  const inputRef = useRef<HTMLInputElement>(null);

  const start = () => {
    const s = getState();
    const queue = reviewQueue(s, filters).map((p) => p.termId);
    // adaptive: take the highest-priority slice, then shuffle within it
    const ids = shuffle(queue.slice(0, settings.sessionSize));
    session.current = startSession('flashcards');
    setDeck(ids); setI(0); setFlipped(false); setTyped(''); setCheck(null); setResults([]);
  };

  const t = deck ? TERM_BY_ID[deck[i]] : undefined;

  const rate = (outcome: Result['outcome']) => {
    if (!t || !deck) return;
    const correct = outcome !== 'missed';
    recordAttempt({
      itemId: `fc-${t.id}`, kind: 'flashcard', format: 'flashcard', termIds: [t.id], units: t.units,
      correct, answer: outcome, sessionId: session.current,
      confidence: outcome === 'known' ? 'high' : outcome === 'unsure' ? 'low' : undefined, scoreSource: 'self',
      mistake: { prompt: front(t, dir), yourAnswer: '(self-rated: missed)', correctAnswer: dir === 'term-def' ? t.definition : t.term, explanation: t.visualCue },
    });
    setResults((r) => [...r, { termId: t.id, outcome }]);
    setI((n) => n + 1); setFlipped(false); setTyped(''); setCheck(null);
  };

  const submitTyped = () => {
    if (!t || check) return;
    const fb = feedbackForMatch(typed, t);
    setCheck(fb);
    setOverridden(false);
    setAttemptId(recordAttempt({
      itemId: `recall-${t.id}`, kind: 'recall', format: 'flashcard', termIds: [t.id], units: t.units,
      correct: fb.correct, answer: typed, sessionId: session.current, chosenTermId: fb.other, scoreSource: 'objective',
      mistake: { prompt: redactTerm(t.definition, t), yourAnswer: typed || '(blank)', correctAnswer: t.term, explanation: fb.msg },
    }));
    setResults((r) => [...r, { termId: t.id, outcome: fb.correct ? 'known' : 'missed' }]);
  };
  const nextTyped = () => { setI((n) => n + 1); setTyped(''); setCheck(null); };

  useEffect(() => {
    if (!deck || !t || mode !== 'flip') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === ' ' && (e.target as HTMLElement)?.tagName !== 'BUTTON') { e.preventDefault(); setFlipped((f) => !f); }
      if (flipped && e.key === '1') rate('missed');
      if (flipped && e.key === '2') rate('unsure');
      if (flipped && e.key === '3') rate('known');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  useEffect(() => { if (mode === 'typed' && !check) inputRef.current?.focus(); }, [i, mode, check]);

  if (!deck) {
    return (
      <div>
        <h1>Flashcards</h1>
        <p className="muted">Cards come from your adaptive review queue: overdue and missed terms first, then low-confidence ones, then new terms.</p>
        <FilterBar value={filters} onChange={setFilters} />
        <div className="card stack">
          <fieldset>
            <legend>Direction</legend>
            <label className="row"><input type="radio" name="dir" checked={dir === 'def-term'} onChange={() => setDir('def-term')} /> Definition → term</label>
            <label className="row"><input type="radio" name="dir" checked={dir === 'term-def'} onChange={() => setDir('term-def')} /> Term → definition</label>
          </fieldset>
          <fieldset>
            <legend>Mode</legend>
            <label className="row"><input type="radio" name="mode" checked={mode === 'flip'} onChange={() => setMode('flip')} /> Flip and self-rate</label>
            <label className="row"><input type="radio" name="mode" checked={mode === 'typed'} onChange={() => { setMode('typed'); setDir('def-term'); }} /> Typed recall (definition → term, spelling-tolerant)</label>
          </fieldset>
          <SessionSize value={settings.sessionSize} />
          <button type="button" className="primary" onClick={start}>Start {settings.sessionSize} cards</button>
        </div>
      </div>
    );
  }

  if (!t) {
    const known = results.filter((r) => r.outcome === 'known').length;
    const missed = results.filter((r) => r.outcome === 'missed');
    return (
      <div>
        <h1>Session complete</h1>
        <div className="card">
          <p><strong>{known}</strong> known · <strong>{results.filter((r) => r.outcome === 'unsure').length}</strong> unsure · <strong>{missed.length}</strong> missed</p>
          {missed.length > 0 && <p>Missed terms will come back in about 10 minutes: {missed.map((m) => termName(m.termId)).join(', ')}.</p>}
          <div className="row"><button type="button" className="primary" onClick={start}>Another round</button><button type="button" onClick={() => setDeck(null)}>Change settings</button></div>
        </div>
      </div>
    );
  }

  const example = t.exampleArtworkIds[0] ? ARTWORK_BY_ID[t.exampleArtworkIds[0]]?.title : t.exampleNote;
  return (
    <div>
      <div className="spread">
        <h1>Flashcards</h1>
        <span className="muted">Card {i + 1} of {deck.length}</span>
      </div>
      {mode === 'flip' ? (
        <>
          <button type="button" className={`flashcard${flipped ? ' flipped' : ''}${termPicture(t) ? ' has-pic' : ''}`} onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Card back. Press to flip to front.' : 'Card front. Press to reveal the answer.'}>
            <div className="flashcard-inner">
              <div className="flashcard-face" aria-hidden={flipped}>
                <div className={dir === 'term-def' ? 'big' : ''}>{front(t, dir)}</div>
                <small className="muted" style={{ marginTop: '1rem' }}>Click, or press Space, to flip</small>
              </div>
              <div className="flashcard-face back" aria-hidden={!flipped}>
                {dir === 'def-term' ? <div className="big">{t.term}</div> : <div>{t.definition}</div>}
                <p className="muted" style={{ marginTop: '0.75rem' }}>Look for: {t.visualCue}</p>
                {example && <p className="muted">Example: {example}</p>}
                {flipped && <TermPicture t={t} />}
              </div>
            </div>
          </button>
          <div className="row" style={{ marginTop: '1rem', justifyContent: 'center' }} aria-live="polite">
            {flipped ? (
              <>
                <button type="button" className="danger" onClick={() => rate('missed')}><kbd>1</kbd> Missed</button>
                <button type="button" onClick={() => rate('unsure')}><kbd>2</kbd> Unsure</button>
                <button type="button" className="primary" onClick={() => rate('known')}><kbd>3</kbd> Knew it</button>
              </>
            ) : <span className="muted">Flip the card, then rate yourself honestly.</span>}
          </div>
        </>
      ) : (
        <div className="card">
          <p className="muted">Type the term this describes:</p>
          <p style={{ fontSize: '1.15rem' }}>{redactTerm(t.definition, t)}</p>
          <form onSubmit={(e) => { e.preventDefault(); if (check) nextTyped(); else submitTyped(); }} className="row">
            <label htmlFor="recall" className="sr-only">Your answer</label>
            <input id="recall" ref={inputRef} type="text" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} readOnly={Boolean(check)} />
            <button type="submit" className="primary">{check ? 'Next (Enter)' : 'Check'}</button>
          </form>
          {check && (
            <div className={`feedback ${check.correct ? 'good' : 'bad'}`} role="status">
              <strong>{check.correct ? 'Correct' : 'Incorrect'}</strong>
              {check.msg} <div className="muted">Look for: {t.visualCue}</div>
              {(!check.correct || overridden) && <OverrideButton done={overridden} onOverride={() => {
                overrideAttempt(attemptId); setOverridden(true); setCheck({ ...check, correct: true, msg: `The expected answer is ${t.term}.` });
                setResults((r) => r.map((x, k) => (k === r.length - 1 ? { ...x, outcome: 'known' } : x)));
              }} />}
              <TermPicture t={t} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function SessionSize({ value }: { value: Settings['sessionSize'] }) {
  return (
    <label>
      Session size{' '}
      <select value={value} onChange={(e) => updateSettings({ sessionSize: Number(e.target.value) as Settings['sessionSize'] })}>
        {[5, 10, 15, 25].map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
    </label>
  );
}
