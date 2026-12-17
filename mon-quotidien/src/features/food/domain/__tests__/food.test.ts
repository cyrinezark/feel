import {
  addEntry,
  addExtra,
  addItem,
  bought,
  changeWater,
  dayTotals,
  EMPTY_LOG,
  EMPTY_PANTRY,
  groceryList,
  mealsOn,
  nextStock,
  rankIdeas,
  readLog,
  readPantry,
  recentFoods,
  removeEntry,
  removeItem,
  setGoals,
  share,
  tapItem,
  toggleMeal,
  type MealIdea,
  type Pantry,
} from '../food';

const today = '2026-12-16';

describe('what was eaten today (spec 009)', () => {
  it('adds up energy, protein and water for the day only', () => {
    let log = addEntry(EMPTY_LOG, { id: 'a', name: 'Omelette', kcal: 320, protein: 21 }, today);
    log = addEntry(log, { id: 'b', name: 'Skyr', kcal: 110, protein: 17.6 }, today);
    log = addEntry(log, { id: 'c', name: 'Pasta', kcal: 600, protein: 20 }, '2026-12-15');
    log = changeWater(changeWater(log, today, 1), today, 1);
    expect(dayTotals(log, today)).toEqual({ kcal: 430, protein: 39, water: 2 });
  });

  it('ignores an empty name and keeps numbers sane', () => {
    expect(addEntry(EMPTY_LOG, { id: 'x', name: ' ', kcal: 1, protein: 1 }, today)).toBe(EMPTY_LOG);
    const log = addEntry(
      EMPTY_LOG,
      { id: 'x', name: 'Odd', kcal: -50, protein: Number.NaN },
      today,
    );
    expect(log.entries[0]).toMatchObject({ kcal: 0, protein: 0 });
  });

  it('forgets entries after 90 days', () => {
    const old = addEntry(EMPTY_LOG, { id: 'o', name: 'Old', kcal: 1, protein: 1 }, '2026-09-01');
    expect(
      addEntry(old, { id: 'n', name: 'New', kcal: 1, protein: 1 }, today).entries.map((e) => e.id),
    ).toEqual(['n']);
  });

  it('removes an entry and never lets water go below zero', () => {
    const log = addEntry(EMPTY_LOG, { id: 'a', name: 'A', kcal: 1, protein: 1 }, today);
    expect(removeEntry(log, 'a').entries).toEqual([]);
    expect(dayTotals(changeWater(EMPTY_LOG, today, -1), today).water).toBe(0);
  });

  it('measures progress only against goals the person set', () => {
    expect(share(950, 1900)).toBe(0.5);
    expect(share(2500, 1900)).toBe(1);
    expect(share(500, null)).toBe(0);
    expect(setGoals(EMPTY_LOG, { kcal: 0, protein: 90, water: 0 }).goals).toEqual({
      kcal: null,
      protein: 90,
      water: 8,
    });
  });

  it('offers recent foods once each, newest first', () => {
    let log = addEntry(EMPTY_LOG, { id: '1', name: 'Skyr', kcal: 110, protein: 17 }, '2026-12-14');
    log = addEntry(log, { id: '2', name: 'Omelette', kcal: 320, protein: 21 }, '2026-12-15');
    log = addEntry(log, { id: '3', name: 'skyr', kcal: 110, protein: 17 }, today);
    expect(recentFoods(log).map((e) => e.name)).toEqual(['skyr', 'Omelette']);
  });
});

describe('pantry and the grocery list', () => {
  let pantry: Pantry = EMPTY_PANTRY;
  beforeEach(() => {
    pantry = addItem(addItem(addItem(EMPTY_PANTRY, 'e', 'Eggs'), 'r', 'Rice'), 'm', 'Milk');
  });

  it('one tap: have → running low → used up → have', () => {
    expect(nextStock('have')).toBe('low');
    expect(nextStock('low')).toBe('out');
    expect(nextStock('out')).toBe('have');
  });

  it('does not add the same thing twice', () => {
    expect(addItem(pantry, 'x', ' eggs ').items).toHaveLength(3);
  });

  it('builds the list by itself: used up, then running low, then added by hand', () => {
    let p = tapItem(tapItem(pantry, 'e'), 'e'); // eggs used up
    p = tapItem(p, 'r'); // rice running low
    p = addExtra(p, 'b', 'Bananas');
    expect(groceryList(p)).toEqual([
      { id: 'e', name: 'Eggs', why: 'out' },
      { id: 'r', name: 'Rice', why: 'low' },
      { id: 'b', name: 'Bananas', why: 'added' },
    ]);
  });

  it('adding to the list something already at home marks it used up', () => {
    const p = addExtra(pantry, 'x', 'milk');
    expect(p.extras).toEqual([]);
    expect(groceryList(p)).toEqual([{ id: 'm', name: 'Milk', why: 'out' }]);
  });

  it('bought: back home, and added things join the pantry', () => {
    let p = addExtra(tapItem(tapItem(pantry, 'e'), 'e'), 'b', 'Bananas');
    p = bought(bought(p, 'e'), 'b');
    expect(groceryList(p)).toEqual([]);
    expect(p.items.map((i) => `${i.name}:${i.stock}`)).toEqual([
      'Eggs:have',
      'Rice:have',
      'Milk:have',
      'Bananas:have',
    ]);
  });

  it('removes from pantry or list', () => {
    expect(removeItem(pantry, 'e').items.map((i) => i.id)).toEqual(['r', 'm']);
  });
});

