import {
  addChore,
  doneThisWeek,
  dueDate,
  dueToday,
  EMPTY_HOME,
  iconFor,
  markDone,
  MAX_PER_DAY,
  nextUp,
  planWeek,
  progress,
  readHome,
  removeChore,
  snooze,
  streak,
  type Chore,
  type HomeData,
} from '../chores';

const today = '2026-12-16';
const chore = (
  id: string,
  everyDays: number,
  lastDone: string | null,
  extra: Partial<Chore> = {},
): Chore => ({
  id,
  name: id,
  icon: 'home',
  everyDays,
  lastDone,
  snoozedUntil: null,
  created: '2026-12-01',
  ...extra,
});

describe('chores that come back (spec 017)', () => {
  it('picks a picture from the name, in English or French', () => {
    expect(iconFor('Laundry')).toBe('shirt');
    expect(iconFor('Changer les draps')).toBe('moon');
    expect(iconFor('Sortir les poubelles')).toBe('bin');
    expect(iconFor('Water the plants')).toBe('leaf');
    expect(iconFor('Call the plumber')).toBe('home');
  });

  it('is due every N days after it was last done; never done means due now', () => {
    expect(dueDate(chore('a', 4, '2026-12-14'))).toBe('2026-12-18');
    expect(dueDate(chore('b', 7, null))).toBe('2026-12-01');
  });

  it('lists what is due today, the longest waiting first', () => {
    const list = [
      chore('late', 3, '2026-12-10'),
      chore('fresh', 7, '2026-12-15'),
      chore('now', 2, '2026-12-14'),
    ];
    expect(dueToday(list, today).map((c) => c.id)).toEqual(['late', 'now']);
  });

  it('"Later" moves it to tomorrow without any mark', () => {
    const data: HomeData = { chores: [chore('a', 3, '2026-12-10')], log: [] };
    const later = snooze(data, 'a', today);
    expect(dueToday(later.chores, today)).toEqual([]);
    expect(dueToday(later.chores, '2026-12-17').map((c) => c.id)).toEqual(['a']);
  });

  it('marking done restarts the count and is remembered for the week', () => {
    const data: HomeData = {
      chores: [chore('a', 3, '2026-12-10', { snoozedUntil: '2026-12-17' })],
      log: [],
    };
    const done = markDone(data, 'a', today);
    expect(done.chores[0]).toMatchObject({ lastDone: today, snoozedUntil: null });
    expect(dueDate(done.chores[0]!)).toBe('2026-12-19');
    expect(doneThisWeek(done, today)).toBe(1);
  });

  it('shows how far along the interval it is', () => {
    expect(progress(chore('a', 4, '2026-12-14'), today)).toBe(0.5);
    expect(progress(chore('a', 4, '2026-12-01'), today)).toBe(1);
    expect(progress(chore('a', 4, null), today)).toBe(1);
  });

  it('counts days in a row', () => {
    const log = ['2026-12-13', '2026-12-14', '2026-12-15'].map((date) => ({
      choreId: 'tidy',
      date,
    }));
    expect(streak({ chores: [], log }, 'tidy', today)).toBe(3);
    expect(
      streak({ chores: [], log: [...log, { choreId: 'tidy', date: today }] }, 'tidy', today),
    ).toBe(4);
    expect(streak({ chores: [], log: log.slice(0, 2) }, 'tidy', today)).toBe(0);
  });
});

describe('adding and removing', () => {
  it('adds a chore with a clean name and a sane interval', () => {
    const data = addChore(EMPTY_HOME, { id: 'x', name: '  Laundry ', everyDays: 4 }, today);
    expect(data.chores).toEqual([
      {
        id: 'x',
        name: 'Laundry',
        icon: 'shirt',
        everyDays: 4,
        lastDone: null,
        snoozedUntil: null,
        created: today,
      },
    ]);
    expect(addChore(EMPTY_HOME, { id: 'y', name: '  ', everyDays: 4 }, today)).toBe(EMPTY_HOME);
    expect(
      addChore(EMPTY_HOME, { id: 'z', name: 'Z', everyDays: 0 }, today).chores[0]?.everyDays,
    ).toBe(1);
  });

  it('removes a chore and its history', () => {
    const data = markDone({ chores: [chore('a', 3, null)], log: [] }, 'a', today);
    expect(removeChore(data, 'a')).toEqual(EMPTY_HOME);
  });
});

describe('the week plan', () => {
  it('never puts more than 2 chores on a day: the rest slides to the next free day', () => {
    const list = ['a', 'b', 'c', 'd'].map((id) => chore(id, 14, '2026-12-02'));
    const plan = planWeek(list, today);
    expect(plan).toHaveLength(7);
    expect(plan[0]?.chores.map((c) => c.id)).toEqual(['a', 'b']);
    expect(plan[1]?.chores.map((c) => c.id)).toEqual(['c', 'd']);
    expect(plan.every((d) => d.chores.length <= MAX_PER_DAY)).toBe(true);
  });

  it('repeats short chores inside the week and leaves daily ones out', () => {
    const plan = planWeek(
      [chore('laundry', 3, '2026-12-15'), chore('tidy', 1, '2026-12-15')],
      today,
    );
    expect(plan.flatMap((d) => d.chores.map((c) => `${d.date}:${c.id}`))).toEqual([
      '2026-12-18:laundry',
      '2026-12-21:laundry',
    ]);
  });

  it('says what comes next', () => {
    expect(nextUp([chore('sheets', 14, '2026-12-04')], today)?.date).toBe('2026-12-18');
    expect(nextUp([], today)).toBeNull();
  });
});

describe('reading saved data', () => {
  it('keeps good chores and drops broken ones', () => {
    const saved = {
      chores: [chore('a', 3, null), { id: 'bad' }, { ...chore('b', 0, null) }],
      log: [
        { choreId: 'a', date: today },
        { choreId: 'a', date: 'nope' },
      ],
    };
    expect(readHome(saved)).toEqual({
      chores: [chore('a', 3, null)],
      log: [{ choreId: 'a', date: today }],
    });
    expect(readHome('x')).toEqual(EMPTY_HOME);
  });
});
