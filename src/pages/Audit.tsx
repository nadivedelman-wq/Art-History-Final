import { useMemo } from 'react';
import { auditContent } from '../lib/validate';

export default function Audit() {
  const r = useMemo(() => auditContent(), []);
  return (
    <div>
      <h1>Content Audit</h1>
      <p className="muted">Live validation of the study content (also available as <code>npm run audit:content</code>). Counts are actual, not targets.</p>
      <div className={`feedback ${r.errors.length ? 'bad' : 'good'}`}><strong>{r.errors.length ? `${r.errors.length} error(s)` : 'No integrity errors'}</strong>{r.warnings.length} warning(s)</div>
      <div className="grid grid-2">
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Counts</h2>
          <table><tbody>{Object.entries(r.counts).map(([k, v]) => <tr key={k}><td>{k}</td><td><strong>{v}</strong></td></tr>)}</tbody></table>
        </section>
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Source status</h2>
          <p>No lecture slides or PDFs were supplied, so every definition and interpretation is marked <strong>general study</strong> and has no slide citation. Check anything surprising against your course materials.</p>
          <h3>Flagged for verification</h3>
          <ul>{r.verify.map((v) => <li key={v.id}><strong>{v.term}</strong>: {v.note}</li>)}</ul>
        </section>
      </div>
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Missing images ({r.missingImages.length})</h2>
        {r.missingImages.length === 0 ? <p>None.</p> : <ul>{r.missingImages.map((m) => <li key={m.id}>[{m.pool}] {m.title}</li>)}</ul>}
      </section>
      {r.warnings.length > 0 && <section className="card"><h2 style={{ marginTop: 0 }}>Warnings</h2><ul>{r.warnings.map((w, i) => <li key={i}>{w}</li>)}</ul></section>}
      {r.errors.length > 0 && <section className="card"><h2 style={{ marginTop: 0 }}>Errors</h2><ul>{r.errors.map((w, i) => <li key={i}>{w}</li>)}</ul></section>}
    </div>
  );
}
