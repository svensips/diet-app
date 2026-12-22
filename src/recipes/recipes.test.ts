import { describe, expect, it } from 'vitest';
import { DEFAULT_RANGES, defaultSettings } from '../domain/defaults';
import { draftOf, editMeal } from '../domain/edit';
import { healthOf } from '../domain/health';
import { effective, floors, kcal, mealMacros, misses, totalMacros } from '../domain/nutrition';
import { scoreOf } from '../domain/score';
import type { Ingredient, Lang, Meal, MealIngredient, MealRequest, Settings, Text } from '../domain/types';
import { EXTRAS, MAINS, combinations, countRecipes, fixedIds } from './catalogue';
import { FOODS, findFood, food } from './foods';
import { healthGroup, planMeals, season, stepsOf } from './planner';
import { withSteps } from './recipePlanner';
import { measure } from './seasonings';

const inLang = (text: Text, lang: Lang) => (typeof text === 'string' ? text : text[lang]);
const textOf = (meal: Meal, lang: Lang) => meal.steps.map((s) => inLang(s.text, lang)).join('\n');

const add = (name: string, grams: number, wanted = true): Ingredient => {
  const f = findFood(name)!;
  return { id: name, name: f.name, kind: f.kind, wanted, grams, per100: f.per100 };
};
const request = (ingredients: Ingredient[] = [], patch: Partial<MealRequest> = {}, settings: Partial<Settings> = {}): MealRequest => {
  const r = {
    ingredients, ranges: DEFAULT_RANGES, basis: 'serving' as const, servings: 1, complexity: 2 as const, spice: 1 as const, health: 0 as const,
    settings: { ...defaultSettings('en'), mealCount: 5, ...settings }, ...patch,
  };
  return { ...r, ranges: effective(r.ranges, floors(ingredients, r.basis, r.servings)) };
};
/** The same choices on every run. */
const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const plan = (r: MealRequest, seed = 7, seen: string[] = []): Meal[] => {
  const result = planMeals(r, seen, seeded(seed));
  if (!result.ok) throw new Error(JSON.stringify(result));
  return result.meals;
};
const ids = (m: Meal) => m.ingredients.map((i) => i.food!);

describe('the recipe collection', () => {
  it('holds thousands of versions of many different dishes', () => {
    expect(MAINS.length).toBeGreaterThan(100);
    expect(countRecipes()).toBeGreaterThan(4000);
    expect(new Set([...MAINS, ...EXTRAS].map((d) => d.id)).size).toBe(MAINS.length + EXTRAS.length);
    expect(new Set(MAINS.map((d) => d.name.nl)).size).toBe(MAINS.length);
  });
  it('knows the nutrition of every food', () => {
    for (const f of FOODS) {
      const { carbs, fat, protein } = f.per100;
      expect([carbs, fat, protein].every((v) => v >= 0) && carbs + fat + protein <= 101, f.id).toBe(true);
    }
  });
  it('uses the same ingredients in the English and Dutch steps, and only known ones', () => {
    for (const d of [...MAINS, ...EXTRAS]) {
      const keys = [...d.slots.map((s) => s.key), ...fixedIds(d), 's'];
      for (const { text } of d.steps) {
        const used = (t: string) => [...t.matchAll(/\{([^}]+)\}/g)].flatMap((m) => m[1]!.split('+')).sort();
        expect(used(text.nl), d.id).toEqual(used(text.en));
        for (const key of used(text.en)) expect(keys, d.id).toContain(key);
      }
    }
  });
  it('has sensible energy and complete steps for every single version, in both languages', () => {
    const problems: string[] = [];
    for (const d of MAINS) {
      const seasonings = season(d, [], d.heat[0], 1, () => true).all;
      for (const pick of combinations(d.slots, fixedIds(d))) {
        const ingredients: MealIngredient[] = [...d.slots.map((s) => ({ slot: s.key, ...pick[s.key]! })), ...d.fixed.map((f) => ({ slot: f.id, ...f }))]
          .map(({ slot, id, grams }) => ({ name: food(id).name, grams, per100: food(id).per100, food: id, slot, health: healthGroup(food(id)) }));
        const tag = `${d.id} ${Object.values(pick).map((p) => p.id).join('+')}`;
        const energy = kcal(totalMacros(ingredients));
        if (energy < 200 || energy > 900) problems.push(`${tag}: ${energy} kcal`);
        for (const kept of [seasonings, []]) {
          const meal: Meal = { id: '', name: '', minutes: 1, servings: 1, ingredients, seasonings: kept, steps: [], recipe: { dish: d.id, sides: [], spice: d.heat[0] } };
          const steps = stepsOf(meal)!;
          for (const lang of ['en', 'nl'] as const) {
            const text = textOf({ ...meal, steps }, lang);
            if (/undefined|NaN|[{}!]| {2}/.test(text)) problems.push(`${tag}: ${text}`);
            // Every amount is named exactly once.
            for (const i of ingredients) if (text.split(`${i.grams} g ${inLang(i.name, lang)}`).length !== 2) problems.push(`${tag}: ${i.food}`);
            for (const s of kept) if (!text.includes(s[lang])) problems.push(`${tag}: ${s.en}`);
          }
        }
      }
    }
    expect(problems.slice(0, 5)).toEqual([]);
  });
  it('writes kitchen measures', () => {
    expect(measure('cumin', 0.5, 3).en).toBe('1½ tsp ground cumin');
    expect(measure('garlic', 1, 2).nl).toBe('2 teentjes knoflook');
    expect(measure('lime', 0.5, 1).nl).toBe('sap van ½ limoen');
  });
});

