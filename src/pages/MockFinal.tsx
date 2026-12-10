import { askConfirm } from '../components/ConfirmDialog';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ESSAYS, ESSAY_RUBRIC, ESSAY_TOTAL } from '../content/essays';
import { SHORT_ANSWERS } from '../content/shortAnswers';
import { UNSEEN_BY_ID } from '../content/unseen';
import { ArtImage } from '../components/ArtImage';
import { TimerDisplay, useTimer } from '../components/Timer';
import { ICON_RUBRIC, ICON_STEPS, gradeShortAnswer, wordCount } from '../lib/grading';
import { hasImage } from '../lib/images';
import { presentMcq } from '../lib/mcqGen';
import { DEFAULT_MOCK, gradeObjective, iconRequired, upgradeMock, weightedEstimate, type MockInProgress } from '../lib/mock';
import { buildMcqSession, DEFAULT_FILTERS } from '../lib/scheduler';
import { addMockFinal, getState, recordAttempt, saveMockInProgress, startSession, useStore } from '../lib/store';
import { shuffle } from '../lib/text';
import type { MockConfig } from '../types';
import { practicePool } from './IconographyLab';
import { McqQuestion } from './MultipleChoice';
import { ProvisionalPanel } from './ShortAnswer';

const SECTIONS = ['mcq', 'short', 'essay', 'icon'] as const;
type Section = (typeof SECTIONS)[number];
const SECTION_LABEL: Record<Section, string> = { mcq: 'Multiple choice', short: 'Short answer', essay: 'Essay', icon: 'Iconography' };

function build(config: MockConfig): MockInProgress {
  const s = getState();
  const mcqs = buildMcqSession(s, { size: config.mcq, filters: DEFAULT_FILTERS, hasImage }).map((m) => presentMcq(m));
  const iconOptions = config.icon ? shuffle(practicePool(s.settings.familiarImages, false)).slice(0, Math.max(config.icon, config.iconChoices ?? 5)).map((w) => w.id) : [];
  return {
    config, startedAt: Date.now(), elapsed: 0, mcqs, mcqAnswers: {},
    shortIds: shuffle(SHORT_ANSWERS).slice(0, config.short).map((p) => p.id), shortAnswers: {},
    essayId: config.essay ? shuffle(ESSAYS)[0].id : undefined, essayText: '',
    iconOptions, iconChosen: [], iconWork: {}, selfScores: {},
  };
}

function Setup({ onStart }: { onStart: (c: MockConfig) => void }) {
  const [c, setC] = useState<MockConfig>(DEFAULT_MOCK);
  const num = (k: 'mcq' | 'short' | 'essay' | 'icon' | 'iconChoices' | 'minutes', max: number) => (
    <label>{k === 'minutes' ? 'Time limit (minutes)' : k === 'icon' ? 'Iconography: analyze' : k === 'iconChoices' ? 'out of' : `${SECTION_LABEL[k as Section]} items`}{' '}
      <input type="number" min={0} max={max} value={c[k] ?? 5} style={{ width: 80 }} onChange={(e) => setC({ ...c, [k]: Math.max(0, Math.min(max, Number(e.target.value) || 0)) })} />
    </label>
  );
  const wsum = Object.values(c.weights).reduce((a, b) => a + b, 0);
  return (
    <div className="stack">
      <div className="card stack">
        <h2 style={{ marginTop: 0 }}>Sections</h2>
        <div className="row">{num('mcq', 60)}{num('short', 8)}{num('essay', 1)}<span className="row">{num('icon', 5)}{num('iconChoices', 8)} <span className="muted">works</span></span>{num('minutes', 240)}</div>
        <p className="muted" style={{ margin: 0 }}>Iconography works like the real final: you see several unfamiliar works and choose which ones to analyze (default: 2 of 5).</p>
        <fieldset>
          <legend>Mode</legend>
          <label className="row"><input type="radio" name="mock-mode" checked={c.mode === 'exam'} onChange={() => setC({ ...c, mode: 'exam' })} /> Exam mode: no feedback until you submit</label>
          <label className="row"><input type="radio" name="mock-mode" checked={c.mode === 'practice'} onChange={() => setC({ ...c, mode: 'practice' })} /> Practice mode: see multiple-choice feedback as you go</label>
        </fieldset>
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Section weights</h2>
        <div className="feedback warn"><strong>Invented weights</strong>These weights are made up for practice. They are not your professor’s grading scheme. Change them to match your syllabus if you know it.</div>
        <div className="row">
          {SECTIONS.map((k) => (
            <label key={k}>{SECTION_LABEL[k]} <input type="number" min={0} max={100} value={c.weights[k]} style={{ width: 70 }} onChange={(e) => setC({ ...c, weights: { ...c.weights, [k]: Math.max(0, Number(e.target.value) || 0) } })} /></label>
          ))}
          <span className="muted">Sum: {wsum} (weights are normalized)</span>
        </div>
      </div>
      <button type="button" className="primary" onClick={() => onStart(c)} disabled={!c.mcq && !c.short && !c.essay && !c.icon}>Start mock final</button>
    </div>
  );
}

