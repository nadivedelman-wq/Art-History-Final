import { CHECK_DELAY_MS, loadPendingCheck, savePendingCheck, scheduleCheck } from '../lib/pendingCheck';

describe('3-minute mastery check timer', () => {
  it('unlocks exactly 3 minutes after scheduling and merges terms', () => {
    const p1 = scheduleCheck(null, ['ashlar', 'fibula'], 1000);
    expect(CHECK_DELAY_MS).toBe(180_000);
    expect(p1.readyAt).toBe(181_000);
    const p2 = scheduleCheck(p1, ['fibula', 'cella'], 5000);
    expect(p2.termIds).toEqual(['ashlar', 'fibula', 'cella']);
    expect(p2.readyAt).toBe(185_000);
  });

  it('survives a reload via localStorage and can be cleared', () => {
    savePendingCheck({ termIds: ['ashlar'], readyAt: 42 });
    expect(loadPendingCheck()).toEqual({ termIds: ['ashlar'], readyAt: 42 });
    savePendingCheck(null);
    expect(loadPendingCheck()).toBeNull();
  });
});
