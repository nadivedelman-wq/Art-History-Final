import { useEffect, useRef, useState } from 'react';

export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** Countdown/stopwatch with pause/resume. Elapsed time survives re-renders; persisted by callers if needed. */
export function useTimer(initialElapsed = 0) {
  const [elapsed, setElapsed] = useState(initialElapsed);
  const [running, setRunning] = useState(false);
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (!running) { last.current = null; return; }
    last.current = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const delta = (now - (last.current ?? now)) / 1000;
      last.current = now;
      setElapsed((e) => e + delta);
    }, 500);
    return () => clearInterval(id);
  }, [running]);
  return {
    elapsed, running,
    start: () => setRunning(true),
    pause: () => setRunning(false),
    reset: (to = 0) => { setElapsed(to); setRunning(false); },
  };
}

export function TimerDisplay({ seconds, limit, label = 'Time' }: { seconds: number; limit?: number; label?: string }) {
  const remaining = limit !== undefined ? limit - seconds : undefined;
  const over = remaining !== undefined && remaining < 0;
  return (
    <span className="timer" role="timer" aria-label={label} style={over ? { color: 'var(--bad)' } : undefined}>
      {remaining !== undefined ? (over ? `+${formatTime(-remaining)} over` : `${formatTime(remaining)} left`) : formatTime(seconds)}
    </span>
  );
}
