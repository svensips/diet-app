import { fitAmounts } from '../domain/fit';
import type { HealthGroup } from '../domain/health';
import { complexityOf, type Spice } from '../domain/levels';
import { mealMacros, misses, targets, totalMacros } from '../domain/nutrition';
import { PENALTY, scoreOf } from '../domain/score';
import type { Diet, Lang, Macros, Meal, MealIngredient, MealRequest, Step } from '../domain/types';
import type { FoodInfo, MealsResult } from '../services/planner';
import { EXTRAS, MAINS, combinations, dishById, type Dish, type Portion } from './catalogue';
import { FOODS, findFood, food, nameMatcher, type Food, type FoodClass } from './foods';
import { measure, seasoning } from './seasonings';
import { itemOf, writeSteps, type Part } from './steps';

type Both = Record<Lang, string>;

const DIET_AVOIDS: Record<Diet, string[]> = {
  everything: [],
  pescatarian: ['meat', 'rennet'],
  vegetarian: ['meat', 'fish', 'shellfish', 'rennet'],
  vegan: ['meat', 'fish', 'shellfish', 'milk', 'egg', 'honey', 'rennet'],
};

/** Least and most of an ingredient, as times the amount in the recipe. What carries the taste moves least. */
const LIMITS: Record<FoodClass, [least: number, most: number]> = {
  meat: [0.5, 2.5], stew: [0.5, 2.2], mince: [0.5, 2.2], white: [0.5, 2.2], oily: [0.5, 2], shell: [0.5, 2.2], plant: [0.5, 2.2],
  cured: [0.4, 1.5], tinned: [0.5, 2], egg: [0.5, 2.2], legume: [0.4, 2],
  carb: [0.35, 2.3], veg: [0.6, 1.7], base: [0.6, 1.5], raw: [0.6, 1.6], fruit: [0.4, 2],
  fat: [0.4, 2.3], nuts: [0.3, 2.2], dairy: [0.5, 2], cheese: [0.3, 2], sauce: [0.5, 1.6], taste: [0.7, 1.4],
};

/** Bread that holds the filling: with much less of it there is no wrap or pizza left. */
const HOLDERS: Record<string, [number, number]> = {
  wraps: [0.65, 1.8], corntortilla: [0.65, 1.8], buns: [0.9, 1.9], pizzabase: [0.6, 1.8], filo: [0.7, 1.5], pita: [0.5, 2], bread: [0.4, 2], ciabatta: [0.4, 2],
};
const limitsOf = (f: Food) => HOLDERS[f.id] ?? LIMITS[f.cls];

/** What takes the place of a food that someone cannot or will not eat, without changing the dish much. */
const SWAPS: Record<string, string[]> = {
  honey: ['maple', 'sugar'], butter: ['oil'], milk: ['soymilk'], parmesan: ['gouda'],
  yoghurt: ['soyyoghurt'], greekyoghurt: ['soyyoghurt'], quark: ['soyyoghurt'], skyr: ['soyyoghurt'],
  cream: ['coconutmilk'], soysauce: ['tamari'], eggnoodles: ['ricenoodles'], fishsauce: ['soysauce', 'tamari'],
  sesameoil: ['sunoil'], peanuts: ['cashews', 'pumpkinseeds'], cashews: ['peanuts', 'pumpkinseeds'], almonds: ['pumpkinseeds'], walnuts: ['pumpkinseeds'],
  peanutbutter: ['tahini'], mayo: ['soyyoghurt'],
};

const WHOLE = ['brownrice', 'quinoa', 'wholepasta', 'bulgur', 'oats', 'bread', 'potatoes', 'sweetpotato'];
const SUGARY = ['honey', 'maple', 'sugar', 'hoisin', 'sweetsoy', 'ketchup', 'bbq', 'teriyaki', 'raisins', 'dates', 'granola'];
const PROCESSED = ['ham', 'bacon', 'chorizo', 'smokedsausage'];

export function healthGroup(f: Food): HealthGroup {
  if (PROCESSED.includes(f.id)) return 'processed';
  if (SUGARY.includes(f.id)) return 'sugar';
  if (f.cls === 'fruit') return 'fruit';
  if (f.cls === 'legume' || WHOLE.includes(f.id)) return 'whole';
  if (['veg', 'base', 'raw'].includes(f.cls)) return 'vegetable';
  if (f.tags.includes('meat') || f.tags.includes('milk') || f.id === 'coconutmilk') return 'animalfat';
  return f.per100.carbs > 30 ? 'refined' : 'good';
}

