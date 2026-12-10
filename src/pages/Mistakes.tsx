import { askConfirm } from '../components/ConfirmDialog';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { termName } from '../content/terms';
import { topConfusions } from '../lib/stats';
import { deleteMistake, resolveMistake, useStore } from '../lib/store';
import type { ItemKind } from '../types';

const KIND_LABEL: Record<ItemKind, string> = { mcq: 'Multiple choice', flashcard: 'Flashcard', wordbank: 'Word bank', short: 'Short answer', essay: 'Essay', icon: 'Iconography', recall: 'Typed recall' };

export default function Mistakes() {
  const s = useStore((x) => x);
  const [show, setShow] = useState<'open' | 'resolved' | 'all'>('open');
  const [kind, setKind] = useState<ItemKind | ''>('');
  const list = s.mistakes.filter((m) => (show === 'all' || (show === 'open' ? !m.resolved : m.resolved)) && (!kind || m.kind === kind));
  const conf = topConfusions(s, 10);
  return (
    <div>
      <h1>Mistake Notebook</h1>
      <p className="muted">Every wrong answer is saved here with the correct answer and an explanation. Answering the same item correctly later resolves it automatically; you can also mark items resolved yourself.</p>
      {conf.length > 0 && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Confusion pairs</h2>
          <div className="chips">{conf.map((c) => <span key={c.a + c.b} className="chip bad">{termName(c.a)} ↔ {termName(c.b)} ×{c.count}</span>)}</div>
          <p style={{ marginBottom: 0 }}><Link to="/vocabulary?tab=compare">Study the comparison guides →</Link></p>
        </section>
      )}
      <div className="card row">
        <label>Show <select value={show} onChange={(e) => setShow(e.target.value as typeof show)}><option value="open">Open</option><option value="resolved">Resolved</option><option value="all">All</option></select></label>
        <label>Type <select value={kind} onChange={(e) => setKind(e.target.value as ItemKind | '')}><option value="">All</option>{Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <span className="muted" aria-live="polite">{list.length} item(s)</span>
      </div>
      {list.length === 0 ? <p>No mistakes in this view.</p> : (
        <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
          {list.map((m) => (
            <li key={m.id} className="card">
              <div className="spread">
                <div className="chips"><span className="chip info">{KIND_LABEL[m.kind]}</span>{m.termIds.slice(0, 4).map((t) => <span key={t} className="chip">{termName(t)}</span>)}{m.resolved && <span className="chip good">resolved</span>}</div>
                <small className="muted">{new Date(m.at).toLocaleString()}</small>
              </div>
              <p><strong>Question:</strong> {m.prompt}</p>
              <p><strong>Your answer:</strong> <span style={{ color: 'var(--bad)' }}>{m.yourAnswer.length > 400 ? m.yourAnswer.slice(0, 400) + '…' : m.yourAnswer}</span></p>
              <p><strong>Correct:</strong> <span style={{ color: 'var(--good)' }}>{m.correctAnswer.length > 400 ? m.correctAnswer.slice(0, 400) + '…' : m.correctAnswer}</span></p>
              {m.explanation && <p className="muted">{m.explanation}</p>}
              <div className="row">
                {!m.resolved && <button type="button" onClick={() => resolveMistake(m.id)}>Mark resolved</button>}
                <button type="button" className="danger" onClick={async () => { if (await askConfirm('Delete this entry?')) deleteMistake(m.id); }}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
