import { describe, expect, it } from 'vitest';
import { draftOf, editMeal, nudge } from './edit';
import { mainSources } from './nutrition';
import type { Ingredient, Meal } from './types';

const per100 = { carbs: 78, fat: 1, protein: 7 };
const meal: Meal = {
  id: 'm', name: 'Rice', minutes: 20, servings: 1, complexity: 1, seasonings: ['1 tsp cumin'],
  ingredients: [{ name: 'rice', grams: 36, per100 }, { name: 'rice vinegar', grams: 36, per100 }, { name: 'peas', grams: 136, per100 }],
  steps: [{ text: 'Cook 36 g rice.', timerMinutes: 12 }, { text: 'Add 36 g rice vinegar, 136 g peas and 1 tsp cumin.' }],
};
const change = (fn: (draft: ReturnType<typeof draftOf>) => void) => {
  const draft = draftOf(meal);
  fn(draft);
  return editMeal(meal, draft);
};

describe('changing a recipe', () => {
  it('returns the same meal when nothing changed', () => {
    expect(change(() => {})).toBe(meal);
  });
  it('puts new amounts in the steps, without mixing up names or numbers', () => {
    const next = change((d) => { d.ingredients[0]!.grams = 136; d.ingredients[2]!.grams = 36; });
    expect(next.steps.map((s) => s.text)).toEqual(['Cook 136 g rice.', 'Add 36 g rice vinegar, 36 g peas and 1 tsp cumin.']);
    expect(next.steps[0]!.timerMinutes).toBe(12);
    expect(next.ingredients[0]).toEqual({ name: 'rice', grams: 136, per100 });
  });
  it('handles names in two languages', () => {
    const both: Meal = {
      ...meal, ingredients: [{ name: { en: 'rice', nl: 'rijst' }, grams: 36, per100 }],
      steps: [{ text: { en: 'Cook 36 g rice.', nl: 'Kook 36 g rijst.' } }],
    };
    const draft = draftOf(both);
    draft.ingredients[0]!.grams = 50;
    expect(editMeal(both, draft).steps[0]!.text).toEqual({ en: 'Cook 50 g rice.', nl: 'Kook 50 g rijst.' });
  });
  it('asks for new steps when something is added, removed, or not found in them', () => {
    expect(change((d) => { d.ingredients.push({ name: 'egg', grams: 50, per100 }); }).steps).toEqual([]);
    expect(change((d) => { d.ingredients.splice(1, 1); }).steps).toEqual([]);
    expect(change((d) => { d.ingredients[1]!.grams = 0; }).ingredients).toHaveLength(2);
    expect(change((d) => { d.seasonings.pop(); })).toMatchObject({ steps: [], seasonings: [] });
    const draft = draftOf(meal);
    draft.ingredients[0]!.grams = 40;
    expect(editMeal({ ...meal, steps: [{ text: 'Cook the rice.' }] }, draft).steps).toEqual([]);
  });
  it('counts the complexity again', () => {
    const next = change((d) => { for (let i = 0; i < 8; i++) d.ingredients.push({ name: `x${i}`, grams: 5, per100 }); });
    expect(next.complexity).toBe(2);
  });
  it('steps through round amounts and never reaches zero', () => {
    expect([[36, true], [36, false], [8, true], [10, false], [100, false], [100, true], [136, true], [1, false]].map(([g, up]) => nudge(g as number, up as boolean)))
      .toEqual([40, 35, 9, 9, 95, 110, 140, 1]);
  });
});

describe('what keeps a slider from going lower', () => {
  const item = (name: string, grams: number, protein: number, wanted = true): Ingredient => ({
    id: name, name, kind: 'specific', wanted, grams, per100: { carbs: 0, fat: 0, protein },
  });
  it('names the ingredients that matter most', () => {
    const list = [item('rice', 100, 7), item('salmon', 150, 20), item('leek', 50, 2), item('ham', 100, 20, false)];
    expect(mainSources(list, 'protein').map((i) => i.name)).toEqual(['salmon', 'rice']);
    expect(mainSources([item('salmon', 150, 20), item('leek', 50, 2)], 'protein').map((i) => i.name)).toEqual(['salmon']);
    expect(mainSources(list, 'fat')).toEqual([]);
  });
});
