import { useStore } from '@/hooks/use-store';
import { todayIso } from '@/lib/dates';

import { foodLogStore, pantryStore } from '../data/food-store';
import {
  addEntry,
  addExtra,
  addItem,
  bought,
  changeWater,
  dayTotals,
  groceryList,
  mealsOn,
  recentFoods,
  removeEntry,
  removeItem,
  setGoals,
  tapItem,
  toggleMeal,
  type FoodGoals,
  type Meal,
} from '../domain';

export function useFood() {
  const log = useStore(foodLogStore);
  const pantry = useStore(pantryStore);
  const today = todayIso();
  const totals = dayTotals(log.value, today);
  return {
    loaded: log.loaded && pantry.loaded,
    today,
    log: log.value,
    goals: log.value.goals,
    totals,
    eaten: log.value.entries.filter((e) => e.date === today),
    meals: mealsOn(log.value, today),
    recent: recentFoods(log.value),
    pantry: pantry.value,
    groceries: groceryList(pantry.value),
    proteinLeft: log.value.goals.protein
      ? Math.max(0, log.value.goals.protein - totals.protein)
      : 0,
    started:
      log.value.entries.length > 0 ||
      pantry.value.items.length > 0 ||
      log.value.goals.kcal !== null,
  };
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const eat = (name: string, kcal: number, protein: number) =>
  foodLogStore.update((l) => addEntry(l, { id: newId(), name, kcal, protein }, todayIso()));
export const uneat = (id: string) => foodLogStore.update((l) => removeEntry(l, id));
export const tickMeal = (meal: Meal) => foodLogStore.update((l) => toggleMeal(l, todayIso(), meal));
export const drink = (by: number) => foodLogStore.update((l) => changeWater(l, todayIso(), by));
export const saveFoodGoals = (goals: FoodGoals) => foodLogStore.update((l) => setGoals(l, goals));
export const pantryAdd = (name: string) => pantryStore.update((p) => addItem(p, newId(), name));
export const pantryTap = (id: string) => pantryStore.update((p) => tapItem(p, id));
export const pantryRemove = (id: string) => pantryStore.update((p) => removeItem(p, id));
export const groceryAdd = (name: string) => pantryStore.update((p) => addExtra(p, newId(), name));
export const groceryBought = (id: string) => pantryStore.update((p) => bought(p, id));