describe('finding foods', () => {
  it.each([['kip', 'chicken'], ['Kipfilet', 'chicken'], ['tomaten', 'tomato'], ['uien', 'onion'], ['ei', 'egg'], ['gehakt', 'mince'], ['brood', 'bread'], ['spaghetti', 'pasta'], ['rijst', 'rice'], ['aardappel', 'potatoes'], ['yoghurt', 'yoghurt'], ['champignon', 'mushrooms'], ['wrap', 'wraps'], ['ui', 'onion'], ['paprika', 'pepper'], ['kipfilets', 'chicken'], ['sperzieboon', 'greenbeans'], ['bloemkool', 'cauliflower'], ['ham', 'ham'], ['peer', 'pear'], ['appel', 'apple'], ['noten', 'nuts'], ['vis', 'fish'], ['zoete aardappel', 'sweetpotato'], ['AH biologische kipfilet naturel', 'chicken']])('%s', (typed, id) => {
    expect(findFood(typed)?.id).toBe(id);
  });
  it('does not guess from a longer name while someone is typing', () => {
    expect(findFood('kipfilet reepjes gemarineerd', false)).toBeUndefined();
    expect(findFood('spijkers')).toBeUndefined();
  });
});

describe('choosing meals', () => {
  it('fits usual ranges exactly, with amounts within reason', () => {
    for (const m of plan(request())) {
      expect(misses(mealMacros(m, 'serving'), DEFAULT_RANGES)).toEqual([]);
      expect(scoreOf(m)).toBeGreaterThanOrEqual(95);
    }
  });
  it('gives more protein by using more of what holds it', () => {
    const grams = (protein: number) => {
      const chicken = [add('chicken', 0, false)];
      const [m] = plan(request(chicken, { ranges: { ...DEFAULT_RANGES, protein: { from: protein, to: protein + 1 } } }));
      return mealMacros(m!, 'serving').protein;
    };
    expect(grams(12)).toBeGreaterThanOrEqual(60);
    expect(grams(4)).toBeLessThanOrEqual(25);
  });
  it('always has a nearest meal with an honest score, best first', () => {
    const meals = plan(request([], { ranges: { carbs: { from: 0, to: 1 }, fat: { from: 0, to: 1 }, protein: { from: 19, to: 20 } } }));
    const scores = meals.map((m) => scoreOf(m)!);
    expect(meals).toHaveLength(5);
    expect(scores[0]).toBeLessThan(100);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });
  it('works for several servings and whole-recipe ranges', () => {
    const r = request([], { servings: 4, basis: 'recipe', ranges: { carbs: { from: 36, to: 40 }, fat: { from: 12, to: 16 }, protein: { from: 28, to: 32 } } });
    for (const m of plan(r)) expect(misses(mealMacros(m, 'recipe'), r.ranges)).toEqual([]);
  });
  it('gives other dishes when asked again, and different ones in one list', () => {
    const first = plan(request()).map((m) => m.recipe!.dish);
    const second = plan(request(), 8, first).map((m) => m.recipe!.dish);
    expect(new Set([...first, ...second]).size).toBe(10);
  });
  it('uses every wanted ingredient in the exact amount', () => {
    for (const m of plan(request([add('salmon', 150), add('broccoli', 200)]))) {
      expect(m.ingredients.filter((i) => i.own).map((i) => [i.food, i.grams]).sort()).toEqual([['broccoli', 200], ['salmon', 150]]);
      expect(textOf(m, 'nl')).toContain('150 g zalmfilet');
      expect(ids(m)).toHaveLength(new Set(ids(m)).size);
    }
  });
  it('does not put potatoes in the place of pasta or a wrap', () => {
    for (const m of plan(request([add('gehakt', 150), add('aardappelen', 300)]))) {
      const dish = MAINS.find((d) => d.id === m.recipe!.dish)!;
      const slot = m.ingredients.find((i) => i.food === 'potatoes')!.slot!;
      if (slot === 'C') expect(dish.slots.find((s) => s.key === 'C')!.options.map((o) => food(o.id).cut)).toContain('potato');
    }
  });
  it('also places an unusual pair, for fewer points', () => {
    for (const m of plan(request([add('cottage cheese', 100), add('mussels', 100), add('banana', 80)]))) {
      expect(m.ingredients.filter((i) => i.own)).toHaveLength(3);
      expect(scoreOf(m)).toBeLessThan(100);
      for (const i of m.ingredients) expect(textOf(m, 'en')).toContain(`${i.grams} g ${inLang(i.name, 'en')}`);
    }
  });
  it('keeps the name and values of a product it does not know', () => {
    const own: Ingredient = { id: 'x', name: 'Snert van oma', kind: 'specific', wanted: true, grams: 100, per100: { carbs: 9, fat: 3, protein: 5 } };
    const [m] = plan(request([own]));
    expect(m!.ingredients.find((i) => i.own)).toMatchObject({ name: 'Snert van oma', grams: 100, per100: own.per100 });
    expect(textOf(m!, 'nl')).toContain('100 g Snert van oma');
  });
  it('turns a group into an actual food', () => {
    const fish = plan(request([add('fish', 150)])).map((m) => m.ingredients.find((i) => i.own)!);
    for (const i of fish) expect(food(i.food!).tags).toContain('fish');
  });
  it.each([
    ['vegan', ['meat', 'fish', 'shellfish', 'milk', 'egg', 'honey']],
    ['vegetarian', ['meat', 'fish', 'shellfish', 'rennet']],
    ['pescatarian', ['meat']],
  ] as const)('keeps %s meals %s-free', (diet, never) => {
    for (const seed of [1, 2, 3]) {
      for (const m of plan(request([], { complexity: 3 }, { diet }), seed)) {
        for (const id of ids(m)) expect(food(id).tags.filter((t) => (never as readonly string[]).includes(t)), `${m.recipe!.dish} ${id}`).toEqual([]);
      }
    }
  });
  it('leaves out allergens, unwanted foods and never-use items, in the seasonings too', () => {
    const r = request([add('rice', 0, false), add('nuts', 0, false)], { complexity: 3 }, { allergies: ['gluten', 'milk', 'sesame'], neverUse: ['koriander', 'ui'] });
    for (const seed of [1, 2, 3]) {
      for (const m of plan(r, seed)) {
        for (const id of ids(m)) {
          expect(food(id).tags.filter((t) => ['gluten', 'milk', 'sesame', 'nuts'].includes(t)), id).toEqual([]);
          expect(['rice', 'onion']).not.toContain(id);
        }
        expect(m.seasonings!.map((s) => inLang(s, 'nl')).join()).not.toMatch(/koriander/);
      }
    }
  });
  it('explains a wanted ingredient that clashes with the diet', () => {
    expect(planMeals(request([add('chicken', 100)], {}, { diet: 'vegan' }))).toMatchObject({ ok: false, reason: 'conflict' });
    expect(planMeals(request([], {}, { equipment: [], maxMinutes: 1 }))).toEqual({ ok: false, reason: 'filters' });
  });
  it('follows the time, equipment, complexity, spiciness and health that were asked', () => {
    for (const m of plan(request([], { complexity: 1, spice: 0 }, { maxMinutes: 30, equipment: ['hob'] }))) {
      expect(m.minutes).toBeLessThanOrEqual(30);
      expect(m).toMatchObject({ complexity: 1, spice: 0 });
    }
    for (const m of plan(request([], { complexity: 3, spice: 3 }))) expect(m).toMatchObject({ complexity: 3, spice: 3 });
    for (const m of plan(request([], { health: 3 }))) expect(healthOf(m.ingredients, 1)).toBe(3);
  });
});

