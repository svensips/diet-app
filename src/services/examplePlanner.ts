import {
  distance, divisor, high, low, mealMacros, misses, perMacro, totalMacros,
} from '../domain/nutrition';
import { MACROS, type Diet, type Lang, type Macros, type Meal, type MealIngredient, type MealRequest, type Step, type Text } from '../domain/types';
import { FOODS, GENERICS, findFood, food, type Food } from './exampleFoods';
import { TEMPLATES, type Template } from './exampleRecipes';
import type { MealsResult, Planner } from './planner';

const DIET_AVOIDS: Record<Diet, string[]> = {
  everything: [],
  pescatarian: ['meat'],
  vegetarian: ['meat', 'fish', 'shellfish'],
  vegan: ['meat', 'fish', 'shellfish', 'milk', 'egg'],
};

interface Own {
  food: Food;
  grams: number;
}

const both = (fn: (lang: Lang) => string) => ({ en: fn('en'), nl: fn('nl') });
const str = (name: Text) => (typeof name === 'string' ? name : name.en);

function avoided(request: MealRequest) {
  const { settings, ingredients } = request;
  const blocked = new Set<string>([...DIET_AVOIDS[settings.diet], ...settings.allergies]);
  const names = [...settings.neverUse, ...ingredients.filter((i) => !i.wanted).map((i) => str(i.name))];
  for (const name of names) {
    const match = findFood(name);
    if (match) blocked.add(match.id);
  }
  return (f: Food) => blocked.has(f.id) || f.tags.some((tag) => blocked.has(tag));
}

/** Box-constrained least squares by coordinate descent: amounts that bring the meal closest to the target. */
function solve(knobs: Food[], fixed: Macros, target: Macros, servings: number): number[] {
  const grams = knobs.map(() => 0);
  for (let round = 0; round < 400; round++) {
    knobs.forEach((knob, k) => {
      let top = 0;
      let bottom = 0;
      for (const m of MACROS) {
        const others = knobs.reduce((s, o, j) => (j === k ? s : s + (o.per100[m] * grams[j]!) / 100), fixed[m]);
        const a = knob.per100[m] / 100;
        top += a * (target[m] - others);
        bottom += a * a;
      }
      grams[k] = Math.min(knob.max * servings, Math.max(0, top / bottom));
    });
  }
  return grams.map(Math.round);
}

function build(template: Template, own: Own[], request: MealRequest, avoid: (f: Food) => boolean): Meal | null {
  const { ranges, basis, servings } = request;
  const ownIds = new Set(own.map((o) => o.food.id));
  const knobs = [template.carb, template.protein, template.fat].map(food)
    .filter((f) => !ownIds.has(f.id) && !avoid(f));
  const extras = Object.entries(template.extras).map(([id, grams]) => ({ food: food(id), grams: grams * servings }))
    .filter((e) => !ownIds.has(e.food.id) && !avoid(e.food));
  const target = perMacro((m) => ((low(ranges[m]) + high(ranges[m])) / 2) * divisor(basis, servings));

  // Fewer vegetables make room when the carb range is very low.
  let best: Meal | null = null;
  for (const share of [1, 0.5, 0]) {
    const fixed = [...own, ...extras.map((e) => ({ ...e, grams: Math.round(e.grams * share) }))];
    const amounts = solve(knobs, totalMacros(fixed.map((f) => ({ grams: f.grams, per100: f.food.per100 }))), target, servings);
    const all = [...fixed, ...knobs.map((f, i) => ({ food: f, grams: amounts[i]! }))].filter((f) => f.grams > 0);
    const ingredients: MealIngredient[] = all.map((f) => ({
      name: f.food.name, grams: f.grams, per100: f.food.per100, own: ownIds.has(f.food.id),
    }));
    const meal: Meal = {
      id: '', name: '', minutes: template.minutes, servings, ingredients,
      steps: writeSteps(template, new Map(all.map((f) => [f.food.id, f])), own),
    };
    if (!best || distance(mealMacros(meal, basis), ranges) < distance(mealMacros(best, basis), ranges)) {
      best = { ...meal, name: writeName(template, own, all) };
    }
    if (misses(mealMacros(meal, basis), ranges).length === 0) break;
  }
  return best && { ...best, id: `${template.id}:${best.ingredients.map((i) => `${str(i.name)}${i.grams}`).join(',')}` };
}

function writeName(template: Template, own: Own[], used: Own[]) {
  const main = own.length ? own.slice(0, 2).map((o) => o.food) : used.filter((u) => u.food.id === template.protein).map((u) => u.food);
  return both((lang) => {
    const names = main.map((f) => f.name[lang]).join(lang === 'en' ? ' and ' : ' en ');
    return names ? `${template.base[lang]} ${lang === 'en' ? 'with' : 'met'} ${names}` : template.base[lang];
  });
}

