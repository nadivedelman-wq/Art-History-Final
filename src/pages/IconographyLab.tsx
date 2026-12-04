import { useEffect, useMemo, useRef, useState } from 'react';
import { ATTRIBUTES, ATTRIBUTE_BY_ID } from '../content/attributes';
import { TERM_BY_ID } from '../content/terms';
import { UNSEEN } from '../content/unseen';
import { AiFeedback } from '../components/AiFeedback';
import { ArtImage } from '../components/ArtImage';
import { TimerDisplay, useTimer } from '../components/Timer';
import { ICON_RUBRIC, ICON_STEPS, iconFeedback, type IconFeedback } from '../lib/grading';
import { hasImage, imageFor } from '../lib/images';
import { getState, recordAttempt, saveIconDraft, startSession, toggleFamiliar, useStore } from '../lib/store';
import { normalize } from '../lib/text';
import type { UnseenWork } from '../types';
import { SelfScore, SELF_SCORE_PASS } from './ShortAnswer';

type Mode = 'guided' | 'timed';
type Tab = 'practice' | 'encyclopedia' | 'method';

const STEP_HINTS: Record<string, string[]> = {
  observe: ['Medium and technique (stone, bronze, paint, mosaic, textile)?', 'How many figures, what poses, which way do they face?', 'Hands, head, hair, clothing, objects held?', 'Composition: symmetry, registers, frontality, scale differences?'],
  symbols: ['Which gestures or objects might be conventional attributes?', 'Is any figure larger, central or haloed?', 'Are there inscriptions, animals or plants?', 'What does the material itself suggest (gold, porphyry, purple, jade)?'],
  culture: ['Which tradition uses those attributes together?', 'What stylistic conventions (composite view, black-figure, gold ground) point somewhere?', 'Name one alternative and why it is less likely.'],
  message: ['Religious, political, funerary or commemorative purpose?', 'Who was the audience and where was it seen?', 'Connect each claim to a visible feature (“because…”).'],
};

/** Works available for practice: have an image, and are not marked familiar (unless included). */
export function practicePool(familiar: string[], includeFamiliar: boolean, imageCheck: (id: string) => boolean = hasImage): UnseenWork[] {
  return UNSEEN.filter((u) => imageCheck(u.id) && (includeFamiliar || !familiar.includes(u.id)));
}

