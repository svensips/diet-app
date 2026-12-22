import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { z } from 'zod';
import { DEFAULT_RANGES, defaultSettings } from '../src/domain/defaults';
import { mealMacros, misses } from '../src/domain/nutrition';
import type { Ingredient } from '../src/domain/types';
import type { Ask, Write } from '../src/planning/ask';
import { objectReader } from '../src/planning/ask';
import { PlannerError } from '../src/services/planner';
import { endpoint } from './http';
import { lookup, readPhoto } from '../src/planning/ingredients';
import { createMeals, describe as describeRequest, finish, writeSteps } from '../src/planning/meals';
import { LookupRequest, MealsRequest, PhotoRequest, RawMeal, type StepsRequest } from '../src/planning/schemas';

const CHICKEN = { carbs: 0, fat: 2.6, protein: 23 };
const chicken: Ingredient = { id: 'a', name: { en: 'chicken breast', nl: 'kipfilet' }, kind: 'specific', wanted: true, grams: 150, per100: CHICKEN };

const request = (patch = {}, settings = {}): z.infer<typeof MealsRequest> => ({
  ingredients: [chicken], ranges: DEFAULT_RANGES, basis: 'serving', servings: 1, complexity: 1, spice: 0,
  settings: { ...defaultSettings('en'), mealCount: 1, ...settings }, ...patch,
});
/** What Claude writes: [number, name, grams, carbs, fat, protein, allergens]. */
type Line = [number | null, string, number, number, number, number, string[]];
const written = (patch: { name?: string; minutes?: number; ingredients?: Line[]; seasonings?: string[]; spice?: number } = {}) => ({
  name: 'Chicken rice', minutes: 20, spice: 0, seasonings: ['1 tsp paprika'],
  ingredients: [[1, 'chicken breast', 150, 0, 2.6, 23, []], [null, 'rice', 75, 78, 0.7, 7, []], [null, 'olive oil', 10, 0, 100, 0, []]] as Line[],
  ...patch,
});
const raw = (patch?: Parameters<typeof written>[0]) => RawMeal.parse(written(patch));
const withRice = (grams: number, allergens: string[] = [], first: number | null = 1) => ({
  ingredients: written().ingredients.map((i) => (i[1] === 'rice' ? i.with(2, grams).with(6, allergens) : i[0] === 1 ? i.with(0, first) : i) as Line),
});
/** Each reply is the list of objects Claude writes, or an error. */
const writer = (...replies: (unknown[] | Error)[]) => {
  const calls: Parameters<Write>[0][] = [];
  let written = 0;
  const write: Write = async (options) => {
    calls.push(options);
    const next = replies.shift();
    if (next instanceof Error) throw next;
    for (const object of next ?? []) {
      if (options.signal?.aborted) return;
      written++;
      options.onObject(object);
    }
  };
  return { write, calls, count: () => written };
};
const reply = (...replies: unknown[]) => {
  const mock = vi.fn(async () => {
    const next = replies.shift();
    if (next instanceof Error) throw next;
    return next;
  });
  return mock as unknown as Ask & typeof mock;
};

