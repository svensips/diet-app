import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { z } from 'zod';
import { defaultSettings } from '../src/domain/defaults';
import { mealMacros, misses } from '../src/domain/nutrition';
import type { Ingredient } from '../src/domain/types';
import type { Ask } from '../src/planning/ask';
import { PlannerError } from '../src/services/planner';
import { endpoint } from './http';
import { lookup, readPhoto } from '../src/planning/ingredients';
import { createMeals, describe as describeRequest, finish } from '../src/planning/meals';
import { LookupRequest, MealsRequest, PhotoRequest, type RawMeal } from '../src/planning/schemas';

const RICE = { carbs: 78, fat: 0.7, protein: 7 };
const CHICKEN = { carbs: 0, fat: 2.6, protein: 23 };
const OIL = { carbs: 0, fat: 100, protein: 0 };
const chicken: Ingredient = { id: 'a', name: { en: 'chicken breast', nl: 'kipfilet' }, kind: 'specific', wanted: true, grams: 150, per100: CHICKEN };

const request = (patch = {}, settings = {}): z.infer<typeof MealsRequest> => ({
  ingredients: [chicken], ranges: { carbs: 9, fat: 3, protein: 7 }, basis: 'serving', servings: 1,
  settings: { ...defaultSettings('en'), mealCount: 1, ...settings }, ...patch,
});
const raw = (patch: Partial<RawMeal> = {}): RawMeal => ({
  name: 'Chicken rice', minutes: 20,
  ingredients: [
    { user_ingredient: 1, name: 'chicken breast', grams: 150, per100: CHICKEN, allergens: [] },
    { user_ingredient: null, name: 'rice', grams: 75, per100: RICE, allergens: [] },
    { user_ingredient: null, name: 'olive oil', grams: 10, per100: OIL, allergens: [] },
  ],
  steps: [{ text: 'Cook {2}.', timer_minutes: 12 }, { text: 'Fry {1} in {3}.', timer_minutes: null }],
  ...patch,
});
const reply = (...replies: unknown[]) => {
  const mock = vi.fn(async () => {
    const next = replies.shift();
    if (next instanceof Error) throw next;
    return next;
  });
  return mock as unknown as Ask & typeof mock;
};

describe('finishing a meal', () => {
  it('fine-tunes only what Claude added, and writes the final amounts in the steps', () => {
    const { meal, problems } = finish(raw(), request()); // starts at 58 g carbs, range 45 to 50
    expect(problems).toEqual([]);
    expect(misses(mealMacros(meal, 'serving'), request().ranges)).toEqual([]);
    expect(meal.ingredients[0]).toMatchObject({ grams: 150, own: true });
    expect(meal.steps[0]!.text).toBe(`Cook ${meal.ingredients[1]!.grams} g rice.`);
    expect(meal.steps[0]!.timerMinutes).toBe(12);
  });
  it('restores the exact amount and values of a specific ingredient', () => {
    const changed = raw();
    changed.ingredients[0] = { ...changed.ingredients[0]!, grams: 90, per100: { carbs: 0, fat: 0, protein: 40 } };
    expect(finish(changed, request()).meal.ingredients[0]).toMatchObject({ grams: 150, per100: CHICKEN });
  });
  it.each([
    ['a missing wanted ingredient', raw({ ingredients: raw().ingredients.map((i) => ({ ...i, user_ingredient: null })) }), {}, 'used 0 times'],
    ['an allergen', raw({ ingredients: raw().ingredients.map((i) => ({ ...i, allergens: ['nuts' as const] })) }), { allergies: ['nuts'] }, 'contains nuts'],
    ['a never-use item', raw(), { neverUse: ['Rice'] }, 'rice is unwanted'],
    ['too much time', raw({ minutes: 60 }), { maxMinutes: 30 }, 'takes 60 minutes'],
    ['an unknown reference', raw({ steps: [{ text: 'Mix {1} {2} {3} {9}', timer_minutes: null }] }), {}, 'does not exist'],
    ['an ingredient no step uses', raw({ steps: [{ text: 'Fry {1} with {2}', timer_minutes: null }] }), {}, 'no step uses {3}'],
  ])('rejects %s', (_, meal, settings, problem) => {
    expect(finish(meal, request({}, settings)).problems.join()).toContain(problem);
  });
  it('tells Claude the ranges for the whole recipe', () => {
    const text = JSON.parse(describeRequest(request({ servings: 2 })));
    expect(text.whole_recipe_ranges_in_grams).toEqual({ carbs: [90, 100], fat: [30, 40], protein: [70, 80] });
  });
});