function Results({ m, onDone }: { m: MockInProgress; onDone: () => void }) {
  const [scores, setScores] = useState<Record<string, number>>(m.selfScores);
  const [saved, setSaved] = useState(false);
  const obj = gradeObjective(m.mcqs, m.mcqAnswers);
  const shortMax = m.shortIds.reduce((s, id) => s + (SHORT_ANSWERS.find((p) => p.id === id)?.rubric.total ?? 0), 0);
  const shortEarned = m.shortIds.every((id) => scores[id] !== undefined) && m.shortIds.length ? m.shortIds.reduce((s, id) => s + (scores[id] ?? 0), 0) : null;
  const essayEarned = m.essayId && scores[m.essayId] !== undefined ? scores[m.essayId] : null;
  const iconNeed = iconRequired(m);
  // Missing analyses (fewer chosen than required) count as 0, as on the real exam.
  const iconEarned = m.iconChosen.every((id) => scores[id] !== undefined) ? m.iconChosen.reduce((s, id) => s + (scores[id] ?? 0), 0) : null;
  const est = weightedEstimate([
    { key: 'mcq', earned: obj.earned, possible: obj.possible },
    { key: 'short', earned: shortEarned, possible: shortMax },
    { key: 'essay', earned: essayEarned, possible: m.essayId ? ESSAY_TOTAL : 0 },
    { key: 'icon', earned: iconEarned, possible: iconNeed * 20 },
  ], m.config.weights);
  const setScore = (id: string, max: number, v: string) => setScores((s) => ({ ...s, [id]: Math.max(0, Math.min(max, Number(v) || 0)) }));
  const ScoreInput = ({ id, max, label }: { id: string; max: number; label: string }) => (
    <label className="row">Your self-score for {label}: <input type="number" min={0} max={max} step={0.5} style={{ width: 70 }} value={scores[id] ?? ''} disabled={saved} onChange={(e) => setScore(id, max, e.target.value)} /> / {max}</label>
  );
  const save = () => {
    addMockFinal({
      id: `mock-${m.startedAt}`, startedAt: m.startedAt, submittedAt: Date.now(), mode: m.config.mode, config: m.config,
      objective: { earned: obj.earned, possible: obj.possible },
      writing: [
        ...m.shortIds.map((id) => ({ id, label: 'Short answer', earned: scores[id] ?? null, possible: SHORT_ANSWERS.find((p) => p.id === id)?.rubric.total ?? 0, source: 'self' })),
        ...(m.essayId ? [{ id: m.essayId, label: 'Essay', earned: scores[m.essayId] ?? null, possible: ESSAY_TOTAL, source: 'self' }] : []),
        ...m.iconChosen.map((id) => ({ id, label: 'Iconography', earned: scores[id] ?? null, possible: 20, source: 'self' })),
        ...Array.from({ length: Math.max(0, iconNeed - m.iconChosen.length) }, (_, i) => ({ id: `icon-missing-${i}`, label: 'Iconography (not written)', earned: 0, possible: 20, source: 'self' })),
      ],
    });
    setSaved(true);
  };
  return (
    <div className="stack">
      <h1>Mock final results</h1>
      <div className="grid grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Objective (auto-graded)</h2>
          <p className="stat">{obj.earned}/{obj.possible}</p>
          <p className="muted">Multiple choice only{obj.unanswered ? ` · ${obj.unanswered} unanswered (counted wrong)` : ''}.</p>
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Weighted estimate</h2>
          <p className="stat">{est.percent === null ? '—' : `${est.percent}%`}</p>
          <p className="muted" style={{ fontSize: '0.88rem' }}>Uses your invented weights. Includes: {est.included.join(', ') || 'nothing yet'}.{est.excluded.length ? ` Not yet scored: ${est.excluded.join(', ')}.` : ''} Self-scores are your judgment, not an official grade.</p>
        </div>
      </div>
      {m.mcqs.length > 0 && (
        <details className="card">
          <summary>Multiple-choice review</summary>
          <ol>{m.mcqs.map((q) => {
            const a = m.mcqAnswers[q.id];
            return <li key={q.id}><span className={`chip ${a === q.answerIndex ? 'good' : 'bad'}`}>{a === q.answerIndex ? '✓' : '✗'}</span> {q.prompt}<div className="muted">Answer: {q.options[q.answerIndex].text}{a !== undefined && a !== q.answerIndex ? ` · you chose: ${q.options[a].text}` : a === undefined ? ' · unanswered' : ''}</div></li>;
          })}</ol>
        </details>
      )}
      {m.shortIds.map((id) => {
        const p = SHORT_ANSWERS.find((x) => x.id === id)!;
        const ans = m.shortAnswers[id] ?? '';
        return (
          <div key={id} className="card">
            <h3 style={{ marginTop: 0 }}>Short answer: {p.prompt}</h3>
            <p style={{ whiteSpace: 'pre-wrap' }}>{ans || <em>(no answer)</em>}</p>
            <ProvisionalPanel result={gradeShortAnswer(p, ans)} />
            <details><summary>Rubric and model answer</summary><ul>{p.rubric.criteria.map((c) => <li key={c.id}><strong>{c.label} ({c.points})</strong>: {c.description}</li>)}</ul><p>{p.exampleResponse}</p></details>
            <ScoreInput id={id} max={p.rubric.total} label="this answer" />
          </div>
        );
      })}
      {m.essayId && (() => {
        const e = ESSAYS.find((x) => x.id === m.essayId)!;
        return (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Essay: {e.title}</h3>
            <p className="muted">{wordCount(m.essayText)} words</p>
            <details><summary>Your essay</summary><p style={{ whiteSpace: 'pre-wrap' }}>{m.essayText || '(blank)'}</p></details>
            <details><summary>Rubric /{ESSAY_TOTAL} and sample outline</summary>
              <ul>{ESSAY_RUBRIC.map((c) => <li key={c.id}><strong>{c.label} ({c.points})</strong>: {c.description}</li>)}</ul>
              <ul>{e.outlines[0]?.points.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </details>
            <ScoreInput id={e.id} max={ESSAY_TOTAL} label="the essay" />
          </div>
        );
      })()}
      {m.iconChosen.map((id) => UNSEEN_BY_ID[id] && (
        <div key={id} className="card">
          <h3 style={{ marginTop: 0 }}>Iconography: {UNSEEN_BY_ID[id].title}</h3>
          <p>{UNSEEN_BY_ID[id].culture} · {UNSEEN_BY_ID[id].period}</p>
          <details><summary>Your analysis and the sample analysis</summary>
            {ICON_STEPS.map((s) => <p key={s.id}><strong>{s.label}</strong><br />{m.iconWork[id]?.[s.id] || <em>(blank)</em>}</p>)}
            <p><strong>Sample:</strong> {UNSEEN_BY_ID[id].sampleAnalysis}</p>
            <ul>{ICON_RUBRIC.map((c) => <li key={c.id}><strong>{c.label} ({c.points})</strong>: {c.description}</li>)}</ul>
          </details>
          <ScoreInput id={id} max={20} label="the analysis" />
        </div>
      ))}
      {iconNeed > m.iconChosen.length && (
        <div className="feedback warn"><strong>Iconography incomplete</strong>You analyzed {m.iconChosen.length} of the {iconNeed} required works. Each missing analysis counts as 0/20.</div>
      )}
      {m.iconOptions.length > m.iconChosen.length && (
        <details className="card">
          <summary>The iconography options you did not choose</summary>
          <ul>{m.iconOptions.filter((id) => !m.iconChosen.includes(id)).map((id) => UNSEEN_BY_ID[id] && <li key={id}><strong>{UNSEEN_BY_ID[id].title}</strong> · {UNSEEN_BY_ID[id].culture} · {UNSEEN_BY_ID[id].period}<div className="muted">{UNSEEN_BY_ID[id].sampleAnalysis}</div></li>)}</ul>
        </details>
      )}
      <div className="row">
        <button type="button" className="primary" onClick={save} disabled={saved}>{saved ? 'Saved to history' : 'Save result to history'}</button>
        <button type="button" onClick={onDone}>Back to Mock Final</button>
      </div>
    </div>
  );
}

function Runner({ m, setM, onSubmit }: { m: MockInProgress; setM: (f: (x: MockInProgress) => MockInProgress) => void; onSubmit: () => void }) {
  const timer = useTimer(m.elapsed);
  const [sec, setSec] = useState<Section>(SECTIONS.find((s) => (s === 'mcq' ? m.mcqs.length : s === 'short' ? m.shortIds.length : s === 'essay' ? m.essayId : m.iconOptions.length)) ?? 'mcq');
  useEffect(() => { timer.start(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const elapsedRef = useRef(timer.elapsed);
  elapsedRef.current = timer.elapsed;
  // persist elapsed time periodically so a reload resumes the clock
  useEffect(() => {
    const id = setInterval(() => setM((x) => ({ ...x, elapsed: elapsedRef.current })), 5000);
    return () => clearInterval(id);
  }, [setM]);
  const limit = m.config.minutes * 60;
  const avail = SECTIONS.filter((s) => (s === 'mcq' ? m.mcqs.length : s === 'short' ? m.shortIds.length : s === 'essay' ? m.essayId : m.iconOptions.length));
  const answeredMcq = Object.keys(m.mcqAnswers).length;
  const submit = async () => {
    const unanswered = m.mcqs.length - answeredMcq;
    const iconShort = iconRequired(m) - m.iconChosen.length;
    if (!await askConfirm(`Submit the mock final?${unanswered ? ` ${unanswered} multiple-choice question(s) are unanswered.` : ''}${iconShort > 0 ? ` You still need to choose ${iconShort} more iconography work(s).` : ''}`)) return;
    setM((x) => ({ ...x, elapsed: timer.elapsed }));
    onSubmit();
  };
  return (
    <div>
      <div className="spread" style={{ position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 5, padding: '0.4rem 0' }}>
        <h1 style={{ margin: 0 }}>Mock final <span className="chip">{m.config.mode === 'exam' ? 'Exam mode' : 'Practice mode'}</span></h1>
        <div className="row">
          <TimerDisplay seconds={timer.elapsed} limit={limit} label="Exam time remaining" />
          {timer.running ? <button type="button" onClick={() => { timer.pause(); setM((x) => ({ ...x, elapsed: timer.elapsed })); }}>Pause</button> : <button type="button" onClick={timer.start}>Resume</button>}
          <button type="button" className="primary" onClick={submit}>Submit exam</button>
        </div>
      </div>
      {!timer.running && <div className="feedback info"><strong>Paused</strong>The clock is stopped. Your answers are saved in this browser.</div>}
      {timer.elapsed > limit && <div className="feedback warn" role="alert"><strong>Time limit reached</strong>You can keep working, but in the real exam you would have to stop.</div>}
      <div className="tabs" role="tablist" aria-label="Exam sections">
        {avail.map((s) => (
          <button key={s} type="button" role="tab" aria-selected={sec === s} onClick={() => setSec(s)}>
            {SECTION_LABEL[s]}{s === 'mcq' ? ` (${answeredMcq}/${m.mcqs.length})` : s === 'icon' ? ` (${m.iconChosen.length}/${iconRequired(m)} chosen)` : ''}
          </button>
        ))}
      </div>
      <div style={{ display: timer.running ? undefined : 'none' }}>
        {sec === 'mcq' && (
          <ol className="stack" style={{ paddingLeft: '1.2rem' }}>
            {m.mcqs.map((q) => (
              <li key={q.id} className="card">
                {m.mcqAnswers[q.id] !== undefined && m.config.mode === 'exam' ? (
                  <div>
                    <p>{q.prompt}</p>
                    <p>Your answer: <strong>{q.options[m.mcqAnswers[q.id]].text}</strong>{' '}
                      <button type="button" className="link" onClick={() => setM((x) => { const a = { ...x.mcqAnswers }; delete a[q.id]; return { ...x, mcqAnswers: a }; })}>Change</button></p>
                  </div>
                ) : (
                  <McqQuestion q={q} showConfidence={false} examMode={m.config.mode === 'exam'} onAnswered={(choice) => setM((x) => ({ ...x, mcqAnswers: { ...x.mcqAnswers, [q.id]: choice } }))} />
                )}
              </li>
            ))}
          </ol>
        )}
        {sec === 'short' && m.shortIds.map((id, i) => {
          const p = SHORT_ANSWERS.find((x) => x.id === id)!;
          return (
            <div key={id} className="card">
              <label htmlFor={`mock-sa-${id}`}><strong>{i + 1}. {p.prompt}</strong> <span className="muted">({p.rubric.total} pts)</span></label>
              <textarea id={`mock-sa-${id}`} rows={6} value={m.shortAnswers[id] ?? ''} onChange={(e) => setM((x) => ({ ...x, shortAnswers: { ...x.shortAnswers, [id]: e.target.value } }))} />
              <small className="muted">{wordCount(m.shortAnswers[id] ?? '')} words</small>
            </div>
          );
        })}
        {sec === 'essay' && m.essayId && (() => {
          const e = ESSAYS.find((x) => x.id === m.essayId)!;
          return (
            <div className="card">
              <label htmlFor="mock-essay"><strong>{e.prompt}</strong> <span className="muted">(/{ESSAY_TOTAL})</span></label>
              <textarea id="mock-essay" rows={18} value={m.essayText} onChange={(ev) => setM((x) => ({ ...x, essayText: ev.target.value }))} />
              <small className="muted">{wordCount(m.essayText)} words</small>
            </div>
          );
        })()}
        {sec === 'icon' && m.iconOptions.length > 0 && <IconSection m={m} setM={setM} />}
      </div>
    </div>
  );
}

function IconSection({ m, setM }: { m: MockInProgress; setM: (f: (x: MockInProgress) => MockInProgress) => void }) {
  const need = iconRequired(m);
  const full = m.iconChosen.length >= need;
  const toggle = (id: string) => setM((x) => {
    if (x.iconChosen.includes(id)) return { ...x, iconChosen: x.iconChosen.filter((c) => c !== id) };
    if (x.iconChosen.length >= iconRequired(x)) return x;
    return { ...x, iconChosen: [...x.iconChosen, id] };
  });
  return (
    <div className="stack">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Choose {need} of these {m.iconOptions.length} works to analyze</h2>
        <p className="muted" style={{ marginTop: 0 }}>Pick the works whose symbols and context you can explain best. You can change your choice; writing for an unchosen work is kept but not scored. Chosen: {m.iconChosen.length} of {need}.</p>
        <div className="grid grid-3">
          {m.iconOptions.map((id, i) => {
            const w = UNSEEN_BY_ID[id];
            if (!w) return null;
            const chosen = m.iconChosen.includes(id);
            return (
              <div key={id} className="card" style={chosen ? { outline: '2px solid var(--accent)' } : undefined}>
                <ArtImage id={id} alt={w.neutralAlt} thumb />
                <label className="row" style={{ marginTop: '0.5rem' }}>
                  <input type="checkbox" checked={chosen} disabled={!chosen && full} onChange={() => toggle(id)} />
                  Option {String.fromCharCode(65 + i)}{chosen ? ': chosen' : ''}
                </label>
              </div>
            );
          })}
        </div>
      </div>
      {m.iconChosen.map((id) => {
        const w = UNSEEN_BY_ID[id];
        if (!w) return null;
        const letter = String.fromCharCode(65 + m.iconOptions.indexOf(id));
        return (
          <div key={id} className="card">
            <h3 style={{ marginTop: 0 }}>Option {letter}</h3>
            <div className="grid grid-2" style={{ alignItems: 'start' }}>
              <ArtImage id={id} alt={w.neutralAlt} hideMeta />
              <div className="stack">
                {ICON_STEPS.map((s) => (
                  <div key={s.id}>
                    <label htmlFor={`mock-icon-${id}-${s.id}`}><strong>{s.label}</strong></label>
                    <textarea id={`mock-icon-${id}-${s.id}`} rows={3} value={m.iconWork[id]?.[s.id] ?? ''} onChange={(e) => setM((x) => ({ ...x, iconWork: { ...x.iconWork, [id]: { ...x.iconWork[id], [s.id]: e.target.value } } }))} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function MockFinal() {
  const stored = useStore((s) => s.mockInProgress) as MockInProgress | undefined;
  const history = useStore((s) => s.mockFinals);
  const [m, setMState] = useState<MockInProgress | undefined>(stored ? upgradeMock(stored) : undefined);
  const setM = useCallback((f: (x: MockInProgress) => MockInProgress) => setMState((x) => (x ? f(x) : x)), []);
  // persist every change so a reload resumes the exam where it was
  useEffect(() => { if (m) saveMockInProgress(m); }, [m]);

  const start = (c: MockConfig) => setMState(build(c));
  const submit = () => {
    if (!m) return;
    const sid = startSession('mock-final');
    for (const q of m.mcqs) {
      const a = m.mcqAnswers[q.id];
      recordAttempt({
        itemId: q.id, kind: 'mcq', format: 'mcq', termIds: q.termIds, units: q.units, correct: a === q.answerIndex,
        answer: a === undefined ? '' : q.options[a].text, chosenTermId: a !== undefined && a !== q.answerIndex ? q.options[a].termId : undefined,
        sessionId: sid, scoreSource: 'objective',
        mistake: { prompt: q.prompt, yourAnswer: a === undefined ? '(unanswered)' : q.options[a].text, correctAnswer: q.options[q.answerIndex].text, explanation: q.options[q.answerIndex].explanation },
      });
    }
    setMState((x) => (x ? { ...x, submitted: true } : x));
  };
  const finish = () => { setMState(undefined); saveMockInProgress(undefined); };

  if (m?.submitted) return <Results m={m} onDone={finish} />;
  if (m) return <Runner m={m} setM={setM} onSubmit={submit} />;
  return (
    <div>
      <h1>Mock Final</h1>
      <p className="muted">A timed, configurable practice exam. Multiple choice is auto-graded; written sections are scored by you with the rubrics, and the two are reported separately.</p>
      <Setup onStart={start} />
      {history.length > 0 && (
        <section className="card" style={{ marginTop: '1rem' }}>
          <h2 style={{ marginTop: 0 }}>History</h2>
          <table>
            <thead><tr><th>Date</th><th>Mode</th><th>Objective</th><th>Self-scored writing</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td>{new Date(h.startedAt).toLocaleString()}</td>
                  <td>{h.mode}</td>
                  <td>{h.objective.earned}/{h.objective.possible}</td>
                  <td>{h.writing.map((w) => `${w.label}: ${w.earned ?? '—'}/${w.possible}`).join(' · ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
