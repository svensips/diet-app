import type { Meal } from '../domain/types';
import { PlannerError, type FoodInfo, type Helper, type Planner } from '../services/planner';
import { FOODS, GENERICS, findFood, type Food } from './foods';
import { healthGroup, planMeals, stepsOf } from './planner';

const infoOf = (f: Food): FoodInfo => ({
  name: f.name, kind: f.kind, per100: f.per100, ...(f.kind === 'specific' ? { food: f.id, health: healthGroup(f) } : {}),
});

/** How many shown dishes to remember, so that asking again gives other ones. */
const MEMORY = 30;

/** Steps for a changed meal. A meal that Claude once wrote keeps its own steps, with a line about what is new. */
export function withSteps(old: Meal, next: Meal): Meal {
  const steps = stepsOf(next);
  if (steps) return { ...next, steps };
  if (next.steps.length) return next;
  const list = (lang: 'en' | 'nl') => next.ingredients.map((i) => `${i.grams} g ${typeof i.name === 'string' ? i.name : i.name[lang]}`).join(', ');
  return {
    ...next,
    steps: [{ text: { en: `This recipe was changed. Use these amounts: ${list('en')}.`, nl: `Dit recept is aangepast. Gebruik deze hoeveelheden: ${list('nl')}.` } }, ...old.steps],
  };
}

/** Meals from the app's own recipes. `helper` is Claude, when there is a connection. */
export function recipePlanner(helper: Helper | null): Planner {
  let seen: string[] = [];
  return {
    suggestions: () => [...GENERICS, ...FOODS].map((f) => f.name),
    known(name) {
      const found = findFood(name, false);
      return found ? infoOf(found) : null;
    },
    async lookup(name) {
      if (helper) return helper.lookup(name);
      const like = findFood(name);
      // The typed name stays, with the values of the food it looks like.
      return like ? { ...infoOf(like), name: name.trim() } : null;
    },
    async readPhoto(image) {
      if (!helper) throw new PlannerError('no_photos');
      return helper.readPhoto(image);
    },
    async createMeals(request) {
      // Lets the screen show that it is busy first.
      await new Promise((done) => setTimeout(done, 50));
      const result = planMeals(request, seen);
      if (result.ok) seen = [...seen, ...result.meals.map((m) => m.recipe!.dish)].slice(-MEMORY);
      return result;
    },
    withSteps,
  };
}
