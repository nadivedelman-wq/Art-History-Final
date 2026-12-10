import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../lib/store';

export interface AiRubricItem { id: string; label: string; points: number; description: string }
export interface AiResult {
  criteria: { id: string; points: number; max: number; comment: string }[];
  incorrect_claims: string[];
  missing_concepts: string[];
  next_steps: string[];
  summary: string;
  label: string;
}

let statusCache: Promise<boolean> | null = null;
export function aiAvailable(): Promise<boolean> {
  if (import.meta.env.VITE_ARTIFACT) return Promise.resolve(false);
  statusCache ??= fetch('/api/status')
    .then((r) => (r.ok ? r.json() : { available: false }))
    .then((j) => Boolean(j.available))
    .catch(() => false);
  return statusCache;
}

/**
 * Optional AI practice feedback. Only rendered as an active button when the
 * student has opted in under Settings AND a local grading server is running.
 * Nothing is sent anywhere until the student clicks the button.
 */
export function AiFeedback({ prompt, rubric, answer, kind, onResult }: { prompt: string; rubric: AiRubricItem[]; answer: string; kind: string; onResult?: (r: AiResult) => void }) {
  const optIn = useStore((s) => s.settings.aiOptIn);
  const [avail, setAvail] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [res, setRes] = useState<AiResult | null>(null);
  useEffect(() => { if (optIn) aiAvailable().then(setAvail); }, [optIn]);

  if (!optIn) {
    return <p className="notice">AI practice feedback is off. You can opt in under <Link to="/settings">Settings</Link> (requires a local server with your own API credential). Offline provisional checks above always work.</p>;
  }
  if (avail === false) {
    return <p className="notice">AI feedback is opted in, but no local grading server is running or configured. See the README (“Optional AI feedback”). Offline checks still work.</p>;
  }
  const run = async () => {
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/grade', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optIn: true, prompt, rubric, answer, kind }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
      setRes(j); onResult?.(j);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Request failed');
    } finally { setBusy(false); }
  };
  return (
    <div className="card">
      <div className="spread">
        <strong>AI practice feedback (optional)</strong>
        <button type="button" onClick={run} disabled={busy || !answer.trim() || avail === null}>
          {busy ? 'Requesting…' : 'Send this answer for AI feedback'}
        </button>
      </div>
      <p className="notice">Clicking sends this prompt, rubric and your answer to the AI provider via your local server. It is practice feedback, not your professor’s grade.</p>
      {err && <div className="feedback bad" role="alert">{err}</div>}
      {res && (
        <div className="stack" aria-live="polite">
          <div className="chip warn">{res.label}</div>
          <table>
            <thead><tr><th>Criterion</th><th>Points</th><th>Comment</th></tr></thead>
            <tbody>
              {res.criteria.map((c) => <tr key={c.id}><td>{rubric.find((r) => r.id === c.id)?.label ?? c.id}</td><td>{c.points}/{c.max}</td><td>{c.comment}</td></tr>)}
            </tbody>
          </table>
          {res.incorrect_claims.length > 0 && <div><strong>Possibly incorrect claims</strong><ul>{res.incorrect_claims.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
          {res.missing_concepts.length > 0 && <div><strong>Missing concepts</strong><ul>{res.missing_concepts.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
          {res.next_steps.length > 0 && <div><strong>Next steps</strong><ul>{res.next_steps.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
          <p>{res.summary}</p>
        </div>
      )}
    </div>
  );
}
