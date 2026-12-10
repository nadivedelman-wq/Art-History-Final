import { useEffect, useRef, useSyncExternalStore } from 'react';

/**
 * In-page replacement for window.confirm(), which some hosts (for example a
 * sandboxed frame) refuse silently. askConfirm() resolves true or false.
 */
type Pending = { message: string; resolve: (ok: boolean) => void } | null;
let pending: Pending = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function askConfirm(message: string): Promise<boolean> {
  pending?.resolve(false);
  return new Promise((resolve) => { pending = { message, resolve }; emit(); });
}

function close(ok: boolean) {
  const p = pending;
  pending = null;
  emit();
  p?.resolve(ok);
}

export function ConfirmHost() {
  const p = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => pending, () => null);
  const okRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!p) return;
    const back = document.activeElement as HTMLElement | null;
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(false); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); back?.focus?.(); };
  }, [p]);
  if (!p) return null;
  return (
    <div className="confirm-backdrop" onClick={() => close(false)}>
      <div className="card confirm-box" role="alertdialog" aria-modal="true" aria-labelledby="confirm-msg" onClick={(e) => e.stopPropagation()}>
        <p id="confirm-msg" style={{ marginTop: 0 }}>{p.message}</p>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => close(false)}>Cancel</button>
          <button type="button" className="primary" ref={okRef} onClick={() => close(true)}>OK</button>
        </div>
      </div>
    </div>
  );
}