describe('creating meals', () => {
  const bad = raw({ ingredients: raw().ingredients.map((i) => (i.name === 'rice' ? { ...i, grams: 5 } : i)) });
  it('asks once when everything fits', async () => {
    const ask = reply({ meals: [raw()] });
    expect(await createMeals(ask, request())).toMatchObject({ ok: true });
    expect(ask).toHaveBeenCalledTimes(1);
  });
  it('sends a miss back once with the reason', async () => {
    const ask = reply({ meals: [bad] }, { meals: [raw()] });
    expect(await createMeals(ask, request())).toMatchObject({ ok: true });
    expect(JSON.stringify(ask.mock.calls[1])).toContain('carbs is');
  });
  it('explains which nutrient missed after two tries', async () => {
    expect(await createMeals(reply({ meals: [bad] }, { meals: [bad] }), request()))
      .toEqual({ ok: false, reason: 'range', macro: 'carbs', suggest: 'lower' });
  });
  it('keeps good meals when the correction fails', async () => {
    const result = await createMeals(reply({ meals: [raw(), bad] }, new PlannerError('busy')), request({}, { mealCount: 2 }));
    expect(result.ok && result.meals).toHaveLength(1);
  });
});

describe('ingredients', () => {
  const food = { is_food: true, name: ' zalm ', kind: 'specific', per100: { carbs: 0, fat: 13, protein: 20 } };
  it('cleans up a lookup and refuses what is not food', async () => {
    expect(await lookup(reply(food), { name: 'zalm', lang: 'nl' })).toMatchObject({ name: 'zalm' });
    await expect(lookup(reply({ ...food, is_food: false }), { name: 'steen', lang: 'nl' })).rejects.toMatchObject({ code: 'not_food' });
    await expect(lookup(reply({ ...food, per100: { carbs: 90, fat: 90, protein: 0 } }), { name: 'x', lang: 'nl' })).rejects.toMatchObject({ code: 'failed' });
  });
  it('sends the photo as an image and returns the weight', async () => {
    const ask = reply({ ...food, package_grams: 999.6, weight_guessed: true });
    expect(await readPhoto(ask, { image: 'data:image/jpeg;base64,AAAA', lang: 'nl' })).toMatchObject({ packageGrams: 1000, weightGuessed: true });
    expect(JSON.stringify(ask.mock.calls[0])).toContain('base64,AAAA');
    expect(PhotoRequest.safeParse({ image: 'https://example.com/a.jpg', lang: 'nl' }).success).toBe(false);
  });
});

describe('access', () => {
  const CODE = 'a-long-test-access-code';
  const send = (code?: string, body: unknown = { name: 'zalm', lang: 'nl' }) => {
    const run = vi.fn(async () => ({ ok: true }));
    const post = endpoint(LookupRequest, run, reply());
    const headers = code ? { authorization: `Bearer ${code}` } : undefined;
    return post(new Request('http://localhost/api/lookup', { method: 'POST', headers, body: JSON.stringify(body) }))
      .then((r) => ({ status: r.status, ran: run.mock.calls.length }));
  };
  beforeEach(() => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'test');
    vi.stubEnv('ACCESS_CODE', CODE);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

  it('lets only the right code through', async () => {
    expect(await send(CODE)).toEqual({ status: 200, ran: 1 });
    expect(await send('wrong')).toEqual({ status: 401, ran: 0 });
    expect(await send()).toEqual({ status: 401, ran: 0 });
  });
  it('stays closed when the setup is incomplete', async () => {
    vi.stubEnv('ACCESS_CODE', '');
    expect(await send('')).toEqual({ status: 503, ran: 0 });
    vi.stubEnv('ACCESS_CODE', 'short');
    expect(await send('short')).toEqual({ status: 503, ran: 0 });
  });
  it('refuses input that does not match', async () => {
    expect(await send(CODE, { name: '' })).toEqual({ status: 400, ran: 0 });
  });
});