export const infoOf = (f: Food): FoodInfo => ({
  name: f.name, kind: f.kind, per100: f.per100, ...(f.kind === 'specific' ? { food: f.id, health: healthGroup(f) } : {}),
});

/** Stands for something the app's own list does not hold. It is served next to the dish. */
const UNKNOWN: Food = { ...food('capers'), id: '', tags: [], cls: 'sauce' };

/** Something the user wants in every meal. */
interface Own {
  /** Foods it can stand for: one, or every member of a group. */
  choices: Food[];
  grams: number;
  /** Set when it is a product of the user's own, with its own name and values. */
  name?: MealIngredient['name'];
  per100?: Macros;
}

interface Line {
  slot: string;
  food: Food;
  /** For the whole recipe. */
  grams: number;
  own?: Own;
  /** A role next to the usual one can have other limits. */
  limits: [number, number];
}

const ANIMAL: FoodClass[] = ['meat', 'stew', 'mince', 'white', 'oily', 'shell', 'plant', 'cured', 'tinned', 'egg', 'legume'];
const GREENS: FoodClass[] = ['veg', 'raw', 'base'];
const SWEET: FoodClass[] = ['fruit', 'nuts', 'dairy'];

function avoiding(request: MealRequest) {
  const { settings, ingredients } = request;
  const tags = new Set<string>([...DIET_AVOIDS[settings.diet], ...settings.allergies]);
  const ids = new Set<string>();
  const names = [
    ...settings.neverUse,
    ...ingredients.filter((i) => !i.wanted).flatMap((i) => (typeof i.name === 'string' ? [i.name] : [i.name.en, i.name.nl])),
  ];
  for (const name of names) {
    const match = findFood(name);
    if (match?.kind === 'generic') tags.add(match.id);
    else if (match) ids.add(match.id);
  }
  const named = nameMatcher(names);
  return {
    food: (f: Food) => ids.has(f.id) || f.tags.some((tag) => tags.has(tag)) || named(f.name) || named(f.short),
    seasoning: (id: string) => seasoning(id).tags.some((tag) => tags.has(tag)) || named(seasoning(id).name),
  };
}
type Avoid = ReturnType<typeof avoiding>;

/** Extra chilli to bring a dish from its own heat to the one that is asked. */
function chilli(dish: Dish, spice: Spice): Portion[] {
  const [least] = dish.heat;
  if (spice <= least) return [];
  if (spice === 1) return [{ id: 'chiliflakes', grams: 0.25 }];
  return spice === 2 ? [{ id: 'redchilli', grams: 0.5 }] : [{ id: 'redchilli', grams: 1 }, { id: 'cayenne', grams: 0.25 }];
}

const seasoningsOf = (dish: Dish, spice: Spice) => ({ cook: [...dish.cook, ...chilli(dish, spice)], finish: dish.finish });

/** The seasonings of a dish with its side dishes, in kitchen measures. `keep` can leave some out. */
export function season(main: Dish, sides: Dish[], spice: Spice, servings: number, keep: (id: string, text: Both) => boolean) {
  const seen = new Set<string>();
  const texts = (list: Portion[]) => list.flatMap(({ id, grams }) => {
    const text = measure(id, grams, servings);
    // The same line twice would look like a mistake in the list.
    return keep(id, text) ? [text] : [];
  });
  const { cook, finish } = seasoningsOf(main, spice);
  const parts: Part[] = [{ dish: main, cook: texts(cook) }, ...sides.map((dish) => ({ dish, cook: texts(dish.cook) }))];
  const end = texts(finish);
  const all = [...parts.flatMap((p) => p.cook), ...end].filter((t) => !seen.has(t.en) && seen.add(t.en));
  return { parts, finish: end, all };
}

/** A food for a place in the recipe, or what can take its place. Null when there is nothing. */
function allowed(id: string, avoid: Avoid, taken: string[]): Food | null {
  const f = food(id);
  if (!avoid.food(f)) return f;
  return (SWAPS[id] ?? []).map(food).find((s) => !avoid.food(s) && !taken.includes(s.id)) ?? null;
}

/** Which times a dish asks of the food in a slot. */
const needs = (dish: Dish, key: string) => ({
  oven: dish.steps.some((s) => s.timer?.startsWith('oven:') && s.timer.slice(5).split('+').includes(key)),
});

