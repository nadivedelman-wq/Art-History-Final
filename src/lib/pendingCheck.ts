/**
 * A Mastery Check scheduled from Cram Mode: which terms, and when it unlocks.
 * Kept in localStorage so the countdown survives leaving the page or a reload.
 */
export const CHECK_DELAY_MS = 3 * 60 * 1000;
const KEY = 'arth110-study-center:pending-check';

export interface PendingCheck { termIds: string[]; readyAt: number }

export function loadPendingCheck(): PendingCheck | null {
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? 'null');
    return v && Array.isArray(v.termIds) && typeof v.readyAt === 'number' ? v : null;
  } catch { return null; }
}

export function savePendingCheck(p: PendingCheck | null) {
  try {
    if (p) globalThis.localStorage?.setItem(KEY, JSON.stringify(p));
    else globalThis.localStorage?.removeItem(KEY);
  } catch { /* storage unavailable: the countdown still works while the page stays open */ }
}

/** Adds terms to the scheduled check; each new scheduling restarts the 3-minute countdown. */
export function scheduleCheck(prev: PendingCheck | null, termIds: string[], now = Date.now()): PendingCheck {
  const ids = [...new Set([...(prev?.termIds ?? []), ...termIds])];
  return { termIds: ids, readyAt: now + CHECK_DELAY_MS };
}
