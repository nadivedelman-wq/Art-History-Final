import type { Confidence } from '../types';

export function ConfidencePicker({ value, onChange, disabled }: { value?: Confidence; onChange: (c: Confidence) => void; disabled?: boolean }) {
  const opts: [Confidence, string][] = [['low', 'Guessing'], ['medium', 'Somewhat sure'], ['high', 'Confident']];
  return (
    <div className="row" role="group" aria-label="How confident are you? (optional)">
      <span className="muted" style={{ fontSize: '0.88rem' }}>Confidence (optional):</span>
      {opts.map(([c, label]) => (
        <button key={c} type="button" className="toggle-chip" aria-pressed={value === c} disabled={disabled} onClick={() => onChange(c)}>
          {label}
        </button>
      ))}
    </div>
  );
}
