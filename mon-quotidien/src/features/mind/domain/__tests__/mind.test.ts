import {
  addMoment,
  crisisDaysInARow,
  EMPTY_MIND,
  helpedMost,
  momentsOn,
  needsHelpLines,
  readMind,
  removeMoment,
  setHelped,
  suggestSkills,
  summarize,
  weekLevels,
  type MindData,
  type Moment,
} from '../mind';

const today = '2026-12-16';
let n = 0;
const moment = (
  date: string,
  level: number,
  kinds: Moment['kinds'],
  helped: Moment['helped'] = [],
  minute = 600,
): Moment => ({
  id: `m${++n}`,
  date,
  minute,
  kinds,
  level,
  note: '',
  helped,
});
const data = (...moments: Moment[]): MindData => ({ moments });

describe('logging a moment (spec 007)', () => {
  it('keeps the level between 1 and 10, the note short, no duplicates', () => {
    const d = addMoment(EMPTY_MIND, {
      id: 'a',
      date: today,
      minute: 615,
      kinds: ['anxiety', 'anxiety'],
      level: 14,
      note: `  ${'x'.repeat(600)} `,
      helped: ['breathing', 'breathing'],
    });
    expect(d.moments[0]).toMatchObject({ level: 10, kinds: ['anxiety'], helped: ['breathing'] });
    expect(d.moments[0]?.note).toHaveLength(500);
  });

  it('needs at least one kind', () => {
    expect(
      addMoment(EMPTY_MIND, {
        id: 'a',
        date: today,
        minute: 0,
        kinds: [],
        level: 5,
        note: '',
        helped: [],
      }),
    ).toBe(EMPTY_MIND);
  });

  it('can be removed, and what helped can be added later', () => {
    const d = data(moment(today, 5, ['crying']));
    const id = d.moments[0]!.id;
    expect(setHelped(d, id, ['selfSoothe']).moments[0]?.helped).toEqual(['selfSoothe']);
    expect(removeMoment(d, id)).toEqual(EMPTY_MIND);
  });
});

describe('safety first', () => {
  it('shows help lines first after a crisis or a very strong moment', () => {
    expect(needsHelpLines({ kinds: ['crisis'], level: 3 })).toBe(true);
    expect(needsHelpLines({ kinds: ['anxiety'], level: 8 })).toBe(true);
    expect(needsHelpLines({ kinds: ['anxiety'], level: 7 })).toBe(false);
  });

  it('counts crisis days in a row, gently', () => {
    const d = data(
      moment('2026-12-14', 9, ['crisis']),
      moment('2026-12-15', 8, ['crisis']),
      moment(today, 9, ['crisis']),
    );
    expect(crisisDaysInARow(d, today)).toBe(3);
    expect(crisisDaysInARow(data(moment('2026-12-14', 9, ['crisis'])), today)).toBe(0);
  });
});

describe('skills to try', () => {
  it('calms the body first when it is very strong', () => {
    expect(suggestSkills(['conflict'], 9).slice(0, 3)).toEqual(['tipp', 'stop', 'breathing']);
  });

  it('fits what happened when it is lighter', () => {
    expect(suggestSkills(['conflict'], 4)).toEqual(['stop', 'dearMan', 'checkFacts']);
    expect(suggestSkills(['anxiety'], 4)[0]).toBe('breathing');
    expect(suggestSkills([], 3)).toEqual(['breathing', 'wiseMind']);
  });

  it('puts first what helped before at a similar moment', () => {
    const history = [
      moment('2026-12-10', 5, ['anxiety'], ['selfSoothe']),
      moment('2026-12-11', 5, ['anxiety'], ['selfSoothe']),
    ];
    expect(suggestSkills(['anxiety'], 4, history)[0]).toBe('selfSoothe');
  });
});

describe('looking back', () => {
  it('lists a day in time order and finds the strongest', () => {
    const d = data(
      moment(today, 6, ['anger'], [], 900),
      moment(today, 9, ['crisis'], [], 480),
      moment('2026-12-15', 2, ['good']),
    );
    const list = momentsOn(d, today);
    expect(list.map((m) => m.minute)).toEqual([480, 900]);
    expect(summarize(list)).toMatchObject({ count: 2, strongest: { level: 9 } });
    expect(summarize([])).toEqual({ count: 0, strongest: null });
  });

  it('shows the strongest hard moment of each of the last 7 days', () => {
    const d = data(
      moment('2026-12-10', 4, ['anxiety']),
      moment(today, 7, ['crying']),
      moment(today, 9, ['good']),
    );
    const week = weekLevels(d, today);
    expect(week).toHaveLength(7);
    expect(week[0]).toEqual({ date: '2026-12-10', level: 4 });
    expect(week[6]).toEqual({ date: today, level: 7 });
    expect(week[3]?.level).toBe(0);
  });

  it('remembers what helped most this month', () => {
    const d = data(
      moment(today, 5, ['anxiety'], ['breathing', 'selfSoothe']),
      moment('2026-12-12', 5, ['anxiety'], ['breathing']),
      moment('2026-10-01', 5, ['anxiety'], ['tipp']),
    );
    expect(helpedMost(d, today)).toEqual([
      { skill: 'breathing', times: 2 },
      { skill: 'selfSoothe', times: 1 },
    ]);
  });

  it('reads saved data defensively', () => {
    const saved = {
      moments: [
        {
          id: 'a',
          date: today,
          minute: 60,
          kinds: ['anxiety', 'weird'],
          level: 12,
          note: 3,
          helped: ['tipp', 'x'],
        },
        { id: 'b', date: today, minute: 60, kinds: ['weird'], level: 3 },
        'nope',
      ],
    };
    expect(readMind(saved)).toEqual({
      moments: [
        {
          id: 'a',
          date: today,
          minute: 60,
          kinds: ['anxiety'],
          level: 10,
          note: '',
          helped: ['tipp'],
        },
      ],
    });
    expect(readMind(null)).toEqual(EMPTY_MIND);
  });
});

describe('reading damaged moments', () => {
  it('keeps what is usable and drops the rest', () => {
    const data = readMind({
      moments: [
        {
          id: 'a',
          date: '2026-12-16',
          minute: 600,
          kinds: ['anxiety', 'x'],
          level: 14,
          helped: ['tipp', 'y'],
        },
        { id: 'b', date: '2026-12-16', minute: 600, kinds: ['nope'], level: 3 },
        { id: 'c', date: 'bad', minute: 600, kinds: ['anxiety'], level: 3 },
        { id: 'd', date: '2026-12-16', kinds: ['anxiety'], level: 3 },
        'nope',
      ],
    });
    expect(data.moments).toEqual([
      {
        id: 'a',
        date: '2026-12-16',
        minute: 600,
        kinds: ['anxiety'],
        level: 10,
        note: '',
        helped: ['tipp'],
      },
    ]);
    expect(readMind(null).moments).toEqual([]);
    expect(readMind({ moments: 'x' }).moments).toEqual([]);
  });
});