describe('finishing a meal', () => {
  it('fine-tunes only what Claude added', () => {
    const { meal, problems } = finish(raw(), request()); // starts at 58 g carbs, range 45 to 50
    expect(problems).toEqual([]);
    expect(misses(mealMacros(meal, 'serving'), request().ranges)).toEqual([]);
    expect(meal.ingredients[0]).toMatchObject({ grams: 150, own: true });
  });
  it('restores the exact amount and values of a specific ingredient', () => {
    const changed = raw({ ingredients: [[1, 'chicken breast', 90, 0, 0, 40, []], ...written().ingredients.slice(1)] });
    expect(finish(changed, request()).meal.ingredients[0]).toMatchObject({ grams: 150, per100: CHICKEN });
  });
  it.each([
    ['a missing wanted ingredient', raw(withRice(75, [], null)), {}, 'used 0 times'],
    ['an allergen', raw(withRice(75, ['Nuts'])), { allergies: ['nuts'] }, 'contains Nuts'],
    ['a never-use item', raw(), { neverUse: ['Rice'] }, 'rice is unwanted'],
    ['an unwanted seasoning', raw({ seasonings: ['a handful of coriander (chopped)'] }), { neverUse: ['coriander'] }, 'coriander'],
    ['heat when none was asked', raw({ spice: 1 }), {}, 'is spicy'],
    ['too much time', raw({ minutes: 60 }), { maxMinutes: 30 }, 'takes 60 minutes'],
  ])('rejects %s', (_, meal, settings, problem) => {
    expect(finish(meal, request({}, settings)).problems.join()).toContain(problem);
  });
  it('keeps sauces close to their amount and lets the rest change more', () => {
    const { meal } = finish(raw({ ingredients: [...written().ingredients, [null, 'soy sauce', 20, 6, 0, 8, ['soy']], [null, 'potato', 100, 17, 0.1, 2, []]] }), request());
    const grams = Object.fromEntries(meal.ingredients.map((i) => [i.name, i.grams]));
    expect(grams['soy sauce']).toBeGreaterThanOrEqual(14);
    expect(grams['soy sauce']).toBeLessThanOrEqual(28);
  });
  it('scores what is really in the meal', () => {
    const many = (n: number) => Array.from({ length: n }, (_, i) => `spice ${i}`);
    expect([2, 8, 14].map((n) => finish(raw({ seasonings: many(n) }), request()).meal.complexity)).toEqual([1, 2, 3]);
    expect(finish(raw({ spice: 3 }), request({ spice: 1 })).meal.spice).toBe(3);
  });
  it('tells Claude the ranges for the whole recipe', () => {
    const text = JSON.parse(describeRequest(request({ servings: 2 })));
    expect(text.whole_recipe_ranges_in_grams).toEqual({ carbs: [90, 100], fat: [30, 40], protein: [70, 80] });
    // 150 g chicken already has 34.5 g protein.
    expect(text.still_to_fill_in_grams).toEqual({ carbs: [90, 100], fat: [26, 36], protein: [36, 46] });
    const open = JSON.parse(describeRequest(request({ ranges: { ...DEFAULT_RANGES, fat: { from: 0, to: null } } })));
    expect(open.whole_recipe_ranges_in_grams.fat).toEqual([0, null]);
    expect(open.still_to_fill_in_grams.fat).toEqual([0, null]);
  });
});

