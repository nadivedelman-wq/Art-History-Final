import { DEFAULT_MOCK, iconRequired, upgradeMock, type MockInProgress } from '../lib/mock';

describe('mock final iconography choice', () => {
  it('defaults to analyzing 2 of 5 works', () => {
    expect(DEFAULT_MOCK.icon).toBe(2);
    expect(DEFAULT_MOCK.iconChoices).toBe(5);
  });

  it('loads an exam saved in the old single-work format', () => {
    const old = { config: { ...DEFAULT_MOCK, icon: 1 }, iconId: 'u-tetrarchs', iconAnswers: { observe: 'four figures' } } as unknown as MockInProgress;
    const m = upgradeMock(old);
    expect(m.iconOptions).toEqual(['u-tetrarchs']);
    expect(m.iconChosen).toEqual(['u-tetrarchs']);
    expect(m.iconWork['u-tetrarchs'].observe).toBe('four figures');
    expect(iconRequired(m)).toBe(1);
  });

  it('never requires more works than were offered', () => {
    const m = { config: { ...DEFAULT_MOCK, icon: 2 }, iconOptions: ['a'], iconChosen: [], iconWork: {} } as unknown as MockInProgress;
    expect(iconRequired(m)).toBe(1);
  });
});
