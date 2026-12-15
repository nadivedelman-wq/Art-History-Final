import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TERMS, TERM_BY_ID, termName } from '../content/terms';
import { UNITS, UNIT_BY_ID } from '../content/units';
import { EXAM_TOPICS, topicTermIds, type ExamTopicId } from '../content/examTopics';
import { TermPicture } from '../components/TermPicture';
import { Markdown } from '../components/Markdown';
import { CheckCountdown } from '../components/CheckCountdown';
import { loadPendingCheck, savePendingCheck, scheduleCheck, type PendingCheck } from '../lib/pendingCheck';
import cramPlan from '../content/guides/cram-plan.md?raw';
import { heatStatus } from '../lib/stats';
import { recordAttempt, startSession, useStore } from '../lib/store';
import { redactTerm, shuffle } from '../lib/text';
import type { UnitId } from '../types';

/**
 * Cram Mode: fast memorizing in small batches.
 * - 7 terms at a time (small chunks are easier to hold in memory).
 * - A missed card comes back 2 cards later; a card leaves the batch only after
 *   you get it right twice in a row.
 * - Only your FIRST answer on each term counts toward your progress, so drilling
 *   doesn't inflate your stats.
 */
const BATCH = 7;
type Dir = 'def-term' | 'term-def';

export default function Cram() {
  const s = useStore((x) => x);
  const [unit, setUnit] = useState<UnitId | ''>('');
  const [params] = useSearchParams();
  const [topic, setTopic] = useState<ExamTopicId | ''>(() => { const f = params.get('focus'); return f && f in EXAM_TOPICS ? (f as ExamTopicId) : ''; });
  const [which, setWhich] = useState<'not-mastered' | 'all'>('not-mastered');
  // the final's multiple choice and short answer come only from 2nd-half units
  const [secondHalf, setSecondHalf] = useState(true);
  const [dir, setDir] = useState<Dir>('def-term');
  const [spotOn, setSpotOn] = useState(true);
  const spotIds = useRef<Set<string>>(new Set());
  const spotN = useRef(0);
  const spotAll = useRef<Set<string>>(new Set());
  const [batches, setBatches] = useState<string[][] | null>(null);
  const [b, setB] = useState(0);
  const [queue, setQueue] = useState<string[]>([]);
  const [streak, setStreak] = useState<Record<string, number>>({});
  const [shown, setShown] = useState(false);
  const [learned, setLearned] = useState(0);
  const [spotKept, setSpotKept] = useState(0);
  const [spotSlipped, setSpotSlipped] = useState<string[]>([]);
  const firstDone = useRef<Set<string>>(new Set());
  const [learnedIds, setLearnedIds] = useState<string[]>([]);
  const [scheduled, setScheduled] = useState<Set<string>>(new Set());
  const [pending, setPendingState] = useState<PendingCheck | null>(() => loadPendingCheck());
  const setPending = (p: PendingCheck | null) => { savePendingCheck(p); setPendingState(p); };
  const unscheduled = learnedIds.filter((x) => !scheduled.has(x));
  const schedule = () => {
    setPending(scheduleCheck(pending, unscheduled));
    setScheduled((x) => new Set([...x, ...unscheduled]));
  };
  const banner = pending && <CheckCountdown pending={pending} onCancel={() => setPending(null)} onStart={() => setPending(null)} />;
  const scheduleButton = unscheduled.length > 0 && (
    <button type="button" onClick={schedule}>⏱ Mastery check on {pending ? `${unscheduled.length} more` : `these ${unscheduled.length}`} term{unscheduled.length === 1 ? '' : 's'} in 3:00</button>
  );
  const session = useRef('');

  // a focus topic overrides the unit and 2nd-half filters
  const inScope = useMemo(() => {
    if (topic) { const ids: string[] = topicTermIds(topic); return (t: (typeof TERMS)[number]) => ids.includes(t.id); }
    return (t: (typeof TERMS)[number]) => (!unit || t.units.includes(unit)) && (!secondHalf || t.units.some((u) => UNIT_BY_ID[u].scope === 'new'));
  }, [topic, unit, secondHalf]);
  const pool = useMemo(() => TERMS.filter((t) => inScope(t) && (which === 'all' || heatStatus(s, t.id) !== 'mastered')), [s, inScope, which]);

  const masteredPool = useMemo(() => TERMS.filter((t) => inScope(t) && heatStatus(s, t.id) === 'mastered'), [s, inScope]);
  const spotting = spotOn && which === 'not-mastered' && masteredPool.length > 0;

  const start = () => {
    // keep the glossary order so related terms land in the same batch
    const ids = pool.map((t) => t.id);
    const out: string[][] = [];
    for (let k = 0; k < ids.length; k += BATCH) out.push(ids.slice(k, k + BATCH));
    // spot checks: slip one random mastered term into each batch, at a random spot
    const spots = spotting ? shuffle(masteredPool.map((t) => t.id)) : [];
    if (spotting && !out.length) out.push([]);
    spotIds.current = new Set();
    out.forEach((batch, k) => {
      const sp = spots[k];
      if (!sp) return;
      spotIds.current.add(sp);
      batch.splice(Math.floor(Math.random() * (batch.length + 1)), 0, sp);
    });
    spotN.current = spotIds.current.size;
    spotAll.current = new Set(spotIds.current);
    session.current = startSession('cram');
    firstDone.current = new Set();
    setBatches(out); setB(0); setQueue(out[0] ?? []); setStreak({}); setShown(false); setLearned(0); setLearnedIds([]); setScheduled(new Set()); setSpotKept(0); setSpotSlipped([]);
  };

  const id = queue[0];
  const t = id ? TERM_BY_ID[id] : undefined;

  const answer = (got: boolean) => {
    if (!t || !shown) return;
    if (!firstDone.current.has(t.id)) {
      firstDone.current.add(t.id);
      recordAttempt({
        itemId: `fc-${t.id}`, kind: 'flashcard', format: 'flashcard', termIds: [t.id], units: t.units,
        correct: got, answer: got ? 'cram: got it' : 'cram: not yet', sessionId: session.current, scoreSource: 'self',
        mistake: { prompt: redactTerm(t.definition, t), yourAnswer: '(cram: not yet)', correctAnswer: t.term, explanation: t.visualCue },
      });
    }
    const rest = queue.slice(1);
    if (spotIds.current.has(t.id)) {
      // a spot check of a mastered term: right = still solid, leave; wrong = drill it like any other term
      spotIds.current.delete(t.id);
      if (got) { setSpotKept((k) => k + 1); setQueue(rest); setShown(false); return; }
      setSpotSlipped((x) => [...x, t.id]);
    }
    const n = got ? (streak[t.id] ?? 0) + 1 : 0;
    setStreak((x) => ({ ...x, [t.id]: n }));
    if (got && n >= 2) { setQueue(rest); setLearned((l) => l + 1); setLearnedIds((x) => (x.includes(t.id) ? x : [...x, t.id])); }
    else { const at = Math.min(got ? 4 : 2, rest.length); setQueue([...rest.slice(0, at), t.id, ...rest.slice(at)]); }
    setShown(false);
  };

  useEffect(() => {
    if (!batches || !t) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === ' ' && !shown) { e.preventDefault(); setShown(true); }
      else if (shown && e.key === '1') answer(false);
      else if (shown && e.key === '2') answer(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!batches) {
    return (
      <div>
        <h1>Cram Mode</h1>
        {banner}
        <p>The fastest way through the terms: <strong>{BATCH} terms at a time</strong>. Say the answer in your head (or out loud), flip, and be honest. A missed term comes right back two cards later, and a term leaves the batch only when you get it right <strong>twice in a row</strong>. Each card shows the picture and the “look for” clue, which make terms stick faster than definitions alone.</p>
        <div className="card stack">
          <label>Focus{' '}
            <select value={topic} onChange={(e) => setTopic(e.target.value as ExamTopicId | '')}>
              <option value="">By unit (below)</option>
              {(Object.keys(EXAM_TOPICS) as ExamTopicId[]).map((k) => <option key={k} value={k}>{EXAM_TOPICS[k].name}</option>)}
            </select>
          </label>
          {!topic && <>
          <label>Unit{' '}
            <select value={unit} onChange={(e) => setUnit(e.target.value as UnitId | '')}>
              <option value="">All units</option>
              {UNITS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </label>
          <label className="row"><input type="checkbox" checked={secondHalf} onChange={(e) => setSecondHalf(e.target.checked)} /> <strong>2nd half only</strong> (the final's multiple choice and short answer come only from these)</label>
          </>}
          <fieldset>
            <legend>Which terms</legend>
            <label className="row"><input type="radio" name="cram-which" checked={which === 'not-mastered'} onChange={() => setWhich('not-mastered')} /> Everything not mastered yet</label>
            <label className="row"><input type="radio" name="cram-which" checked={which === 'all'} onChange={() => setWhich('all')} /> All terms</label>
          </fieldset>
          {which === 'not-mastered' && masteredPool.length > 0 && <label className="row"><input type="checkbox" checked={spotOn} onChange={(e) => setSpotOn(e.target.checked)} /> 🔁 Slip a random <strong>mastered</strong> term into each batch as a spot check ({masteredPool.length} mastered here)</label>}
          <fieldset>
            <legend>Card front</legend>
            <label className="row"><input type="radio" name="cram-dir" checked={dir === 'def-term'} onChange={() => setDir('def-term')} /> Definition → name the term</label>
            <label className="row"><input type="radio" name="cram-dir" checked={dir === 'term-def'} onChange={() => setDir('term-def')} /> Term → explain what it means</label>
          </fieldset>
          <div><button type="button" className="primary" onClick={start} disabled={!pool.length && !spotting}>{pool.length ? `Start cramming ${pool.length} terms (${Math.ceil(pool.length / BATCH)} batches of ${BATCH})` : 'Spot-check a mastered term'}</button></div>
          {!pool.length && <p className="muted" style={{ margin: 0 }}>Nothing left here: every term in this choice is mastered.</p>}
        </div>
        <section className="card prose" style={{ marginTop: '1rem' }}>
          <Markdown source={cramPlan} />
        </section>
      </div>
    );
  }

  const total = batches.reduce((a, x) => a + x.length, 0) - spotN.current;

  if (!t) {
    const last = b + 1 >= batches.length;
    return (
      <div>
        <h1>{last ? 'All batches done' : `Batch ${b + 1} of ${batches.length} done`}</h1>
        {banner}
        <div className="card stack">
          <p style={{ margin: 0 }}><strong>{learned}</strong> of {total} terms drilled to two-in-a-row.</p>
          <p className="muted" style={{ margin: 0 }}>Just learned: {batches[b].filter((x) => !spotAll.current.has(x) || spotSlipped.includes(x)).map((x) => termName(x)).join(', ')}.</p>
          {(spotKept > 0 || spotSlipped.length > 0) && <p style={{ margin: 0 }}>🔁 Spot checks: {spotKept} mastered term{spotKept === 1 ? '' : 's'} still solid{spotSlipped.length ? `; slipped (back to in progress): ${spotSlipped.map(termName).join(', ')}` : ''}.</p>}
          {last
            ? <p style={{ margin: 0 }}>Now rest, then come back in a few hours and run a <Link to="/mastery-check">Mastery Check</Link> to lock these in. Recalling after a break is what makes memory last.</p>
            : <p className="muted" style={{ margin: 0 }}>Tip: every 2–3 batches, take a 5-minute break, then do a quick <Link to="/mastery-check">Mastery Check</Link> on what you just learned.</p>}
          {unscheduled.length > 0 && <p style={{ margin: 0 }}>Test yourself on what you just learned after a short gap: start a 3-minute timer, and a Mastery Check on these terms unlocks when it ends. You can keep cramming meanwhile.</p>}
          <div className="row">
            {scheduleButton}
            {!last && <button type="button" className="primary" onClick={() => { setB(b + 1); setQueue(batches[b + 1]); setStreak({}); setShown(false); }}>Next batch</button>}
            <button type="button" onClick={() => setBatches(null)}>Stop</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="spread">
        <h1>Cram Mode</h1>
        <span className="muted">Batch {b + 1} of {batches.length} · {queue.length} left in batch · {learned}/{total} learned</span>
      </div>
      {banner}
      <div className="card stack" style={{ textAlign: 'center' }}>
        {spotIds.current.has(t.id) && <p className="chip good" style={{ margin: '0 auto' }}>🔁 Spot check: you mastered this one. Still know it?</p>}
        {dir === 'def-term'
          ? <p style={{ fontSize: '1.15rem', margin: 0 }}>{redactTerm(t.definition, t)}</p>
          : <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', margin: 0 }}>{t.term}</p>}
        {!shown ? (
          <div><button type="button" className="primary" onClick={() => setShown(true)}>Show answer <kbd>Space</kbd></button></div>
        ) : (
          <>
            {dir === 'def-term'
              ? <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', margin: 0 }}>{t.term}</p>
              : <p style={{ fontSize: '1.1rem', margin: 0 }}>{t.definition}</p>}
            <p style={{ margin: 0 }}><strong>Look for:</strong> {t.visualCue}</p>
            {t.commonConfusion && <p className="muted" style={{ margin: 0 }}><strong>Don’t confuse:</strong> {t.commonConfusion}</p>}
            <div className="row" style={{ justifyContent: 'center' }}>
              <button type="button" className="danger" onClick={() => answer(false)}><kbd>1</kbd> Not yet</button>
              <button type="button" className="primary" onClick={() => answer(true)}><kbd>2</kbd> Got it</button>
            </div>
            <TermPicture t={t} />
          </>
        )}
        {(streak[t.id] ?? 0) === 1 && <p className="muted" style={{ margin: 0, fontSize: '0.85rem' }}>One more right in a row and this one is done.</p>}
      </div>
    </div>
  );
}
