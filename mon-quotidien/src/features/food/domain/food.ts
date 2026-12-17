import { addDays, isIsoDate, type IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';

/**
 * Food (spec 009): what was eaten today against the person's own goals, water, the pantry and
 * the grocery list it feeds. Pure. Never about weight; goals are optional.
 */

export interface FoodEntry {
  id: string;
  date: IsoDate;
  name: string;
  kcal: number;
  /** Grams. */
  protein: number;
}

export interface FoodGoals {
  kcal: number | null;
  protein: number | null;
  /** Glasses a day. */
  water: number;
}

/** Light mode (spec 033): "did I eat?", one tap per meal, no numbers. */
export const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type Meal = (typeof MEALS)[number];

export interface FoodLog {
  entries: FoodEntry[];
  water: Record<IsoDate, number>;
  /** Meals ticked in light mode, per day. */
  meals: Record<IsoDate, Meal[]>;
  goals: FoodGoals;
}

export const EMPTY_LOG: FoodLog = {
  entries: [],
  water: {},
  meals: {},
  goals: { kcal: null, protein: null, water: 8 },
};

/** Entries are kept for 90 days. */
const KEEP_DAYS = 90;

export interface DayTotals {
  kcal: number;
  protein: number;
  water: number;
}

export function dayTotals(log: FoodLog, date: IsoDate): DayTotals {
  const today = log.entries.filter((e) => e.date === date);
  return {
    kcal: today.reduce((s, e) => s + e.kcal, 0),
    protein: today.reduce((s, e) => s + e.protein, 0),
    water: log.water[date] ?? 0,
  };
}

/** Share of a goal reached, 0–1; 0 without a goal. */
export function share(value: number, goal: number | null): number {
  if (!goal || goal <= 0) return 0;
  return Math.min(1, Math.max(0, value / goal));
}

const clean = (n: number, max: number) =>
  Math.min(max, Math.max(0, Math.round(Number.isFinite(n) ? n : 0)));

export function addEntry(
  log: FoodLog,
  input: { id: string; name: string; kcal: number; protein: number },
  date: IsoDate,
): FoodLog {
  const name = input.name.trim().slice(0, 60);
  if (!name) return log;
  const oldest = addDays(date, -KEEP_DAYS);
  return {
    ...log,
    entries: [
      ...log.entries.filter((e) => e.date >= oldest),
      {
        id: input.id,
        date,
        name,
        kcal: clean(input.kcal, 5000),
        protein: clean(input.protein, 500),
      },
    ],
  };
}

export function removeEntry(log: FoodLog, id: string): FoodLog {
  return { ...log, entries: log.entries.filter((e) => e.id !== id) };
}

/** Meals ticked on a day, in the usual order. */
export function mealsOn(log: FoodLog, date: IsoDate): Meal[] {
  return MEALS.filter((m) => (log.meals[date] ?? []).includes(m));
}

/** Ticks or unticks a meal; days older than KEEP_DAYS are dropped. */
export function toggleMeal(log: FoodLog, date: IsoDate, meal: Meal): FoodLog {
  const now = mealsOn(log, date);
  const next = now.includes(meal)
    ? now.filter((m) => m !== meal)
    : MEALS.filter((m) => m === meal || now.includes(m));
  const oldest = addDays(date, -KEEP_DAYS);
  const meals: Record<IsoDate, Meal[]> = {};
  for (const [d, list] of Object.entries(log.meals)) if (d >= oldest && d !== date) meals[d] = list;
  if (next.length > 0) meals[date] = next;
  return { ...log, meals };
}

export function changeWater(log: FoodLog, date: IsoDate, by: number): FoodLog {
  return { ...log, water: { ...log.water, [date]: clean((log.water[date] ?? 0) + by, 30) } };
}

export function setGoals(log: FoodLog, goals: FoodGoals): FoodLog {
  const goal = (n: number | null, max: number) => (n === null || n <= 0 ? null : clean(n, max));
  return {
    ...log,
    goals: {
      kcal: goal(goals.kcal, 6000),
      protein: goal(goals.protein, 400),
      water: clean(goals.water, 30) || 8,
    },
  };
}

/** Foods eaten before, newest first, one per name: to add again in one tap. */
export function recentFoods(log: FoodLog, limit = 8): FoodEntry[] {
  const seen = new Set<string>();
  const list: FoodEntry[] = [];
  for (const e of [...log.entries].reverse()) {
    const key = e.name.toLocaleLowerCase('fr');
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(e);
    if (list.length === limit) break;
  }
  return list;
}

// ---- pantry and groceries ----

export type Stock = 'have' | 'low' | 'out';

export interface PantryItem {
  id: string;
  name: string;
  stock: Stock;
}

export interface Pantry {
  items: PantryItem[];
  /** Things to buy that are not in the pantry. */
  extras: { id: string; name: string }[];
}

export const EMPTY_PANTRY: Pantry = { items: [], extras: [] };

/** One tap: have → running low → used up → have. */
export function nextStock(stock: Stock): Stock {
  return stock === 'have' ? 'low' : stock === 'low' ? 'out' : 'have';
}

export function tapItem(pantry: Pantry, id: string): Pantry {
  return {
    ...pantry,
    items: pantry.items.map((i) => (i.id === id ? { ...i, stock: nextStock(i.stock) } : i)),
  };
}

const sameName = (a: string, b: string) =>
  a.trim().toLocaleLowerCase('fr') === b.trim().toLocaleLowerCase('fr');

export function addItem(pantry: Pantry, id: string, name: string): Pantry {
  const clean = name.trim().slice(0, 40);
  if (!clean || pantry.items.some((i) => sameName(i.name, clean))) return pantry;
  return { ...pantry, items: [...pantry.items, { id, name: clean, stock: 'have' }] };
}

export function removeItem(pantry: Pantry, id: string): Pantry {
  return {
    items: pantry.items.filter((i) => i.id !== id),
    extras: pantry.extras.filter((e) => e.id !== id),
  };
}

export function addExtra(pantry: Pantry, id: string, name: string): Pantry {
  const clean = name.trim().slice(0, 40);
  if (!clean) return pantry;
  const inPantry = pantry.items.find((i) => sameName(i.name, clean));
  // Already in the pantry: mark it used up, so it shows on the list once.
  if (inPantry) {
    return {
      ...pantry,
      items: pantry.items.map((i) => (i === inPantry ? { ...i, stock: 'out' } : i)),
    };
  }
  if (pantry.extras.some((e) => sameName(e.name, clean))) return pantry;
  return { ...pantry, extras: [...pantry.extras, { id, name: clean }] };
}

export interface GroceryLine {
  id: string;
  name: string;
  why: 'out' | 'low' | 'added';
}

/** The list builds itself: used up first, then running low, then what was added by hand. */
export function groceryList(pantry: Pantry): GroceryLine[] {
  const from = (stock: Stock) =>
    pantry.items
      .filter((i) => i.stock === stock)
      .map((i): GroceryLine => ({ id: i.id, name: i.name, why: stock === 'out' ? 'out' : 'low' }));
  return [
    ...from('out'),
    ...from('low'),
    ...pantry.extras.map((e): GroceryLine => ({ ...e, why: 'added' })),
  ];
}

/** Bought: back in the pantry as "have" (an added thing joins the pantry). */
export function bought(pantry: Pantry, id: string): Pantry {
  const extra = pantry.extras.find((e) => e.id === id);
  if (extra) {
    return {
      items: [...pantry.items, { id: extra.id, name: extra.name, stock: 'have' }],
      extras: pantry.extras.filter((e) => e !== extra),
    };
  }
  return { ...pantry, items: pantry.items.map((i) => (i.id === id ? { ...i, stock: 'have' } : i)) };
}

// ---- meal ideas ----

export interface MealIdea {
  name: string;
  /** Words to find in pantry names (any language). Each inner list is one ingredient. */
  needs: string[][];
  /** Rough protein, grams. */
  protein: number;
  minutes: number;
}

export interface RankedIdea {
  idea: MealIdea;
  have: number;
  of: number;
}

/**
 * Ideas that use what is at home ("have" or "low"), the most complete first; when protein is
 * still missing today, protein-rich ideas go first among equals.
 */
export function rankIdeas(
  ideas: readonly MealIdea[],
  pantry: Pantry,
  proteinLeft: number,
  limit = 3,
): RankedIdea[] {
  const home = pantry.items
    .filter((i) => i.stock !== 'out')
    .map((i) => i.name.toLocaleLowerCase('fr'));
  const ranked = ideas.map((idea) => ({
    idea,
    have: idea.needs.filter((words) => words.some((w) => home.some((h) => h.includes(w)))).length,
    of: idea.needs.length,
  }));
  return ranked
    .filter((r) => r.have > 0)
    .sort(
      (a, b) =>
        b.have / b.of - a.have / a.of ||
        (proteinLeft > 0 ? b.idea.protein - a.idea.protein : 0) ||
        a.idea.minutes - b.idea.minutes,
    )
    .slice(0, limit);
}

// ---- reading what was saved ----

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function readLog(value: unknown): FoodLog {
  if (!isRecord(value)) return EMPTY_LOG;
  const entries = Array.isArray(value.entries)
    ? value.entries.flatMap((e): FoodEntry[] => {
        if (!isRecord(e) || typeof e.id !== 'string' || typeof e.name !== 'string') return [];
        if (typeof e.date !== 'string' || !isIsoDate(e.date) || !num(e.kcal) || !num(e.protein))
          return [];
        return [{ id: e.id, date: e.date, name: e.name, kcal: e.kcal, protein: e.protein }];
      })
    : [];
  const water: Record<IsoDate, number> = {};
  if (isRecord(value.water)) {
    for (const [d, n] of Object.entries(value.water)) if (isIsoDate(d) && num(n)) water[d] = n;
  }
  const meals: Record<IsoDate, Meal[]> = {};
  if (isRecord(value.meals)) {
    for (const [d, list] of Object.entries(value.meals)) {
      const ticked = Array.isArray(list) ? MEALS.filter((m) => list.includes(m)) : [];
      if (isIsoDate(d) && ticked.length > 0) meals[d] = ticked;
    }
  }
  const g = isRecord(value.goals) ? value.goals : {};
  return {
    entries,
    water,
    meals,
    goals: {
      kcal: num(g.kcal) ? g.kcal : null,
      protein: num(g.protein) ? g.protein : null,
      water: num(g.water) && g.water > 0 ? g.water : 8,
    },
  };
}

const STOCKS: readonly Stock[] = ['have', 'low', 'out'];

export function readPantry(value: unknown): Pantry {
  if (!isRecord(value)) return EMPTY_PANTRY;
  const items = Array.isArray(value.items)
    ? value.items.flatMap((i): PantryItem[] => {
        if (!isRecord(i) || typeof i.id !== 'string' || typeof i.name !== 'string') return [];
        const stock = STOCKS.find((s) => s === i.stock) ?? 'have';
        return [{ id: i.id, name: i.name, stock }];
      })
    : [];
  const extras = Array.isArray(value.extras)
    ? value.extras.flatMap((e) =>
        isRecord(e) && typeof e.id === 'string' && typeof e.name === 'string'
          ? [{ id: e.id, name: e.name }]
          : [],
      )
    : [];
  return { items, extras };
}