function Runner({ work, mode, minutes, onNext, onExit }: { work: UnseenWork; mode: Mode; minutes: number; onNext: () => void; onExit: () => void }) {
  const draft = useStore((s) => s.iconDrafts[work.id]);
  const familiar = useStore((s) => s.settings.familiarImages.includes(work.id));
  const [answers, setAnswers] = useState<Record<string, string>>(() => draft ?? {});
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState<IconFeedback | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [saved, setSaved] = useState(false);
  const timer = useTimer();
  const session = useRef('');
  useEffect(() => { session.current = startSession(`icon-${mode}`); timer.start(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (submitted) return;
    const id = setTimeout(() => saveIconDraft(work.id, answers), 400);
    return () => clearTimeout(id);
  }, [answers, work.id, submitted]);

  const limit = mode === 'timed' ? minutes * 60 : undefined;
  const steps = mode === 'guided' ? ICON_STEPS.slice(0, step + 1) : ICON_STEPS;
  const submit = () => { timer.pause(); setSubmitted(iconFeedback(work, answers)); };
  const allText = ICON_STEPS.map((s) => `${s.label}\n${answers[s.id] ?? ''}`).join('\n\n');

  const save = (scores: Record<string, number>) => {
    const score = Object.values(scores).reduce((a, b) => a + b, 0);
    recordAttempt({
      itemId: `icon-${work.id}`, kind: 'icon', format: 'icon', termIds: work.termIds, units: work.units,
      correct: score / 20 >= SELF_SCORE_PASS, answer: allText, score, maxScore: 20, scoreSource: 'self', sessionId: session.current,
      mistake: { prompt: `Iconography: ${work.title}`, yourAnswer: allText, correctAnswer: work.sampleAnalysis, explanation: `Self-score ${score}/20.` },
    });
    saveIconDraft(work.id, {});
    setSaved(true);
  };
  const img = imageFor(work.id);

  return (
    <div>
      <div className="spread">
        <h1>Iconography Lab</h1>
        <div className="row">
          <TimerDisplay seconds={timer.elapsed} limit={limit} label={mode === 'timed' ? 'Time remaining' : 'Elapsed time'} />
          {!submitted && (timer.running ? <button type="button" onClick={timer.pause}>Pause</button> : <button type="button" onClick={timer.start}>Resume</button>)}
          <button type="button" onClick={onExit}>Exit</button>
        </div>
      </div>
      {limit !== undefined && timer.elapsed > limit && !submitted && <div className="feedback warn" role="alert"><strong>Time is up</strong>Finish your sentence and submit. In an exam you would stop here.</div>}
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div style={{ position: 'sticky', top: '0.5rem' }}>
          <ArtImage id={work.id} alt={submitted ? `${work.title}. ${work.neutralAlt}` : work.neutralAlt} hideMeta={!submitted} />
          {!submitted && <p className="muted" style={{ fontSize: '0.85rem' }}>Unfamiliar work: title, culture and date are hidden until you submit. Description: {work.neutralAlt}</p>}
          <label className="row" style={{ marginTop: '0.5rem' }}>
            <input type="checkbox" checked={familiar} onChange={() => toggleFamiliar(work.id)} /> I have seen this work before (exclude it from future unseen practice)
          </label>
        </div>
        <div>
          {!submitted ? (
            <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="stack">
              {steps.map((s) => (
                <div key={s.id} className="card">
                  <label htmlFor={`icon-${s.id}`}><strong>{s.label}</strong></label>
                  <p className="muted" style={{ fontSize: '0.85rem', margin: '0.2rem 0 0.4rem' }}>{s.help}</p>
                  {showHints && <ul className="muted" style={{ fontSize: '0.85rem' }}>{STEP_HINTS[s.id].map((h) => <li key={h}>{h}</li>)}</ul>}
                  <textarea id={`icon-${s.id}`} rows={4} value={answers[s.id] ?? ''} onChange={(e) => setAnswers((a) => ({ ...a, [s.id]: e.target.value }))} />
                </div>
              ))}
              <div className="row">
                <button type="button" onClick={() => setShowHints((h) => !h)} aria-pressed={showHints}>{showHints ? 'Hide' : 'Show'} thinking prompts</button>
                {mode === 'guided' && step < ICON_STEPS.length - 1 ? (
                  <button type="button" className="primary" disabled={!(answers[ICON_STEPS[step].id] ?? '').trim()} onClick={() => setStep(step + 1)}>Next step →</button>
                ) : (
                  <button type="submit" className="primary" disabled={!ICON_STEPS.some((s) => (answers[s.id] ?? '').trim())}>Submit analysis</button>
                )}
              </div>
              <p className="muted" style={{ fontSize: '0.8rem' }}>Draft autosaves in this browser.</p>
            </form>
          ) : (
            <div className="stack" aria-live="polite">
              <div className="card">
                <h2 style={{ marginTop: 0 }}>{work.title}</h2>
                <p><strong>{work.culture}</strong> · {work.period} · {work.category}</p>
                {img && <p className="credit">Image: {img.author} · <a href={img.sourceUrl} target="_blank" rel="noreferrer">Wikimedia Commons</a> · {img.license}</p>}
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0 }}>Observation → inference</h3>
                <table>
                  <thead><tr><th>What you can see</th><th>What it suggests</th></tr></thead>
                  <tbody>{work.clues.map((c, i) => <tr key={i}><td>{c.observation}</td><td>{c.inference}</td></tr>)}</tbody>
                </table>
              </div>
              <div className="card">
                <div className="spread"><h3 style={{ margin: 0 }}>Provisional check of your four steps</h3><span className="chip warn">Provisional, not a grade</span></div>
                <table>
                  <thead><tr><th>Step</th><th>Ideas found</th><th>Ideas you could add</th></tr></thead>
                  <tbody>
                    {submitted.perStep.map((p) => (
                      <tr key={p.stepId}>
                        <td>{ICON_STEPS.find((s) => s.id === p.stepId)?.label.replace(/^\d\.\s*/, '').split('?')[0]}</td>
                        <td>{p.recognized.join(', ') || '—'}</td>
                        <td>{p.missing.join(', ') || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {submitted.notes.length > 0 && <div className="feedback warn"><strong>Reasoning notes</strong><ul style={{ margin: 0 }}>{submitted.notes.map((n, i) => <li key={i}>{n}</li>)}</ul></div>}
                <p className="muted" style={{ fontSize: '0.85rem' }}>
                  Suggested from matching: observation {submitted.suggested.observe}/5 · symbols {submitted.suggested.symbols}/5 · context {submitted.suggested.context}/5 · evidence {submitted.suggested.evidence}/5. Use these only as a starting point for your self-score.
                </p>
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0 }}>Attributes in this work</h3>
                {work.attributeIds.map((id) => ATTRIBUTE_BY_ID[id] && (
                  <div key={id} style={{ marginBottom: '0.5rem' }}>
                    <strong>{ATTRIBUTE_BY_ID[id].name}</strong> ({ATTRIBUTE_BY_ID[id].tradition}): {ATTRIBUTE_BY_ID[id].meaning}
                    <div className="muted" style={{ fontSize: '0.88rem' }}>Caution: {ATTRIBUTE_BY_ID[id].caution}</div>
                  </div>
                ))}
                {work.termIds.length > 0 && <p className="muted">Vocabulary: {work.termIds.map((id) => TERM_BY_ID[id]?.term).join(', ')}</p>}
              </div>
              <details className="card" open>
                <summary>Sample analysis</summary>
                <p>{work.sampleAnalysis}</p>
              </details>
              <SelfScore criteria={ICON_RUBRIC.map((c) => ({ ...c }))} onSave={save} saved={saved} />
              <AiFeedback prompt={`Analyze an unfamiliar artwork (shown to the student as an image; the student did not know its identity). Actual identity: ${work.title}, ${work.culture}, ${work.period}. Neutral description: ${work.neutralAlt}`}
                rubric={ICON_RUBRIC.map((c) => ({ ...c }))} answer={allText} kind="iconography analysis of an unfamiliar work" />
              <div className="row"><button type="button" className="primary" onClick={onNext}>Next unfamiliar work</button><button type="button" onClick={onExit}>Back to lab</button></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Encyclopedia() {
  const [q, setQ] = useState('');
  const traditions = [...new Set(ATTRIBUTES.map((a) => a.tradition))];
  const nq = normalize(q);
  return (
    <div>
      <label htmlFor="attr-q" className="sr-only">Search attributes</label>
      <input id="attr-q" type="search" placeholder="Search attributes (e.g., halo, trident, lotus)…" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', marginBottom: '1rem' }} />
      {traditions.map((tr) => {
        const items = ATTRIBUTES.filter((a) => a.tradition === tr && (!nq || normalize(`${a.name} ${a.meaning} ${a.caution}`).includes(nq)));
        if (!items.length) return null;
        return (
          <section key={tr}>
            <h2>{tr}</h2>
            <div className="grid grid-2">
              {items.map((a) => (
                <article key={a.id} className="card">
                  <h3 style={{ marginTop: 0 }}>{a.name}</h3>
                  <p>{a.meaning}</p>
                  <p className="muted" style={{ fontSize: '0.9rem' }}><strong>Caution:</strong> {a.caution}</p>
                  {a.relatedTermIds.length > 0 && <div className="chips">{a.relatedTermIds.map((id) => <span key={id} className="chip">{TERM_BY_ID[id]?.term}</span>)}</div>}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Method() {
  return (
    <div className="card prose">
      <h2 style={{ marginTop: 0 }}>How to analyze an unfamiliar work</h2>
      <ol>
        <li><strong>Observe before you identify.</strong> Describe medium, figures, poses, clothing, objects, composition, color and scale. Avoid words like “god” or “represents” in this step.</li>
        <li><strong>Find meaningful features.</strong> Gestures (mudras), attributes (trident, halo, crook and flail), materials (gold, porphyry, jade), hierarchical scale, inscriptions.</li>
        <li><strong>Hypothesize a culture, with evidence.</strong> Combine several features; a single feature (a halo alone) is rarely decisive. Name an alternative and say why it is less likely.</li>
        <li><strong>Interpret the message.</strong> Religious, political, funerary or commemorative purpose, and for whom. Tie each claim to a visible feature with “because…”.</li>
      </ol>
      <h3>Calibrating certainty</h3>
      <p>Use “likely,” “suggests,” “consistent with” for inferences. Reserve “is” for what you can see. Examiners reward reasoning from evidence even when the final identification is off.</p>
      <h3>Scoring (/20)</h3>
      <ul>{ICON_RUBRIC.map((c) => <li key={c.id}><strong>{c.label} ({c.points})</strong>: {c.description}</li>)}</ul>
    </div>
  );
}

export default function IconographyLab() {
  const familiar = useStore((s) => s.settings.familiarImages);
  const attempts = useStore((s) => s.attempts);
  const [tab, setTab] = useState<Tab>('practice');
  const [mode, setMode] = useState<Mode>('guided');
  const [minutes, setMinutes] = useState(8);
  const [includeFamiliar, setIncludeFamiliar] = useState(false);
  const [work, setWork] = useState<UnseenWork | null>(null);
  const pool = useMemo(() => practicePool(familiar, includeFamiliar), [familiar, includeFamiliar]);
  const withImages = UNSEEN.filter((u) => hasImage(u.id)).length;
  const done = new Set(attempts.filter((a) => a.kind === 'icon').map((a) => a.itemId.replace(/^icon-/, '')));

  const pick = (exclude?: string) => {
    const s = getState();
    const fresh = pool.filter((w) => !done.has(w.id) && w.id !== exclude && !s.settings.familiarImages.includes(w.id));
    const from = fresh.length ? fresh : pool.filter((w) => w.id !== exclude);
    setWork(from.length ? from[Math.floor(Math.random() * from.length)] : null);
  };

  if (work) return <Runner key={work.id} work={work} mode={mode} minutes={minutes} onNext={() => pick(work.id)} onExit={() => setWork(null)} />;

  return (
    <div>
      <h1>Iconography Lab</h1>
      <p className="muted">Practice transferring what you know to works you have not studied. Identities stay hidden until you submit.</p>
      <div className="tabs" role="tablist" aria-label="Iconography lab sections">
        {([['practice', 'Practice'], ['encyclopedia', 'Attribute encyclopedia'], ['method', 'Method & rubric']] as const).map(([id, label]) => (
          <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'practice' && (
        <div className="card stack">
          <p>
            <strong>{withImages}</strong> unfamiliar practice works have verified images ({UNSEEN.length} written in total; {UNSEEN.length - withImages} lack an image and are skipped).
            {' '}{familiar.length > 0 && <>You marked <strong>{familiar.length}</strong> as already seen. </>}
            Available now: <strong>{pool.length}</strong> · completed: <strong>{[...done].filter((id) => pool.some((w) => w.id === id)).length}</strong>.
          </p>
          <fieldset>
            <legend>Mode</legend>
            <label className="row"><input type="radio" name="icon-mode" checked={mode === 'guided'} onChange={() => setMode('guided')} /> Guided: one step at a time, with optional thinking prompts</label>
            <label className="row"><input type="radio" name="icon-mode" checked={mode === 'timed'} onChange={() => setMode('timed')} /> Timed: all four steps against the clock</label>
            {mode === 'timed' && (
              <label>Minutes <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>{[5, 8, 10, 15].map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
            )}
          </fieldset>
          <label className="row"><input type="checkbox" checked={includeFamiliar} onChange={(e) => setIncludeFamiliar(e.target.checked)} /> Include works I marked as already seen</label>
          <button type="button" className="primary" onClick={() => pick()} disabled={!pool.length}>Start with an unfamiliar work</button>
          {!pool.length && <div className="feedback warn"><strong>No works available</strong>All practice works are either missing images or marked as seen. Tick “include works I marked as already seen”.</div>}
        </div>
      )}
      {tab === 'encyclopedia' && <Encyclopedia />}
      {tab === 'method' && <Method />}
    </div>
  );
}
