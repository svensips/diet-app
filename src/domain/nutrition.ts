import { MACROS, type Basis, type Ingredient, type Macro, type Macros, type Meal, type Range, type Ranges } from './types.js';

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

/**
 * Whether the calories on a label belong to these amounts. A misread digit usually breaks this.
 * Fibre and alcohol also hold calories, so some difference is normal.
 */
export const fitsLabel = (per100: Macros, labelKcal: number) => Math.abs(kcal(per100) - labelKcal) <= Math.max(15, labelKcal * 0.2);

export const rangeOf = (grams: number) => Math.floor(grams / STEP + EPS);
export const low = (range: Range) => range.from * STEP;
export const high = (range: Range) => (range.to === null ? Infinity : range.to * STEP);
/** One step wide, the most precise a range can be. */
export const isNarrow = (range: Range) => range.to === range.from + 1;
export const isAny = (range: Range) => range.from === 0 && range.to === null;

/** The upper end is Infinity when any nutrient has no maximum. */
export const kcalRange = (ranges: Ranges): [number, number] => [
  kcal(perMacro((m) => low(ranges[m]))),
  kcal(perMacro((m) => high(ranges[m]))),
];

/** The same middle with another width in steps. Null allows any amount. */
export function withWidth(range: Range, width: number | null, floor: number): Range {
  if (width === null) return { from: 0, to: null };
  const from = range.to === null ? range.from : Math.round((range.from + range.to - width) / 2);
  const start = Math.max(0, floor, from);
  return { from: start, to: start + width };
}

/** Widens the ranges just enough to let these amounts in. */
export const including = (ranges: Ranges, macros: Macros): Ranges => perMacro((m) => ({
  from: Math.min(ranges[m].from, rangeOf(macros[m])),
  to: ranges[m].to === null ? null : Math.max(ranges[m].to, Math.ceil(macros[m] / STEP - EPS)),
}));

/** What to divide a whole recipe by to get the unit the sliders use. */
export const divisor = (basis: Basis, servings: number) => (basis === 'serving' ? servings : 1);

/** The step each slider cannot go below, given the wanted ingredients. */
export function floors(ingredients: Ingredient[], basis: Basis, servings: number): Record<Macro, number> {
  const total = totalMacros(ingredients.filter((i) => i.wanted));
  return perMacro((m) => rangeOf(total[m] / divisor(basis, servings)));
}

/** The one or two wanted ingredients that hold most of a nutrient, to explain the floor. */
export function mainSources(ingredients: Ingredient[], m: Macro): Ingredient[] {
  const wanted = ingredients.filter((i) => i.wanted);
  const total = totalMacros(wanted)[m];
  const share = (i: Ingredient) => (i.per100[m] * i.grams) / 100 / total;
  return total > 0 ? wanted.filter((i) => share(i) >= 0.15).sort((a, b) => share(b) - share(a)).slice(0, 2) : [];
}

/** The user's own choice, raised to the floor where the ingredients need it. */
export const effective = (choice: Ranges, floor: Record<Macro, number>): Ranges => perMacro((m) => {
  const { from, to } = choice[m];
  const start = Math.max(from, floor[m]);
  // A range that lies below the floor as a whole moves up and keeps its width.
  return { from: start, to: to === null || to > start ? to : start + to - from };
});

/** Where the slider's scale ends, in steps. Grows for whole recipes and for large amounts. */
export const scaleEnd = (m: Macro, basis: Basis, servings: number, floor: number, range: Range): number =>
  Math.max((SCALE[m] * (basis === 'recipe' ? servings : 1)) / STEP, floor + 5, range.to ?? range.from + 1);

/** Converts ranges when the user flips between per serving and whole recipe. */
export function convertBasis(ranges: Ranges, to: Basis, servings: number): Ranges {
  const factor = to === 'recipe' ? servings : 1 / servings;
  return perMacro((m) => {
    const range = ranges[m];
    // The narrowest range stays the narrowest. Wider ones are converted at both ends.
    if (isNarrow(range)) {
      const from = rangeOf((low(range) + STEP / 2) * factor);
      return { from, to: from + 1 };
    }
    const from = Math.round(range.from * factor);
    return { from, to: range.to === null ? null : Math.max(from + 1, Math.round(range.to * factor)) };
  });
}

/** Meal nutrition in the unit the sliders use. */
export function mealMacros(meal: Meal, basis: Basis): Macros {
  const total = totalMacros(meal.ingredients);
  return perMacro((m) => total[m] / divisor(basis, meal.servings));
}

/** Nutrients that fall outside the chosen ranges, both ends included. */
export const misses = (macros: Macros, ranges: Ranges): Macro[] =>
  MACROS.filter((m) => macros[m] < low(ranges[m]) - EPS || macros[m] > high(ranges[m]) + EPS);

/** The part of a range to aim for: 2.5 g inside both ends, so the middle of a range of 5 g. */
const aim = (range: Range) => ({
  min: range.from === 0 && !isNarrow(range) ? 0 : low(range) + STEP / 2,
  max: high(range) - STEP / 2,
});

/** What to aim for, in grams for the whole recipe. */
export const targets = (ranges: Ranges, basis: Basis, servings: number): { min: Macros; max: Macros } => ({
  min: perMacro((m) => aim(ranges[m]).min * divisor(basis, servings)),
  max: perMacro((m) => aim(ranges[m]).max * divisor(basis, servings)),
});

/** 0 when every nutrient is comfortably inside its range, or in the middle of a range of 5 g. */
export const distance = (macros: Macros, ranges: Ranges): number => MACROS.reduce((sum, m) => {
  const { min, max } = aim(ranges[m]);
  return sum + Math.max(0, min - macros[m], macros[m] - max);
}, 0);
