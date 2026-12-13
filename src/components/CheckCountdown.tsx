import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PendingCheck } from '../lib/pendingCheck';

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Countdown banner for a scheduled Mastery Check; unlocks the check when it reaches 0:00. */
export function CheckCountdown({ pending, onCancel, onStart }: { pending: PendingCheck; onCancel: () => void; onStart: () => void }) {
  const [now, setNow] = useState(Date.now());
  const nav = useNavigate();
  const left = pending.readyAt - now;
  useEffect(() => {
    if (left <= 0) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [left > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  const n = pending.termIds.length;
  if (left > 0) {
    return (
      <div className="feedback info countdown" role="timer" aria-live="off">
        <strong>Mastery check on {n} term{n === 1 ? '' : 's'} in</strong>
        <span className="countdown-time">{mmss(left)}</span>
        <span className="muted">Keep cramming or rest; it unlocks at 0:00.</span>
        <button type="button" className="link" onClick={onCancel}>Cancel</button>
      </div>
    );
  }
  return (
    <div className="feedback good countdown" role="status">
      <strong>Time’s up: your mastery check on {n} term{n === 1 ? '' : 's'} is ready</strong>
      <button type="button" className="primary" onClick={() => { onStart(); nav('/mastery-check', { state: { termIds: pending.termIds } }); }}>Start mastery check</button>
      <button type="button" className="link" onClick={onCancel}>Cancel</button>
    </div>
  );
}
