import { countTaken, readMeds, readTaken, takenIds, toggleTaken } from '../meds';

const today = '2026-12-16';

describe('meds list', () => {
  it('keeps valid meds in time order and skips damaged ones', () => {
    expect(
      readMeds([
        { id: 'b', name: ' Evening meds ', time: 1260 },
        { id: 'a', name: 'Vitamin D', time: 480 },
        { id: 'c', name: '', time: 480 },
        { id: 'd', name: 'Iron', time: 1440 },
        'nonsense',
      ]),
    ).toEqual([
      { id: 'a', name: 'Vitamin D', time: 480 },
      { id: 'b', name: 'Evening meds', time: 1260 },
    ]);
    expect(readMeds(null)).toEqual([]);
  });
});

describe('taken today', () => {
  it('only counts ticks from today', () => {
    expect(takenIds({ date: today, ids: ['a'] }, today)).toEqual(['a']);
    expect(takenIds({ date: '2026-12-15', ids: ['a'] }, today)).toEqual([]);
    expect(takenIds(null, today)).toEqual([]);
  });

  it('ticks and unticks, starting fresh on a new day', () => {
    const first = toggleTaken({ date: '2026-12-15', ids: ['a', 'b'] }, today, 'a');
    expect(first).toEqual({ date: today, ids: ['a'] });
    expect(toggleTaken(first, today, 'a')).toEqual({ date: today, ids: [] });
  });

  it('reads saved ticks and ignores damaged ones', () => {
    expect(readTaken({ date: today, ids: ['a'] })).toEqual({ date: today, ids: ['a'] });
    expect(readTaken({ date: today, ids: [1] })).toBeNull();
    expect(readTaken({ date: 'today', ids: [] })).toBeNull();
    expect(readTaken(null)).toBeNull();
  });

  it('counts only meds that still exist', () => {
    const meds = [{ id: 'a', name: 'Vitamin D', time: 480 }];
    expect(countTaken(meds, ['a', 'gone'])).toBe(1);
  });
});