function writeSteps(template: Template, used: Map<string, Own>, own: Own[]): Step[] {
  const steps: Step[] = [];
  const mentioned = new Set<string>();
  let previousKept = true;
  for (const { text, timer } of template.steps) {
    const ids = [...text.en.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!);
    const present = ids.every((id) => used.has(id));
    // A step without its own foods continues the step before it.
    const keep = ids.length ? present : previousKept;
    if (ids.length) previousKept = present;
    if (!keep) continue;
    ids.forEach((id) => mentioned.add(id));
    steps.push({
      text: both((lang) => text[lang].replace(/\{(\w+)\}/g, (_, id: string) => amount(used.get(id)!, lang))),
      timerMinutes: timer,
    });
  }
  const rest = [...used.values()].filter((u) => !mentioned.has(u.food.id));
  if (rest.length) {
    const list = (lang: Lang) => rest.map((u) => amount(u, lang)).join(', ');
    const mine = rest.some((u) => own.includes(u));
    steps.push({
      text: both((lang) => lang === 'en'
        ? `Prepare ${list('en')}${mine ? ', cook it if needed,' : ''} and add it to the meal.`
        : `Maak ${list('nl')} klaar${mine ? ', verhit het als dat nodig is,' : ''} en voeg toe aan het gerecht.`),
    });
  }
  steps.push({
    text: { en: 'Season with herbs, pepper and salt, and serve.', nl: 'Breng op smaak met kruiden, peper en zout en serveer.' },
  });
  return steps;
}

const amount = (o: Own, lang: Lang) => `${o.grams} g ${o.food.name[lang]}`;

export function planMeals(request: MealRequest): MealsResult {
  const { settings, ranges, basis } = request;
  const avoid = avoided(request);
  const wanted = request.ingredients.filter((i) => i.wanted && i.grams > 0);

  // Every wanted ingredient must be usable. A generic one takes a different member per recipe.
  const options: { grams: number; foods: Food[] }[] = [];
  for (const item of wanted) {
    const match = findFood(str(item.name));
    const custom: Food = {
      id: item.id, name: typeof item.name === 'string' ? { en: item.name, nl: item.name } : item.name,
      kind: 'specific', per100: item.per100, tags: match?.tags ?? [], max: 0,
    };
    const members = match?.kind === 'generic' ? FOODS.filter((f) => f.tags.includes(match.id)) : [match ?? custom];
    const foods = members.filter((f) => !avoid(f));
    if (!foods.length) return { ok: false, reason: 'conflict', name: item.name };
    options.push({ grams: item.grams, foods });
  }

  const templates = TEMPLATES.filter((t) =>
    (!settings.maxMinutes || t.minutes <= settings.maxMinutes)
    && t.equipment.every((e) => settings.equipment.includes(e))
    // With nothing added, a recipe needs its main ingredient.
    && (wanted.length > 0 || !avoid(food(t.protein))));
  if (!templates.length) return { ok: false, reason: 'filters' };

  const built = templates.flatMap((template, i) => {
    const most = Math.max(1, ...options.map((o) => o.foods.length));
    const tries = Array.from({ length: most }, (_, k) => {
      const own: Own[] = [];
      for (const o of options) {
        const pick = o.foods[(i + k) % o.foods.length]!;
        const same = own.find((x) => x.food.id === pick.id);
        if (same) same.grams += o.grams;
        else own.push({ food: pick, grams: o.grams });
      }
      return build(template, own, request, avoid);
    }).filter((m): m is Meal => m !== null);
    const score = (m: Meal) => distance(mealMacros(m, basis), ranges);
    const fits = tries.filter((m) => misses(mealMacros(m, basis), ranges).length === 0);
    // The first fit keeps variety across recipes; otherwise report the nearest miss.
    return fits.slice(0, 1).concat(fits.length ? [] : tries.sort((a, b) => score(a) - score(b)).slice(0, 1));
  });

  const score = (m: Meal) => distance(mealMacros(m, basis), ranges);
  const sorted = built.sort((a, b) => score(a) - score(b));
  const fitting = sorted.filter((m) => misses(mealMacros(m, basis), ranges).length === 0);
  if (fitting.length) return { ok: true, meals: fitting.slice(0, settings.mealCount) };
  const nearest = sorted[0];
  const macro = nearest ? misses(mealMacros(nearest, basis), ranges)[0] : undefined;
  return macro ? { ok: false, reason: 'range', macro } : { ok: false, reason: 'filters' };
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

export const examplePlanner: Planner = {
  isExample: true,
  suggestions: () => [...GENERICS, ...FOODS].map((f) => f.name),
  async lookup(name) {
    const found = findFood(name);
    return found ? { name: found.name, kind: found.kind, per100: found.per100 } : null;
  },
  async readPhoto() {
    await pause(700);
    const ham = food('ham');
    return { name: ham.name, kind: ham.kind, per100: ham.per100, packageGrams: 1000, weightGuessed: true };
  },
  async createMeals(request) {
    await pause(500);
    return planMeals(request);
  },
};