const cache = new WeakMap<Dish, Map<string, { cls: Set<FoodClass>; cuts: Set<string>; oven: boolean }>>();
function slotKind(dish: Dish, key: string) {
  if (!cache.has(dish)) cache.set(dish, new Map(dish.slots.map((s) => [s.key, { cls: new Set(s.options.map((o) => food(o.id).cls)), cuts: new Set(s.options.map((o) => food(o.id).cut)), oven: needs(dish, s.key).oven }])));
  return cache.get(dish)!.get(key)!;
}

interface Candidate {
  meal: Meal;
  dish: Dish;
  main: string;
  score: number;
  /** Inside every range that was asked. */
  fits: boolean;
}

/** Points within which two meals are equally good, so that variety decides. */
const EVEN = 3;

/** The best ones that are as good as equal. A recipe inside the ranges goes before one that just misses. */
function leaders(list: Candidate[]): Candidate[] {
  const top = Math.max(...list.map((c) => c.score));
  const even = list.filter((c) => c.score >= top - EVEN);
  return even.some((c) => c.fits) ? even.filter((c) => c.fits) : even;
}

/** Gives every wanted ingredient a place in the dish. The points say how well that works. */
function place(dish: Dish, own: Own[], turn: number) {
  const slots = new Map<string, Line>();
  const fixed = new Map<string, Line>();
  const extra: Line[] = [];
  let penalty = 0;
  const sweet = dish.kitchens.includes('sweet');
  for (const o of own) {
    const from = turn % o.choices.length;
    const choices = [...o.choices.slice(from), ...o.choices.slice(0, from)];
    const line = (f: Food, slot: string): Line => ({ slot, food: f, grams: o.grams, own: o, limits: [1, 1] });
    const inSlot = (test: (f: Food, key: string) => boolean) => {
      for (const s of dish.slots) {
        const f = slots.has(s.key) ? undefined : choices.find((c) => test(c, s.key));
        if (!f) continue;
        slots.set(s.key, line(f, s.key));
        return true;
      }
      return false;
    };
    const always = choices.find((c) => dish.fixed.some((p) => p.id === c.id) && !fixed.has(c.id));
    if (always) { fixed.set(always.id, line(always, always.id)); continue; }
    if (inSlot((f, key) => dish.slots.find((s) => s.key === key)!.options.some((p) => p.id === f.id))) continue;
    if (inSlot((f, key) => slotKind(dish, key).cls.has(f.cls)
      // Potatoes do not go where a wrap or pasta belongs.
      && (f.cls !== 'carb' || slotKind(dish, key).cuts.has(f.cut)) && (!slotKind(dish, key).oven || f.oven !== null))) { penalty += 1; continue; }
    const f = choices[0]!;
    const green = GREENS.includes(f.cls);
    const host = dish.slots.find((s) => (green ? GREENS : ANIMAL.includes(f.cls) ? ANIMAL : []).some((c) => slotKind(dish, s.key).cls.has(c)));
    if (sweet && !SWEET.includes(f.cls)) penalty += PENALTY.clash;
    else if (host && !(slotKind(dish, host.key).oven && f.oven === null)) penalty += green ? PENALTY.extra : PENALTY.extra * 2;
    else if (f.cls !== 'fat' && f.cls !== 'taste') penalty += PENALTY.aside;
    // Boiled eggs and the like are not stirred through a pan, so they go next to the dish.
    extra.push(line(f, host && !sweet && f.cls !== 'egg' ? `${host.key}+` : ''));
  }
  return { slots, fixed, extra, penalty };
}

function nameOf(dish: Dish, lines: Line[], sides: Dish[]): Both {
  const say = (lang: Lang) => {
    const text = dish.name[lang].replace(/\{(\w)\}/g, (_, key: string) => {
      const line = lines.find((l) => l.slot === key);
      if (!line) return '';
      return line.own?.name === undefined ? line.food.short[lang] : typeof line.own.name === 'string' ? line.own.name : line.own.name[lang];
    });
    const added = sides.map((s) => s.name[lang]).join(lang === 'nl' ? ' en ' : ' and ');
    const full = added ? `${text}, plus ${added}` : text;
    return full[0]!.toLocaleUpperCase() + full.slice(1);
  };
  return { en: say('en'), nl: say('nl') };
}

const PIECE: Record<string, number> = { egg: 55 };

/** Amounts people can weigh: steps of 5 g, and whole eggs. */
function tidy(line: Line): number {
  const piece = PIECE[line.food.id];
  if (piece) return Math.max(1, Math.round(line.grams / piece)) * piece;
  return line.grams >= 25 ? Math.round(line.grams / 5) * 5 : Math.max(1, Math.round(line.grams));
}

