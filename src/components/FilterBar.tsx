import { UNITS } from '../content/units';
import type { StudyFilters } from '../lib/scheduler';
import type { UnitId } from '../types';

export function FilterBar({ value, onChange, showOrigin = true }: { value: StudyFilters; onChange: (f: StudyFilters) => void; showOrigin?: boolean }) {
  const toggleUnit = (u: UnitId) => onChange({ ...value, units: value.units.includes(u) ? value.units.filter((x) => x !== u) : [...value.units, u] });
  const toggleDiff = (d: number) => onChange({ ...value, difficulty: value.difficulty.includes(d) ? value.difficulty.filter((x) => x !== d) : [...value.difficulty, d] });
  return (
    <details className="card" open>
      <summary>Filters</summary>
      <div className="stack" style={{ marginTop: '0.5rem' }}>
        <div>
          <div className="muted" style={{ fontSize: '0.85rem' }}>Units (none selected = all)</div>
          <div className="chips" role="group" aria-label="Units">
            {UNITS.map((u) => (
              <button key={u.id} type="button" className="toggle-chip" aria-pressed={value.units.includes(u.id)} onClick={() => toggleUnit(u.id)}>
                {u.name}
              </button>
            ))}
          </div>
        </div>
        <div className="row">
          <label>
            Scope{' '}
            <select value={value.scope} onChange={(e) => onChange({ ...value, scope: e.target.value as StudyFilters['scope'] })}>
              <option value="all">New + cumulative</option>
              <option value="new">New material only</option>
              <option value="cumulative">Cumulative (pre-midterm) only</option>
            </select>
          </label>
          {showOrigin && (
            <label>
              Source list{' '}
              <select value={value.origin} onChange={(e) => onChange({ ...value, origin: e.target.value as StudyFilters['origin'] })}>
                <option value="all">All terms</option>
                <option value="review-slide">Final review slide</option>
                <option value="midterm-list">Midterm 66-term list</option>
                <option value="extra">Extra concepts</option>
              </select>
            </label>
          )}
          <span className="chips" role="group" aria-label="Difficulty">
            {[1, 2, 3].map((d) => (
              <button key={d} type="button" className="toggle-chip" aria-pressed={value.difficulty.includes(d)} onClick={() => toggleDiff(d)}>
                {['Easier', 'Medium', 'Harder'][d - 1]}
              </button>
            ))}
          </span>
          <label className="row" style={{ gap: '0.3rem' }}>
            <input type="checkbox" checked={value.missedOnly} onChange={(e) => onChange({ ...value, missedOnly: e.target.checked })} />
            Missed items only
          </label>
        </div>
      </div>
    </details>
  );
}