describe('coverage', () => {
  it('has a close recipe for a wide spread of wishes', () => {
    const scores: number[] = [];
    for (let carbs = 3; carbs <= 18; carbs += 5) for (let fat = 1; fat <= 7; fat += 3) for (let protein = 4; protein <= 10; protein += 3) {
      const energy = carbs * 20 + fat * 45 + protein * 20;
      if (energy < 250 || energy > 900) continue;
      const range = (from: number) => ({ from, to: from + 1 });
      scores.push(scoreOf(plan(request([], { ranges: { carbs: range(carbs), fat: range(fat), protein: range(protein) } }, { mealCount: 1 }))[0]!)!);
    }
    expect(scores.filter((s) => s >= 95).length / scores.length).toBeGreaterThan(0.9);
    expect(Math.min(...scores)).toBeGreaterThan(80);
  }, 60_000);
});

describe('changing a meal', () => {
  const [meal] = plan(request());
  it('writes the steps again without Claude', () => {
    const draft = draftOf(meal!);
    const gone = draft.ingredients.splice(1, 1)[0]!;
    draft.ingredients.push({ name: food('cashews').name, grams: 33, per100: food('cashews').per100 });
    draft.ingredients[0]!.grams = 321;
    const next = withSteps(meal!, editMeal(meal!, draft));
    expect(textOf(next, 'nl')).toContain('33 g cashewnoten');
    expect(textOf(next, 'nl')).toContain('321 g');
    expect(textOf(next, 'nl')).not.toContain(`${gone.grams} g ${inLang(gone.name, 'nl')}`);
    expect(textOf(next, 'nl')).not.toMatch(/undefined|[{}]/);
  });
  it('still names everything when any one ingredient is taken out of any dish', () => {
    const problems: string[] = [];
    for (const d of MAINS) {
      const [pick] = combinations(d.slots, fixedIds(d));
      const all: MealIngredient[] = [...d.slots.map((s) => ({ slot: s.key, ...pick![s.key]! })), ...d.fixed.map((f) => ({ slot: f.id, ...f }))]
        .map(({ slot, id, grams }) => ({ name: food(id).name, grams, per100: food(id).per100, food: id, slot }));
      for (const gone of all) {
        const ingredients = all.filter((i) => i !== gone);
        const meal: Meal = { id: '', name: '', minutes: 1, servings: 1, ingredients, seasonings: [], steps: [], recipe: { dish: d.id, sides: [], spice: d.heat[0] } };
        const text = textOf({ ...meal, steps: stepsOf(meal)! }, 'nl');
        for (const i of ingredients) if (text.split(`${i.grams} g ${inLang(i.name, 'nl')}`).length !== 2) problems.push(`${d.id} without ${gone.food}: ${i.food}`);
      }
    }
    expect(problems).toEqual([]);
  });
  it('keeps the steps of a meal that Claude once wrote', () => {
    const old: Meal = { id: 'c', name: 'Soup', minutes: 5, servings: 1, ingredients: [{ name: 'leek', grams: 50, per100: { carbs: 1, fat: 0, protein: 0 } }], steps: [{ text: 'Cook.' }] };
    const next = withSteps(old, { ...old, ingredients: [...old.ingredients, { name: 'peas', grams: 40, per100: { carbs: 9, fat: 0, protein: 5 } }], steps: [] });
    expect(next.steps).toHaveLength(2);
    expect(textOf(next, 'en')).toContain('40 g peas');
  });
});

it('knows Dutch names from the supermarket', () => {
  const names = {
    achterham: 'ham', beenham: 'ham', spekblokjes: 'bacon', kipfiletblokjes: 'chicken', kipdijfilet: 'thigh', rundergehakt: 'beefmince', krieltjes: 'potatoes',
    zalmfilet: 'salmon', 'magere kwark': 'quark', cherrytomaten: 'cherrytomato', basmatirijst: 'basmati', 'volkoren pasta': 'wholepasta', 'Griekse yoghurt': 'greekyoghurt',
  };
  expect(Object.fromEntries(Object.keys(names).map((n) => [n, findFood(n)?.id]))).toEqual(names);
});
