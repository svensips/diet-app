import { describe, expect, it } from 'vitest';
import { DEFAULT_RANGES, defaultSettings } from '../domain/defaults';
import { effective, floors, mealMacros, misses } from '../domain/nutrition';
import type { Ingredient, Meal, MealRequest, Settings } from '../domain/types';
import { FOODS, GENERICS, findFood } from './exampleFoods';
import { planMeals } from './examplePlanner';
import { TEMPLATES } from './exampleRecipes';

const add = (name: string, grams: number, wanted = true): Ingredient => {
  const f = findFood(name);
  return { id: name, name: f?.name ?? name, kind: f?.kind ?? 'specific', wanted, grams, per100: f?.per100 ?? { carbs: 0, fat: 0, protein: 0 } };
};
const request = (ingredients: Ingredient[] = [], patch: Partial<MealRequest> = {}, settings: Partial<Settings> = {}): MealRequest => {
  const r = { ingredients, ranges: DEFAULT_RANGES, basis: 'serving' as const, servings: 1, complexity: 1 as const, spice: 0 as const, settings: { ...defaultSettings('en'), ...settings }, ...patch };
  return { ...r, ranges: effective(r.ranges, floors(ingredients, r.basis, r.servings)) };
};
const meals = (r: MealRequest): Meal[] => {
  const result = planMeals(r);
  if (!result.ok) throw new Error(JSON.stringify(result));
  for (const m of result.meals) expect(misses(mealMacros(m, r.basis), r.ranges)).toEqual([]);
  return result.meals;
};
const names = (m: Meal) => m.ingredients.map((i) => (typeof i.name === 'string' ? i.name : i.name.en));

describe('example planner', () => {
  it('fits the ranges with nothing added', () => {
    expect(meals(request())).toHaveLength(3);
    expect(meals(request([], {}, { mealCount: 5 }))).toHaveLength(5);
  });
  it('fits whole-recipe ranges for more servings', () => {
    meals(request([], { basis: 'recipe', servings: 2, ranges: { carbs: { from: 19, to: 20 }, fat: { from: 7, to: 8 }, protein: { from: 15, to: 16 } } }));
    meals(request([], { servings: 4 }));
  });
  it('fits wide ranges and ranges without a maximum', () => {
    expect(meals(request([], { ranges: { carbs: { from: 4, to: 14 }, fat: { from: 0, to: null }, protein: { from: 6, to: null } } }))).toHaveLength(3);
  });
  it('uses every wanted ingredient in the exact amount', () => {
    for (const m of meals(request([add('ham', 150), add('cottage cheese', 100)]))) {
      expect(m.ingredients.filter((i) => i.own).map((i) => i.grams)).toEqual([150, 100]);
      expect(names(m).filter((n) => n === 'cottage cheese')).toHaveLength(1);
    }
  });
  it('turns generic fish into an actual fish in every meal', () => {
    const fish = FOODS.filter((f) => f.tags.includes('fish')).map((f) => f.name.en);
    for (const m of meals(request([add('fish', 150)]))) {
      expect(m.ingredients.filter((i) => i.own && fish.includes(names({ ...m, ingredients: [i] })[0]!))).toHaveLength(1);
    }
  });
  it('leaves out unwanted foods, groups, allergies and never-use items', () => {
    const r = request([add('fish', 0, false), add('rice', 0, false)], {}, { allergies: ['gluten'], neverUse: ['avocado'], mealCount: 5 });
    const used = meals(r).flatMap(names);
    for (const f of FOODS.filter((x) => x.tags.some((t) => ['fish', 'gluten'].includes(t)) || ['rice', 'avocado'].includes(x.id))) {
      expect(used).not.toContain(f.name.en);
    }
  });
  it('keeps vegan meals vegan', () => {
    const animal = FOODS.filter((f) => f.tags.some((t) => ['meat', 'fish', 'shellfish', 'milk', 'egg'].includes(t))).map((f) => f.name.en);
    for (const n of meals(request([], {}, { diet: 'vegan' })).flatMap(names)) expect(animal).not.toContain(n);
  });
  it('explains why nothing fits', () => {
    expect(planMeals(request([add('ham', 100)], {}, { diet: 'vegan' }))).toMatchObject({ ok: false, reason: 'conflict' });
    expect(planMeals(request([], { ranges: { carbs: { from: 29, to: 30 }, fat: { from: 0, to: 1 }, protein: { from: 19, to: 20 } } }))).toMatchObject({ ok: false, reason: 'range', macro: 'fat', suggest: 'higher' });
    expect(planMeals(request([], {}, { equipment: [], diet: 'vegan' }))).toMatchObject({ ok: false, reason: 'filters' });
  });
  it('mentions every ingredient and leaves no placeholders in the steps', () => {
    for (const m of meals(request([add('ham', 80), add('carrots', 50)], {}, { mealCount: 5 }))) {
      const text = m.steps.map((s) => (typeof s.text === 'string' ? s.text : s.text.nl + s.text.en)).join(' ');
      expect(text).not.toMatch(/[{}]|undefined/);
      for (const n of names(m)) expect(text).toContain(n);
    }
  });
  it('has valid example data', () => {
    const ids = new Set(FOODS.map((f) => f.id));
    for (const t of TEMPLATES) {
      for (const id of [t.carb, t.protein, t.fat, ...Object.keys(t.extras)]) expect(ids).toContain(id);
      const tokens = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      for (const s of t.steps) expect(tokens(s.text.nl)).toEqual(tokens(s.text.en));
    }
    expect(GENERICS.find((g) => g.id === 'fish')!.per100).toEqual({ carbs: 0, fat: 0.7, protein: 18 });
  });
});