const toIngredient = (l: Line): MealIngredient => ({
  name: l.own?.name ?? l.food.name, grams: l.grams, per100: l.own?.per100 ?? l.food.per100,
  slot: l.slot, ...(l.food === UNKNOWN ? {} : { food: l.food.id, health: healthGroup(l.food) }), ...(l.own ? { own: true } : {}),
});

/** Every version of a dish with these wishes, with its best amounts. */
function versions(dish: Dish, own: Own[], request: MealRequest, avoid: Avoid, turn: number): Candidate[] {
  const { ranges, basis, servings } = request;
  const spice = Math.min(dish.heat[1], Math.max(dish.heat[0], request.spice)) as Spice;
  const placed = place(dish, own, turn);
  const mine = [...placed.slots.values(), ...placed.fixed.values(), ...placed.extra].map((l) => l.food.id);

  const fixed: Line[] = [];
  for (const p of dish.fixed) {
    const line = placed.fixed.get(p.id);
    if (line) { fixed.push(line); continue; }
    if (p.optional && request.complexity === 1) continue;
    const f = allowed(p.id, avoid, [...mine, ...dish.fixed.map((x) => x.id)]);
    if (!f && p.optional) continue;
    if (!f) return [];
    // Already there as something the user added.
    if (mine.includes(f.id)) continue;
    fixed.push({ slot: p.id, food: f, grams: p.grams * servings, limits: limitsOf(f) });
  }
  const taken = [...mine, ...fixed.map((l) => l.food.id)];
  const open = dish.slots.filter((s) => !placed.slots.has(s.key)).map((s) => ({ key: s.key, options: s.options.filter((o) => !avoid.food(food(o.id))) }));

  const target = targets(ranges, basis, servings);
  const found: Candidate[] = [];
  const keep = (id: string) => !avoid.seasoning(id);
  const plain = season(dish, [], spice, servings, keep).all;
  for (const picks of combinations(open, taken)) {
    const lines: Line[] = [
      ...dish.slots.map((s): Line => placed.slots.get(s.key)
        ?? { slot: s.key, food: food(picks[s.key]!.id), grams: picks[s.key]!.grams * servings, limits: limitsOf(food(picks[s.key]!.id)) }),
      ...placed.extra,
      ...fixed,
    ];
    const sides: Dish[] = [];
    const seasonings = () => (sides.length ? season(dish, sides, spice, servings, keep).all : plain);
    if (request.complexity === 3) {
      const suited = EXTRAS.filter((e) => e.kitchens.some((k) => dish.kitchens.includes(k)));
      for (let n = 0; n < suited.length && sides.length < 2 && complexityOf(lines.length, seasonings().length) < 3; n++) {
        const side = suited[(n + turn) % suited.length]!;
        const minutes = dish.minutes + [...sides, side].reduce((sum, s) => sum + s.minutes, 0);
        if (request.settings.maxMinutes && minutes > request.settings.maxMinutes) continue;
        const foods = side.fixed.map((p) => ({ p, f: allowed(p.id, avoid, []) }));
        if (foods.some(({ f }) => !f || lines.some((l) => l.food.id === f.id))) continue;
        sides.push(side);
        lines.push(...foods.map(({ p, f }): Line => ({ slot: p.id, food: f!, grams: p.grams * servings, limits: limitsOf(f!) })));
      }
    }

    const free = lines.filter((l) => !l.own);
    const total = totalMacros(lines.filter((l) => l.own).map((l) => ({ grams: l.grams, per100: l.own!.per100 ?? l.food.per100 })));
    const amounts = fitAmounts(
      free.map((l) => ({ per100: l.food.per100, grams: l.grams, min: l.grams * l.limits[0], max: l.grams * l.limits[1] })), total, target,
    );
    const fitted = lines.map((l) => ({ ...l, grams: l.own ? l.grams : amounts[free.indexOf(l)]! }));
    const round = fitted.map((l) => (l.own ? l : { ...l, grams: tidy(l) }));

    const used = seasonings();
    const complexity = complexityOf(lines.length, used.length);
    const build = (list: Line[]): Meal => ({
      id: '', name: '', minutes: dish.minutes + sides.reduce((sum, s) => sum + s.minutes, 0), servings,
      ingredients: list.map(toIngredient), seasonings: used, complexity, spice, steps: [],
      goal: { ranges, basis, health: request.health },
      penalty: placed.penalty + Math.abs(complexity - request.complexity) * PENALTY.complexity + Math.abs(spice - request.spice) * PENALTY.spice,
      recipe: { dish: dish.id, sides: sides.map((s) => s.id), spice },
    });
    // Round amounts are nicer, unless they push the meal out of a range.
    const neat = build(round);
    const fits = !misses(mealMacros(neat, basis), ranges).length;
    const exact = fits ? neat : build(fitted);
    const meal = scoreOf(neat)! >= scoreOf(exact)! ? neat : exact;
    found.push({ meal: { ...meal, name: nameOf(dish, lines, sides) }, dish, main: lines.find((l) => l.slot === 'P')?.food.id ?? dish.id, score: scoreOf(meal)!, fits: fits || !misses(mealMacros(meal, basis), ranges).length });
  }
  return found;
}

