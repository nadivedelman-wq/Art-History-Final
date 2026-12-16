import { ConfirmHost } from './ConfirmDialog';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { updateSettings, useStore } from '../lib/store';

export const NAV: { to: string; label: string; icon: string }[] = [
  { to: '/', label: 'Dashboard', icon: '⌂' },
  { to: '/vocabulary', label: 'Vocabulary', icon: '📖' },
  { to: '/reels', label: 'Quick Reels', icon: '▶' },
  { to: '/cram', label: 'Cram Mode', icon: '⚡' },
  { to: '/flashcards', label: 'Flashcards', icon: '🂠' },
  { to: '/mastery-check', label: 'Mastery Check', icon: '★' },
  { to: '/quiz', label: 'Multiple Choice', icon: '☑' },
  { to: '/word-bank', label: 'Word Bank', icon: '▭' },
  { to: '/short-answer', label: 'Short Answer', icon: '✎' },
  { to: '/key-artworks', label: 'Key Artworks', icon: '◆' },
  { to: '/library', label: 'Artwork Library', icon: '🏛' },
  { to: '/iconography', label: 'Iconography Lab', icon: '🔍' },
  { to: '/essay-prep', label: 'Essay Prep (final)', icon: '✍' },
  { to: '/religion', label: 'Religion Essay Guide', icon: '✡' },
  { to: '/essays', label: 'Essay Workshop', icon: '📝' },
  { to: '/mock-final', label: 'Mock Final', icon: '⏱' },
  { to: '/mistakes', label: 'Mistake Notebook', icon: '✗' },
  { to: '/settings', label: 'Settings & Data', icon: '⚙' },
  { to: '/audit', label: 'Content Audit', icon: '✓' },
];

function useApplyTheme() {
  const theme = useStore((s) => s.settings.theme);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq?.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    apply();
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [theme]);
  return theme;
}

export function Layout({ children }: { children: ReactNode }) {
  const theme = useApplyTheme();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const prevPath = useRef(loc.pathname);
  useEffect(() => {
    setOpen(false);
    // Move focus to the new page's content on navigation (not on first load, so Tab still reaches the skip link).
    if (prevPath.current === loc.pathname) return;
    prevPath.current = loc.pathname;
    document.getElementById('main')?.focus({ preventScroll: true });
    window.scrollTo?.(0, 0);
  }, [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const nextTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
  return (
    <div className="app">
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="topbar">
        <button type="button" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen((o) => !o)}>☰ Menu</button>
        <strong style={{ fontFamily: 'var(--font-serif)' }}>ARTH 110 Study Center</strong>
      </header>
      {open && <div className="backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}
      <nav id="sidebar" className={`sidebar${open ? ' open' : ''}`} aria-label="Main">
        <NavLink to="/" className="brand">
          ARTH 110 Study Center
          <small>Ancient Art History · Final Exam</small>
        </NavLink>
        <ul className="nav">
          {NAV.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} end={n.to === '/'}>
                <span className="nav-icon" aria-hidden="true">{n.icon}</span>
                {n.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="sidebar-footer">
          <button type="button" onClick={() => updateSettings({ theme: nextTheme })} aria-label={`Theme: ${theme}. Switch to ${nextTheme}`}>
            Theme: {theme === 'dark' ? 'Dark' : theme === 'light' ? 'Light' : 'System'}
          </button>
          <p className="muted" style={{ fontSize: '0.75rem' }}>Progress is saved in this browser only. Export a backup from Settings.</p>
        </div>
      </nav>
      <main id="main" className="main" tabIndex={-1}>
        {children}
      </main>
      <ConfirmHost />
    </div>
  );
}