describe('creating meals', () => {
  const bad = written(withRice(5));
  const none = () => {};
  it('reports each meal at once and stops when there are enough', async () => {
    const claude = writer([written(), written({ name: 'Second' }), written({ name: 'Spare' })]);
    const seen: string[] = [];
    await createMeals(claude.write, request({}, { mealCount: 2 }), (m) => seen.push(String(m.name)));
    expect(seen).toEqual(['Chicken rice', 'Second']);
    expect(claude.calls).toHaveLength(1);
    expect(claude.count()).toBe(2);
  });
  it('shows meals of another level only when there are not enough others', async () => {
    const mild = written({ name: 'Mild', spice: 1 });
    const hot = written({ name: 'Hot', spice: 3 });
    const run = async (...lines: unknown[]) => {
      const claude = writer(lines);
      const seen: string[] = [];
      await createMeals(claude.write, request({ spice: 3 }, { mealCount: 2 }), (m) => seen.push(String(m.name)));
      expect(claude.calls).toHaveLength(1);
      return seen;
    };
    expect(await run(mild, hot, written({ name: 'Hotter', spice: 3 }))).toEqual(['Hot', 'Hotter']);
    expect(await run(written({ name: 'Medium', spice: 2 }), hot)).toEqual(['Medium', 'Hot']);
    expect(await run(mild, hot)).toEqual(['Hot', 'Mild']);
  });
  it('asks for more meals in two requests at once, and names what is being written', async () => {
    const claude = writer([written({ name: 'A' }), written({ name: 'B' })], [written({ name: 'C' }), written({ name: 'D' })]);
    const seen: string[] = [];
    await createMeals(claude.write, request({}, { mealCount: 3 }), (m) => seen.push(String(m.name)));
    expect(seen).toEqual(['A', 'B', 'C']);
    expect(claude.calls.map((c) => c.content.slice(0, 13))).toEqual(['Write 2 meals', 'Write 2 meals']);

    const names: string[][] = [];
    await createMeals(async ({ onPart, onObject }) => {
      onPart!('{"name":"Chi');
      onPart!('{"name":"Chi \\"x\\"","min');
      onObject(written());
      onPart!('');
    }, request(), none, undefined, (n) => names.push(n));
    expect(names).toEqual([['Chi "x"'], []]);
  });
  it('keeps what one request wrote when the other fails, without asking again', async () => {
    const claude = writer(new PlannerError('busy'), [written()]);
    const result = await createMeals(claude.write, request({}, { mealCount: 3 }), none);
    expect(result.ok && result.meals).toHaveLength(1);
    expect(claude.calls).toHaveLength(2);
  });
  it('moves the amounts further when nothing else fits', () => {
    const much = finish(raw(withRice(180)), request());
    expect(much.problems).toEqual([]);
  });
  it('sends a miss back once with the reason', async () => {
    const claude = writer([bad], [written()]);
    expect(await createMeals(claude.write, request(), none)).toMatchObject({ ok: true });
    expect(claude.calls[1]!.content).toContain('carbs is');
  });
  it('explains which nutrient missed after two tries', async () => {
    expect(await createMeals(writer([bad], [bad]).write, request(), none))
      .toMatchObject({ ok: false, reason: 'range', macro: 'carbs', suggest: 'lower', nearest: { carbs: expect.any(Number) } });
  });
  it('keeps good meals when the correction fails', async () => {
    const result = await createMeals(writer([written(), bad], new PlannerError('busy')).write, request({}, { mealCount: 2 }), none);
    expect(result.ok && result.meals).toHaveLength(1);
  });
  it('fails when Claude writes nothing usable, and asks nothing more once stopped', async () => {
    await expect(createMeals(writer([{ name: 1 }], []).write, request(), none)).rejects.toMatchObject({ code: 'failed' });
    const claude = writer([written()], [written()]);
    const stop = new AbortController();
    const result = await createMeals(claude.write, request({}, { mealCount: 3 }), () => stop.abort(), stop.signal);
    expect(result.ok && result.meals).toHaveLength(1);
    expect(claude.calls).toHaveLength(2);
  });
});

describe('writing steps', () => {
  const recipe: StepsRequest = {
    name: 'Chicken rice', minutes: 20, servings: 1, lang: 'en', equipment: ['hob'], fastest: false,
    ingredients: [{ name: 'chicken breast', grams: 150 }, { name: 'rice', grams: 61 }],
    seasonings: [],
  };
  const cook = { text: 'Cook {2}.', minutes: 12 };
  const fry = { text: 'Fry {1}.', minutes: null };
  it('fills in the final amounts and reports steps as they come', async () => {
    const seen: number[] = [];
    const steps = await writeSteps(writer([cook, fry]).write, recipe, (s) => seen.push(s.length));
    expect(steps).toEqual([{ text: 'Cook 61 g rice.', timerMinutes: 12 }, { text: 'Fry 150 g chicken breast.' }]);
    expect(seen).toEqual([1, 2]);
  });
  it('gives seasonings a step of their own, with their measure', async () => {
    const spiced = { text: 'Rub {1} with {3}.', minutes: null };
    const steps = await writeSteps(writer([cook, spiced]).write, { ...recipe, seasonings: ['1 tsp paprika'] }, () => {});
    expect(steps[1]!.text).toBe('Rub 150 g chicken breast with 1 tsp paprika.');
  });
  it('asks once more when an ingredient was forgotten', async () => {
    const claude = writer([cook], [cook, fry]);
    expect(await writeSteps(claude.write, recipe, () => {})).toHaveLength(2);
    expect(claude.calls[1]!.content).toContain('never used {1}');
    expect(await writeSteps(writer([cook], new PlannerError('busy')).write, recipe, () => {})).toHaveLength(1);
  });
});

