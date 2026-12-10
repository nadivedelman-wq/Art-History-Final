import { useEffect, useMemo, useRef, useState } from 'react';
import { TERM_BY_ID } from '../content/terms';
import { UNITS } from '../content/units';
import { WORD_BANKS } from '../content/wordBank';
import { overrideAttempt, recordAttempt, startSession, useStore } from '../lib/store';
import { OverrideButton } from '../components/OverrideButton';
import { shuffle } from '../lib/text';
import { gradeBlank, type BlankResult } from '../lib/wordbank';
import type { WordBankSet } from '../types';

type Fill = { termId?: string; text?: string };

function SetRunner({ set, onExit }: { set: WordBankSet; onExit: () => void }) {
  const [typed, setTyped] = useState(false);
  const [attemptIds, setAttemptIds] = useState<Record<string, string>>({});
  const [overridden, setOverridden] = useState<Record<string, boolean>>({});
  const [fills, setFills] = useState<Record<string, Fill>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, BlankResult> | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const session = useRef('');
  useEffect(() => { session.current = startSession('wordbank'); }, []);
  const bank = useMemo(() => shuffle([...new Set([...set.items.map((i) => i.answerTermId), ...set.distractorTermIds])]), [set]);
  const used = new Set(Object.values(fills).map((f) => f.termId).filter(Boolean));

  const place = (itemId: string, termId: string) => {
    setFills((f) => {
      const next = { ...f };
      for (const k of Object.keys(next)) if (next[k].termId === termId) delete next[k];
      next[itemId] = { termId };
      return next;
    });
    setSelected(null);
  };

  const check = () => {
    const out: Record<string, BlankResult> = {};
    const ids: Record<string, string> = {};
    for (const it of set.items) {
      const r = gradeBlank(it, fills[it.id] ?? {});
      out[it.id] = r;
      const t = TERM_BY_ID[it.answerTermId];
      ids[it.id] = recordAttempt({
        itemId: it.id, kind: 'wordbank', format: 'wordbank', termIds: [it.answerTermId], units: t.units, correct: r.correct,
        answer: fills[it.id]?.text ?? (fills[it.id]?.termId ? TERM_BY_ID[fills[it.id].termId!].term : ''), chosenTermId: r.otherTermId,
        sessionId: session.current, scoreSource: 'objective',
        mistake: { prompt: it.sentence, yourAnswer: fills[it.id]?.text ?? (fills[it.id]?.termId ? TERM_BY_ID[fills[it.id].termId!].term : '(blank)'), correctAnswer: t.term, explanation: `${t.definition} ${r.message}` },
      });
    }
    setResults(out);
    setAttemptIds(ids);
    setOverridden({});
  };

  const score = results ? Object.values(results).filter((r) => r.correct).length : 0;
  return (
    <div>
      <div className="spread">
        <h1>{set.title}</h1>
        <button type="button" onClick={onExit}>← All sets</button>
      </div>
      <div className="row" role="group" aria-label="Answer mode">
        <button type="button" className="toggle-chip" aria-pressed={!typed} onClick={() => { setTyped(false); setFills({}); setResults(null); }}>Use the word bank</button>
        <button type="button" className="toggle-chip" aria-pressed={typed} onClick={() => { setTyped(true); setFills({}); setResults(null); }}>Type answers (harder)</button>
      </div>
      {!typed && (
        <div className="card">
          <p className="muted" style={{ fontSize: '0.88rem' }}>Pick a term, then pick a blank (or drag a term onto a blank). Some terms are distractors and some fit nowhere.</p>
          <div className="bank" role="listbox" aria-label="Word bank">
            {bank.map((id) => (
              <button key={id} type="button" role="option" aria-selected={selected === id} aria-pressed={selected === id} draggable={!results}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', id)} disabled={Boolean(results) || used.has(id)} onClick={() => setSelected(selected === id ? null : id)}>
                {TERM_BY_ID[id].term}
              </button>
            ))}
          </div>
        </div>
      )}
      <ol className="stack">
        {set.items.map((it) => {
          const [before, after] = it.sentence.split('___');
          const r = results?.[it.id];
          const f = fills[it.id];
          return (
            <li key={it.id} className="card">
              <span>{before}</span>
              {typed ? (
                <input type="text" className="blank-input" aria-label={`Blank: ${it.sentence.replace('___', 'blank')}`} value={f?.text ?? ''} readOnly={Boolean(results)}
                  onChange={(e) => setFills((x) => ({ ...x, [it.id]: { text: e.target.value } }))} />
              ) : (
                <button type="button" className={`blank drop-target${dragOver === it.id ? ' over' : ''}`} disabled={Boolean(results)}
                  aria-label={f?.termId ? `Blank filled with ${TERM_BY_ID[f.termId].term}. ${selected ? 'Press to replace with selected term' : 'Press to clear'}` : `Empty blank${selected ? ': press to place the selected term' : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(it.id); }} onDragLeave={() => setDragOver(null)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(null); place(it.id, e.dataTransfer.getData('text/plain')); }}
                  onClick={() => { if (selected) place(it.id, selected); else if (f) setFills((x) => { const n = { ...x }; delete n[it.id]; return n; }); }}>
                  {f?.termId ? TERM_BY_ID[f.termId].term : ' '}
                </button>
              )}
              <span>{after}</span>
              {r && <div className={`feedback ${r.correct ? 'good' : 'bad'}`} role="status"><strong>{r.correct ? 'Correct' : 'Incorrect'}</strong>{r.message}
                {typed && (!r.correct || overridden[it.id]) && <OverrideButton done={Boolean(overridden[it.id])} onOverride={() => {
                  overrideAttempt(attemptIds[it.id]);
                  setOverridden((o) => ({ ...o, [it.id]: true }));
                  setResults((x) => (x ? { ...x, [it.id]: { ...x[it.id], correct: true, message: `The expected answer is ${TERM_BY_ID[it.answerTermId].term}.` } } : x));
                }} />}
              </div>}
            </li>
          );
        })}
      </ol>
      {!results ? (
        <button type="button" className="primary" onClick={check}>Check answers</button>
      ) : (
        <div className="card" aria-live="polite">
          <p className="stat">{score}/{set.items.length}</p>
          <div className="row">
            <button type="button" className="primary" onClick={() => { setFills({}); setResults(null); session.current = startSession('wordbank'); }}>Retry this set</button>
            <button type="button" onClick={onExit}>Choose another set</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WordBank() {
  const attempts = useStore((s) => s.attempts);
  const [active, setActive] = useState<WordBankSet | null>(null);
  if (active) return <SetRunner key={active.id} set={active} onExit={() => setActive(null)} />;
  const best = (set: WordBankSet) => {
    const ids = new Set(set.items.map((i) => i.id));
    const last = new Map<string, boolean>();
    for (const a of attempts) if (ids.has(a.itemId)) last.set(a.itemId, Boolean(a.correct));
    return last.size ? `${[...last.values()].filter(Boolean).length}/${set.items.length} on last try` : 'not attempted';
  };
  return (
    <div>
      <h1>Word Bank</h1>
      <p className="muted">Fill-in-the-blank sets. Spelling slips are accepted when typing, but a different term is never accepted, even if the spelling is close.</p>
      <div className="grid grid-3">
        {WORD_BANKS.map((w) => (
          <div key={w.id} className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>{w.title}</h2>
            <p className="muted" style={{ fontSize: '0.85rem' }}>{w.items.length} blanks · {w.units.map((u) => UNITS.find((x) => x.id === u)?.name).join(', ')}</p>
            <p style={{ fontSize: '0.85rem' }}>{best(w)}</p>
            <button type="button" className="primary" onClick={() => setActive(w)}>Start</button>
          </div>
        ))}
      </div>
    </div>
  );
}
