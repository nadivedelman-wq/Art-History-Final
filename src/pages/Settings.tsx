import { askConfirm } from '../components/ConfirmDialog';
import { useRef, useState } from 'react';
import { aiAvailable } from '../components/AiFeedback';
import { exportProgress, importProgress, resetProgress, updateSettings, useStore } from '../lib/store';
import type { Settings } from '../types';
import { SessionSize } from './Flashcards';

export default function SettingsPage() {
  const settings = useStore((s) => s.settings);
  const counts = {
    attempts: useStore((s) => s.attempts.length),
    mistakes: useStore((s) => s.mistakes.length),
    essays: useStore((s) => Object.keys(s.essays).length),
  };
  const [msg, setMsg] = useState<{ kind: 'good' | 'bad'; text: string } | null>(null);
  const [confirmText, setConfirmText] = useState('');
  const [ai, setAi] = useState<boolean | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const doExport = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `arth110-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg({ kind: 'good', text: 'Progress exported.' });
  };
  const [pasted, setPasted] = useState('');
  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportProgress());
      setMsg({ kind: 'good', text: 'Backup copied. Paste it into a note or document to keep it safe.' });
    } catch {
      setMsg({ kind: 'bad', text: 'Copying was blocked here. Use “Export progress” instead.' });
    }
  };
  const importText = async (text: string, from: string) => {
    if (!await askConfirm('Importing replaces ALL current progress in this browser with the backup’s contents. Continue?')) return;
    importProgress(text);
    setMsg({ kind: 'good', text: `Imported progress from ${from}.` });
  };
  const doPaste = async () => {
    try {
      await importText(pasted, 'the pasted backup');
      setPasted('');
    } catch (e) {
      setMsg({ kind: 'bad', text: `Import failed: ${e instanceof Error ? e.message : 'invalid backup'}. Your existing progress was not changed.` });
    }
  };
  const doImport = async (f: File) => {
    try {
      await importText(await f.text(), f.name);
    } catch (e) {
      setMsg({ kind: 'bad', text: `Import failed: ${e instanceof Error ? e.message : 'invalid file'}. Your existing progress was not changed.` });
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div>
      <h1>Settings & Data</h1>
      {msg && <div className={`feedback ${msg.kind}`} role="status"><strong>{msg.kind === 'good' ? 'Done' : 'Error'}</strong>{msg.text}</div>}

      <section className="card stack">
        <h2 style={{ marginTop: 0 }}>Preferences</h2>
        <label>Theme{' '}
          <select value={settings.theme} onChange={(e) => updateSettings({ theme: e.target.value as Settings['theme'] })}>
            <option value="system">Match system</option><option value="light">Light</option><option value="dark">Dark</option>
          </select>
        </label>
        <SessionSize value={settings.sessionSize} />
        <label className="row"><input type="checkbox" checked={settings.showConfidence} onChange={(e) => updateSettings({ showConfidence: e.target.checked })} /> Ask for a confidence rating on multiple choice</label>
        <p className="muted" style={{ margin: 0 }}>Iconography works marked “already seen”: {settings.familiarImages.length} {settings.familiarImages.length > 0 && <button type="button" className="link" onClick={() => updateSettings({ familiarImages: [] })}>clear</button>}</p>
      </section>

      {import.meta.env.VITE_ARTIFACT ? (
      <section className="card stack">
        <h2 style={{ marginTop: 0 }}>Optional AI practice feedback</h2>
        <p>Not available in this hosted copy. It needs the small server that runs on your own computer: see the README.</p>
      </section>
      ) : (
      <section className="card stack">
        <h2 style={{ marginTop: 0 }}>Optional AI practice feedback</h2>
        <p>Off by default. When on, short answers, essays and iconography analyses get a <em>Send for AI feedback</em> button. Nothing is sent until you press it, and each request goes through a server on your own computer that holds your API credential (never this web page).</p>
        <label className="row"><input type="checkbox" checked={settings.aiOptIn} onChange={(e) => updateSettings({ aiOptIn: e.target.checked })} /> I opt in to sending answers I choose to an AI provider for practice feedback</label>
        <div className="row">
          <button type="button" onClick={() => aiAvailable().then(setAi)}>Check local AI server</button>
          {ai !== null && <span className={`chip ${ai ? 'good' : 'warn'}`}>{ai ? 'Server running and configured' : 'Not available: see README'}</span>}
        </div>
        <p className="notice">AI feedback is practice feedback, not your professor’s grade. It can be wrong.</p>
      </section>
      )}

      <section className="card stack">
        <h2 style={{ marginTop: 0 }}>Your data</h2>
        <p>Stored only in this browser (localStorage): {counts.attempts} answers, {counts.mistakes} mistake entries, {counts.essays} essay drafts. Clearing browser data deletes it, so export a backup.</p>
        <div className="row">
          <button type="button" className="primary" onClick={doExport}>Export progress (JSON)</button>
          <label className="btn" htmlFor="import-file">Import progress…</label>
          <input id="import-file" ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} />
          <button type="button" onClick={doCopy}>Copy backup</button>
        </div>
        <details>
          <summary>Restore from a copied backup</summary>
          <label htmlFor="paste-backup" className="sr-only">Paste a copied backup</label>
          <textarea id="paste-backup" rows={4} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder="Paste a backup you copied earlier…" />
          <button type="button" onClick={doPaste} disabled={!pasted.trim()}>Restore pasted backup</button>
        </details>
        <details>
          <summary style={{ color: 'var(--bad)' }}>Reset all progress</summary>
          <p>This permanently deletes all answers, mistakes, drafts and mock results in this browser. Settings are kept. Type <strong>RESET</strong> to confirm.</p>
          <div className="row">
            <label htmlFor="reset-confirm" className="sr-only">Type RESET to confirm</label>
            <input id="reset-confirm" type="text" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
            <button type="button" className="danger" disabled={confirmText !== 'RESET'} onClick={() => { resetProgress(true); setConfirmText(''); setMsg({ kind: 'good', text: 'All progress was reset.' }); }}>Reset progress</button>
          </div>
        </details>
      </section>

      <section className="card prose">
        <h2 style={{ marginTop: 0 }}>How mastery and scheduling work</h2>
        <p>A term counts as <strong>mastered</strong> only when all of these are true:</p>
        <ol>
          <li>at least 3 correct answers in 3 different study sessions;</li>
          <li>at least one correct answer 20 or more hours after your first correct answer (delayed recall);</li>
          <li>your most recent answer was correct, and you made no error on it in the last 3 days.</li>
        </ol>
        <p><strong>Or prove it directly:</strong> in the <strong>Mastery Check</strong>, a term that you get right twice on the first try (typing the term from its definition, and picking its definition from four choices) is marked mastered right away. Any later wrong answer sends it back to learning.</p>
        <p><strong>Or mark it yourself:</strong> on the Mastery Check page, “Already know some terms?” lets you tick terms you know cold. Mastered terms still come up in random <strong>spot checks</strong> (in Cram Mode and the Mastery Check), and a miss sends them back to learning.</p>
        <p>Terms you have never answered are shown as <strong>not attempted</strong>, never as known. Anything else is <strong>learning</strong>.</p>
        <p><strong>Scheduling:</strong> a wrong answer brings the term back in about 10 minutes. Each correct answer pushes the next review further out (1 day, then roughly 2–3×). Correct answers given with low confidence grow at half speed and are reviewed sooner. Sessions prioritize: overdue items, repeatedly missed terms, low-confidence correct answers, new terms, then the rest. Recently seen questions are avoided, and a different question type is preferred.</p>
        <p><strong>Written work</strong> (short answer, essays, iconography) uses your self-score: 70% or more counts as correct for scheduling.</p>
      </section>
    </div>
  );
}