describe('meal ideas from what is at home', () => {
  const ideas: MealIdea[] = [
    {
      name: 'Omelette',
      needs: [
        ['egg', 'oeuf'],
        ['cheese', 'fromage'],
      ],
      protein: 25,
      minutes: 10,
    },
    {
      name: 'Rice bowl',
      needs: [
        ['rice', 'riz'],
        ['egg', 'oeuf'],
        ['spinach', 'épinard'],
      ],
      protein: 18,
      minutes: 20,
    },
    { name: 'Lentil soup', needs: [['lentil', 'lentille']], protein: 18, minutes: 30 },
    { name: 'Yogurt', needs: [['yogurt', 'skyr']], protein: 15, minutes: 2 },
  ];

  it('puts the most complete ideas first and skips ones with nothing at home', () => {
    const p = addItem(
      addItem(addItem(EMPTY_PANTRY, 'o', 'Oeufs'), 'f', 'Fromage râpé'),
      'r',
      'Riz',
    );
    const ranked = rankIdeas(ideas, p, 40);
    expect(ranked.map((r) => [r.idea.name, r.have, r.of])).toEqual([
      ['Omelette', 2, 2],
      ['Rice bowl', 2, 3],
    ]);
  });

  it('does not count what is used up', () => {
    const p = tapItem(tapItem(addItem(EMPTY_PANTRY, 'l', 'Lentilles'), 'l'), 'l');
    expect(rankIdeas(ideas, p, 0)).toEqual([]);
  });

  it('prefers protein when some is still missing today', () => {
    const p = addItem(addItem(EMPTY_PANTRY, 'l', 'Lentils'), 's', 'Skyr');
    expect(rankIdeas(ideas, p, 30).map((r) => r.idea.name)).toEqual(['Lentil soup', 'Yogurt']);
    expect(rankIdeas(ideas, p, 0).map((r) => r.idea.name)).toEqual(['Yogurt', 'Lentil soup']);
  });
});

describe('reading saved data', () => {
  it('keeps what is valid', () => {
    const log = readLog({
      entries: [{ id: 'a', date: today, name: 'A', kcal: 1, protein: 2 }, { id: 'b' }],
      water: { [today]: 3, nope: 2 },
      goals: { kcal: 1900, protein: 'x' },
    });
    expect(log).toEqual({
      entries: [{ id: 'a', date: today, name: 'A', kcal: 1, protein: 2 }],
      water: { [today]: 3 },
      meals: {},
      goals: { kcal: 1900, protein: null, water: 8 },
    });
    expect(readLog(null)).toEqual(EMPTY_LOG);
    expect(
      readPantry({
        items: [{ id: 'a', name: 'A', stock: 'weird' }, 3],
        extras: [{ id: 'b', name: 'B' }],
      }),
    ).toEqual({
      items: [{ id: 'a', name: 'A', stock: 'have' }],
      extras: [{ id: 'b', name: 'B' }],
    });
  });
});

describe('light mode: did I eat? (spec 033)', () => {
  const day = '2026-12-16';
  it('ticks and unticks meals, kept in order', () => {
    let log = toggleMeal(EMPTY_LOG, day, 'dinner');
    log = toggleMeal(log, day, 'breakfast');
    expect(mealsOn(log, day)).toEqual(['breakfast', 'dinner']);
    expect(mealsOn(toggleMeal(log, day, 'dinner'), day)).toEqual(['breakfast']);
    expect(mealsOn(log, '2026-12-17')).toEqual([]);
  });

  it('forgets days older than 90 days', () => {
    const old = toggleMeal(EMPTY_LOG, '2026-08-01', 'lunch');
    expect(toggleMeal(old, day, 'lunch').meals).toEqual({ [day]: ['lunch'] });
  });

  it('reads saved meals and drops damaged ones', () => {
    const log = readLog({
      meals: { [day]: ['lunch', 'brunch'], nope: ['lunch'], '2026-12-15': [] },
    });
    expect(log.meals).toEqual({ [day]: ['lunch'] });
  });
});

describe('reading damaged food data', () => {
  it('drops broken entries and water, and keeps a sane water goal', () => {
    const log = readLog({
      entries: [
        { id: 'a', date: '2026-12-16', name: 'A', kcal: 'x', protein: 1 },
        { id: 'b', date: 'bad', name: 'B', kcal: 1, protein: 1 },
        { name: 'no id' },
      ],
      water: { '2026-12-16': 'x', bad: 2 },
      goals: { water: 0 },
    });
    expect(log.entries).toEqual([]);
    expect(log.water).toEqual({});
    expect(log.goals.water).toBe(8);
    expect(readLog({ entries: 'x', water: 'x', meals: 'x' }).meals).toEqual({});
  });
});
