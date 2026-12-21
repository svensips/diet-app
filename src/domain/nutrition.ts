import { MACROS, type Basis, type Ingredient, type Macro, type Macros, type Meal, type Ranges } from './types.js';

export const STEP = 5;
const KCAL: Macros = { carbs: 4, fat: 9, protein: 4 };
const SCALE: Macros = { carbs: 150, fat: 100, protein: 100 };
// Guards against floating-point noise such as 3 * 1.1 = 3.3000000000000003.
const EPS = 1e-6;

export const perMacro = <T>(fn: (m: Macro) => T): Record<Macro, T> => ({
  carbs: fn('carbs'),
  fat: fn('fat'),
  protein: fn('protein'),
});

export const totalMacros = (items: { grams: number; per100: Macros }[]): Macros =>
  perMacro((m) => items.reduce((sum, i) => sum + (i.per100[m] * i.grams) / 100, 0));

export const kcal = (macros: Macros): number => MACROS.reduce((sum, m) => sum + macros[m] * KCAL[m], 0);

export const low = (range: number) => range * STEP;
export const high = (range: number) => (range + 1) * STEP;
export const rangeOf = (grams: number) => Math.floor(grams / STEP + EPS);

export const kcalRange = (ranges: Ranges): [number, number] => [
  kcal(perMacro((m) => low(ranges[m]))),
  kcal(perMacro((m) => high(ranges[m]))),
];

/** What to divide a whole recipe by to get the unit the sliders use. */
export const divisor = (basis: Basis, servings: number) => (basis === 'serving' ? servings : 1);

/** The lowest range each slider may take, given the wanted ingredients. */
export function floors(ingredients: Ingredient[], basis: Basis, servings: number): Ranges {
  const total = totalMacros(ingredients.filter((i) => i.wanted));
  return perMacro((m) => rangeOf(total[m] / divisor(basis, servings)));
}

/** The user's own choice, raised to the floor where the ingredients need it. */
export const effective = (choice: Ranges, floor: Ranges): Ranges =>
  perMacro((m) => Math.max(choice[m], floor[m]));

/** Highest slider position. Grows for whole recipes and for large ingredients. */
export function scaleTop(m: Macro, basis: Basis, servings: number, floor: number): number {
  const grams = SCALE[m] * (basis === 'recipe' ? servings : 1);
  return Math.max(grams / STEP - 1, floor + 4);
}

/** Converts ranges when the user flips between per serving and whole recipe. */
export function convertBasis(ranges: Ranges, to: Basis, servings: number): Ranges {
  const factor = to === 'recipe' ? servings : 1 / servings;
  return perMacro((m) => rangeOf((low(ranges[m]) + STEP / 2) * factor));
}

/** Meal nutrition in the unit the sliders use. */
export function mealMacros(meal: Meal, basis: Basis): Macros {
  const total = totalMacros(meal.ingredients);
  return perMacro((m) => total[m] / divisor(basis, meal.servings));
}

/** Nutrients that fall outside the chosen ranges, both ends included. */
export const misses = (macros: Macros, ranges: Ranges): Macro[] =>
  MACROS.filter((m) => macros[m] < low(ranges[m]) - EPS || macros[m] > high(ranges[m]) + EPS);

/** Middle of the ranges, converted to grams for the whole recipe. */
export const targetMacros = (ranges: Ranges, basis: Basis, servings: number): Macros =>
  perMacro((m) => (low(ranges[m]) + STEP / 2) * divisor(basis, servings));

/** 0 when every nutrient is in the middle of its range. */
export const distance = (macros: Macros, ranges: Ranges): number =>
  MACROS.reduce((sum, m) => sum + Math.abs(macros[m] - low(ranges[m]) - STEP / 2), 0);