describe('reading objects while they arrive', () => {
  it('copes with pieces, fences, lists, line breaks and braces in text', () => {
    const seen: unknown[] = [];
    const read = objectReader((o) => seen.push(o));
    for (const c of '```json\n[{"a": "{1} \\"x}",\n "b": {"c": 1}},\n{oops}, {"d": 2}]\n```') read(c);
    expect(seen).toEqual([{ a: '{1} "x}', b: { c: 1 } }, { d: 2 }]);
  });
});

describe('ingredients', () => {
  const food = { is_food: true, name: ' zalm ', kind: 'specific', per100: { carbs: 0, fat: 13, protein: 20 } };
  it('cleans up a lookup and refuses what is not food', async () => {
    expect(await lookup(reply(food), { name: 'zalm', lang: 'nl' })).toMatchObject({ name: 'zalm' });
    await expect(lookup(reply({ ...food, is_food: false }), { name: 'steen', lang: 'nl' })).rejects.toMatchObject({ code: 'not_food' });
    await expect(lookup(reply({ ...food, per100: { carbs: 90, fat: 90, protein: 0 } }), { name: 'x', lang: 'nl' })).rejects.toMatchObject({ code: 'failed' });
  });
  const seen = (patch = {}) => ({
    ...food, nutrition_from: 'typical', label_kcal: null, packaged: false, weight_from: 'estimate',
    piece_count: null, piece_grams: null, size_reference: null, grams: 300, ...patch,
  });
  const read = (patch: object) => readPhoto(reply(seen(patch)), { images: ['data:image/jpeg;base64,AAAA'], lang: 'nl' });
  it('multiplies counted pieces itself', async () => {
    expect(await read({ weight_from: 'count', piece_count: 3, piece_grams: 52, grams: 999 })).toMatchObject({ packageGrams: 156, pieces: { count: 3, grams: 52 }, weightFrom: 'count' });
    const unclear = await read({ weight_from: 'count' });
    expect(unclear).toMatchObject({ packageGrams: 300, weightFrom: 'estimate' });
    expect(unclear.pieces).toBeUndefined();
  });
  it('names the size reference, and doubts a label whose calories do not match', async () => {
    expect((await read({ size_reference: ' vork ' })).reference).toBe('vork');
    expect((await read({ size_reference: 'vork', weight_from: 'label' })).reference).toBeUndefined();
    // 13 g of fat and 20 g of protein are 197 kcal.
    expect((await read({ nutrition_from: 'label', label_kcal: 200 })).labelDoubtful).toBeUndefined();
    expect((await read({ nutrition_from: 'label', label_kcal: 97 })).labelDoubtful).toBe(true);
    await expect(read({ grams: 0 })).rejects.toMatchObject({ code: 'failed' });
  });
  it('sends the photo as an image and returns the weight', async () => {
    const ask = reply(seen({ grams: 999.6 }));
    expect(await readPhoto(ask, { images: ['data:image/jpeg;base64,AAAA'], lang: 'nl' })).toMatchObject({ packageGrams: 1000, weightFrom: 'estimate', nutritionFrom: 'typical' });
    expect(JSON.stringify(ask.mock.calls[0])).toContain('base64,AAAA');
    expect(PhotoRequest.safeParse({ images: ['https://example.com/a.jpg'], lang: 'nl' }).success).toBe(false);
  });
});

describe('access', () => {
  const CODE = 'a-long-test-access-code';
  const send = (code?: string, body: unknown = { name: 'zalm', lang: 'nl' }) => {
    const run = vi.fn(async () => ({ ok: true }));
    const post = endpoint(LookupRequest, run, () => ({ ask: reply(), write: writer().write }));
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
  it('refuses a range that ends before it starts', () => {
    const ranges = { ...DEFAULT_RANGES, fat: { from: 4, to: 4 } };
    expect(MealsRequest.safeParse(request({ ranges })).success).toBe(false);
    expect(MealsRequest.safeParse(request()).success).toBe(true);
  });
  it('refuses input that does not match', async () => {
    expect(await send(CODE, { name: '' })).toEqual({ status: 400, ran: 0 });
  });
});