/** The steps for a meal from the app's own recipes, also after ingredients were changed. */
export function stepsOf(meal: Meal): Step[] | null {
  const main = meal.recipe && dishById(meal.recipe.dish);
  if (!meal.recipe || !main) return null;
  const sides = meal.recipe.sides.map(dishById).filter((d) => d !== undefined);
  const kept = new Set((meal.seasonings ?? []).map((s) => (typeof s === 'string' ? s : s.en)));
  const { parts, finish } = season(main, sides, meal.recipe.spice, meal.servings, (_, text) => kept.has(text.en));
  return writeSteps(parts, meal.ingredients.map((i) => itemOf(i, findFood(typeof i.name === 'string' ? i.name : i.name.en))), finish);
}

/**
 * The meals that come closest to the request, best first. There is always one, unless diet, time or equipment rule out everything.
 * `seen` holds dishes that were shown lately: others go first when they are as good.
 */
export function planMeals(request: MealRequest, seen: string[] = [], random: () => number = Math.random): MealsResult {
  const { settings } = request;
  const avoid = avoiding(request);

  const own: Own[] = [];
  for (const item of request.ingredients.filter((i) => i.wanted && i.grams > 0)) {
    const match = findFood(typeof item.name === 'string' ? item.name : item.name.en);
    const group = match && (item.kind === 'generic' || match.kind === 'generic');
    const tags = group && match.kind === 'specific' ? FOODS.filter((f) => f.cls === match.cls) : FOODS.filter((f) => match && f.tags.includes(match.id));
    const members = group ? tags : match ? [match] : [];
    const choices = (members.length ? members : [UNKNOWN]).filter((f) => !avoid.food(f));
    if (!choices.length) return { ok: false, reason: 'conflict', name: item.name };
    // A product with its own label values keeps its name and those values.
    const same = !group && match && JSON.stringify(match.per100) === JSON.stringify(item.per100);
    own.push({ choices, grams: item.grams, ...(group && match ? {} : same ? {} : { name: item.name, per100: item.per100 }) });
  }

  const dishes = MAINS.filter((d) =>
    (!settings.maxMinutes || d.minutes <= settings.maxMinutes)
    && d.equipment.every((e) => settings.equipment.includes(e))
    // With no spiciness asked, a spicy meal is never shown.
    && (request.spice > 0 || d.heat[0] === 0));

  const turn = Math.floor(random() * 1000);
  // "Any fish" can be several kinds, and not every kind fits the ranges.
  const tries = Math.min(4, Math.max(1, ...own.map((o) => o.choices.length)));
  const luck = new Map(dishes.map((d) => [d.id, random()]));
  const best = dishes.flatMap((dish, n) => {
    const even = leaders(Array.from({ length: tries }, (_, k) => versions(dish, own, request, avoid, turn + n + k)).flat());
    // Any of the equally good versions, so that it is not always chicken.
    return even.length ? [even[Math.floor(random() * even.length)]!] : [];
  });
  if (!best.length) return { ok: false, reason: 'filters' };

  const age = (c: Candidate) => seen.lastIndexOf(c.dish.id);
  const picked: Candidate[] = [];
  let left = best;
  while (picked.length < settings.mealCount && left.length) {
    const even = leaders(left);
    const same = (c: Candidate) => picked.filter((p) => p.main === c.main).length + picked.filter((p) => p.dish.kitchens[0] === c.dish.kitchens[0]).length;
    even.sort((a, b) => age(a) - age(b) || same(a) - same(b) || luck.get(a.dish.id)! - luck.get(b.dish.id)!);
    const next = even[0]!;
    picked.push(next);
    left = left.filter((c) => c !== next);
  }
  return {
    ok: true,
    meals: picked.sort((a, b) => b.score - a.score).map(({ meal }) => {
      const ready = { ...meal, id: crypto.randomUUID() };
      return { ...ready, steps: stepsOf(ready) ?? [] };
    }),
  };
}
