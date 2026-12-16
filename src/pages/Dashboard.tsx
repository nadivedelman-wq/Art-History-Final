import { Link } from 'react-router-dom';
import { Markdown } from '../components/Markdown';
import finalPriorities from '../content/guides/final-priorities.md?raw';
import { PRIOR_WEAK_TOPICS, TERMS, TERM_BY_ID, termName } from '../content/terms';
import { reviewQueue } from '../lib/scheduler';
import { heatStatus, overall, topConfusions, unitStats } from '../lib/stats';
import { useStore } from '../lib/store';

const pct = (x: number | null) => (x === null ? '—' : `${Math.round(x * 100)}%`);

export default function Dashboard() {
  const s = useStore((x) => x);
  const o = overall(s);
  const units = unitStats(s);
  const queue = reviewQueue(s).slice(0, 8);
  const conf = topConfusions(s);
  const openMistakes = s.mistakes.filter((m) => !m.resolved).length;
  const lastMock = s.mockFinals[0];
  return (
    <div>
      <h1>Study Dashboard</h1>
      <details className="card prose" open style={{ marginBottom: '1rem' }}>
        <summary><strong>Final exam priorities</strong> (from your professor's exam guide)</summary>
        <Markdown source={finalPriorities} />
        <div className="row"><Link className="btn primary" to="/cram?focus=church">⭐ Cram: parts of a church</Link><Link className="btn primary" to="/cram?focus=perspective">⭐ Cram: types of perspective</Link><Link className="btn" to="/vocabulary?tab=compare">Church plan &amp; perspective diagrams</Link><Link className="btn primary" to="/essay-prep">✍ 90-min essay sprint</Link><Link className="btn primary" to="/reels">▶ Quick Reels</Link><Link className="btn primary" to="/religion">✡ Religion essay guide</Link><a className="btn" href={`${import.meta.env.BASE_URL}ARTH110-cheat-sheet.pdf`} download target="_blank" rel="noreferrer">⬇ Cheat sheet (PDF)</a></div>
        <div className="row"><Link className="btn primary" to="/cram">Cram 2nd-half terms</Link><Link className="btn primary" to="/key-artworks">Key Artworks for the essay</Link><Link className="btn" to="/essays">Essay Workshop</Link><Link className="btn" to="/iconography">Iconography Lab</Link></div>
      </details>
      <p className="muted">ARTH 110 · Ancient Art History final exam. Everything here is computed from your real answers in this browser.</p>

      <div className="grid grid-4" style={{ marginBottom: '1rem' }}>
        <div className="card"><div className="stat">{o.mastered}</div><div className="stat-label">terms mastered of {o.total}</div></div>
        <div className="card"><div className="stat">{o.learning}</div><div className="stat-label">terms in progress</div>{o.learning > 0 && <Link to="/mastery-check" style={{ fontSize: '0.85rem' }}>Prove them: Mastery Check →</Link>}</div>
        <div className="card"><div className="stat">{o.unknown}</div><div className="stat-label">not attempted yet</div></div>
        <div className="card"><div className="stat">{o.due}</div><div className="stat-label">due for review now</div></div>
        <div className="card"><div className="stat">{pct(o.accuracy7)}</div><div className="stat-label">accuracy, last 7 days ({o.answered7} answers)</div></div>
        <div className="card"><div className="stat">{openMistakes}</div><div className="stat-label">open mistakes</div></div>
      </div>

      {o.attempted === 0 && (
        <div className="feedback info">
          <strong>Start here</strong>
          You have not answered anything yet, so nothing is marked as known. Try a <Link to="/quiz">10-question quiz</Link> or the <Link to="/iconography">Iconography Lab</Link>.
        </div>
      )}

      <div className="grid grid-2">
        <section className="card" aria-labelledby="next-h">
          <h2 id="next-h">Study next</h2>
          {queue.length === 0 ? <p>Nothing queued.</p> : (
            <ol>
              {queue.map((p) => <li key={p.termId}><strong>{termName(p.termId)}</strong> <span className="muted">· {p.reason}</span></li>)}
            </ol>
          )}
          <div className="row">
            <Link className="btn primary" to="/cram">Cram Mode</Link>
            <Link className="btn" to="/quiz">Adaptive quiz</Link>
            <Link className="btn" to="/flashcards">Flashcards</Link>
            <Link className="btn" to="/mastery-check">Mastery Check</Link>
            <Link className="btn" to="/mistakes">Mistakes</Link>
          </div>
        </section>
        <section className="card" aria-labelledby="units-h">
          <h2 id="units-h">Mastery by unit</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Unit</th><th>Mastered</th><th>Attempted</th><th>Accuracy</th></tr></thead>
              <tbody>
                {units.map((u) => (
                  <tr key={u.unit}>
                    <td>{u.name}</td>
                    <td style={{ minWidth: 110 }}>
                      <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={u.total} aria-valuenow={u.mastered} aria-label={`${u.name} mastered`}>
                        <span style={{ width: `${(u.mastered / u.total) * 100}%` }} />
                      </div>
                      <small>{u.mastered}/{u.total}</small>
                    </td>
                    <td>{u.attempted}/{u.total}</td>
                    <td>{pct(u.accuracy)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="card" aria-labelledby="heat-h">
        <h2 id="heat-h">Vocabulary heatmap</h2>
        <div className="legend" aria-hidden="true">
          <span><i className="heat-unknown" style={{ background: 'var(--surface-2)' }} />not attempted</span>
          <span><i style={{ background: '#e3b35f' }} />learning</span>
          <span><i style={{ background: '#d06a5a' }} />last answer wrong</span>
          <span><i style={{ background: '#3f8f5a' }} />mastered</span>
        </div>
        <div className="heat" style={{ marginTop: '0.5rem' }}>
          {TERMS.map((t) => {
            const h = heatStatus(s, t.id);
            return <span key={t.id} className={h} title={`${t.term}: ${h}`} role="img" aria-label={`${t.term}: ${h}`} />;
          })}
        </div>
      </section>

      <div className="grid grid-2">
        <section className="card" aria-labelledby="conf-h">
          <h2 id="conf-h">Your confusion pairs</h2>
          {conf.length === 0 ? <p className="muted">None yet. When you choose one term instead of another, the pair appears here.</p> : (
            <ul>
              {conf.map((c) => (
                <li key={c.a + c.b}><strong>{termName(c.a)}</strong> ↔ <strong>{termName(c.b)}</strong> <span className="muted">({c.count}×)</span>
                  {TERM_BY_ID[c.a]?.commonConfusion && <div className="muted" style={{ fontSize: '0.88rem' }}>{TERM_BY_ID[c.a].commonConfusion}</div>}
                </li>
              ))}
            </ul>
          )}
          <Link to="/vocabulary?tab=compare">Comparison guides →</Link>
        </section>
        <section className="card" aria-labelledby="weak-h">
          <h2 id="weak-h">Previously weak topics</h2>
          <p className="muted" style={{ fontSize: '0.9rem' }}>From your earlier study notes. Their status below comes from your answers here.</p>
          <div className="chips">
            {PRIOR_WEAK_TOPICS.map((id) => {
              const h = heatStatus(s, id);
              return <span key={id} className={`chip ${h === 'mastered' ? 'good' : h === 'missed' ? 'bad' : h === 'learning' ? 'warn' : ''}`}>{termName(id)} · {h}</span>;
            })}
          </div>
          {lastMock && (
            <>
              <h3>Last mock final</h3>
              <p>Objective: {lastMock.objective.earned}/{lastMock.objective.possible}. Writing scores are listed separately in <Link to="/mock-final">Mock Final</Link>.</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
