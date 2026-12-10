/**
 * Shown under an answer the checker marked wrong. Lets you count it as correct
 * when it was practically right (a synonym, an accepted alternate name, a
 * spelling the checker didn't recognize).
 */
export function OverrideButton({ onOverride, done }: { onOverride: () => void; done: boolean }) {
  if (done) return <div className="muted" style={{ marginTop: '0.4rem' }}>Counted as correct (your call).</div>;
  return (
    <div style={{ marginTop: '0.4rem' }}>
      <button type="button" className="link" onClick={onOverride}>My answer was practically correct: count it</button>
    </div>
  );
}
