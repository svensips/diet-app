import { complexityOf } from './levels.js';
import type { Meal, MealIngredient, Step, Text } from './types.js';

/** An ingredient while the recipe is being changed. `was` is its place in the meal, and missing for a new one. */
export interface DraftIngredient extends MealIngredient {
  was?: number;
}
export interface MealDraft {
  ingredients: DraftIngredient[];
  seasonings: string[];
}

export const draftOf = (meal: Meal): MealDraft => ({
  ingredients: meal.ingredients.map((item, was) => ({ ...item, was })),
  seasonings: [...(meal.seasonings ?? [])],
});

/** One press on plus or minus: small for a spoonful, larger for a main ingredient. */
export const nudge = (grams: number, up: boolean): number => {
  const size = grams < 10 || (grams === 10 && !up) ? 1 : grams < 100 || (grams === 100 && !up) ? 5 : 10;
  return Math.max(1, up ? (Math.floor(grams / size) + 1) * size : (Math.ceil(grams / size) - 1) * size);
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const inOne = (text: Text, lang: 'en' | 'nl') => (typeof text === 'string' ? text : text[lang]);
const label = (item: MealIngredient, lang: 'en' | 'nl') => `${item.grams} g ${inOne(item.name, lang)}`;

/** Puts the new amounts in the steps. Null when an amount cannot be found there. */
function withAmounts(steps: Step[], all: MealIngredient[], changes: [MealIngredient, MealIngredient][]): Step[] | null {
  const found = new Set<string>();
  const replace = (text: string, lang: 'en' | 'nl') => {
    // The others are looked for too: "36 g rice" is also the start of "36 g rice vinegar".
    const labels = new Map(all.map((item) => [label(item, lang), label(item, lang)]));
    changes.forEach(([old, now]) => labels.set(label(old, lang), label(now, lang)));
    // In one pass, so that a new amount is never taken for another old one.
    const any = [...labels.keys()].sort((a, b) => b.length - a.length).map(escape).join('|');
    return text.replace(new RegExp(`(?<![\\d.,])(?:${any})(?!\\p{L})`, 'gu'), (old) => {
      found.add(old);
      return labels.get(old)!;
    });
  };
  const next = steps.map((step) => ({
    ...step, text: typeof step.text === 'string' ? replace(step.text, 'en') : { en: replace(step.text.en, 'en'), nl: replace(step.text.nl, 'nl') },
  }));
  return changes.every(([old]) => found.has(label(old, 'en'))) ? next : null;
}

/**
 * The meal with the changes in it. Other amounts are put in the existing steps.
 * With other ingredients the steps no longer fit, so they are left empty to be written again.
 */
export function editMeal(meal: Meal, draft: MealDraft): Meal {
  const kept = draft.ingredients.filter((i) => i.grams > 0);
  const seasonings = draft.seasonings;
  const same = kept.length === meal.ingredients.length && kept.every((i) => i.was !== undefined)
    && seasonings.length === (meal.seasonings?.length ?? 0);
  const changes = kept.flatMap((now): [MealIngredient, MealIngredient][] => {
    const old = now.was === undefined ? undefined : meal.ingredients[now.was];
    return old && old.grams !== now.grams ? [[old, now]] : [];
  });
  if (same && !changes.length) return meal;
  return {
    ...meal,
    ingredients: kept.map(({ was: _was, ...item }) => item),
    ...(meal.seasonings ? { seasonings } : {}),
    ...(meal.complexity ? { complexity: complexityOf(kept.length, seasonings.length) } : {}),
    steps: (same && withAmounts(meal.steps, meal.ingredients, changes)) || [],
  };
}
