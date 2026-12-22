import { totalMacros } from './nutrition.js';
import type { Health } from './levels.js';
import type { MealIngredient } from './types.js';

/**
 * What an ingredient means for the health score.
 * whole: beans, wholegrain, potatoes. refined: white rice, pasta, flour. animalfat: meat, dairy and coconut, where the fat is mostly saturated.
 * good: fish, eggs, tofu, nuts and vegetable oil.
 */
export type HealthGroup = 'vegetable' | 'fruit' | 'whole' | 'refined' | 'sugar' | 'animalfat' | 'processed' | 'good';

const part = (value: number, none: number, full: number) => Math.min(1, Math.max(0, (value - none) / (full - none)));

/**
 * 0 to 1, from the amounts per serving. Four things count:
 * plenty of vegetables, slow carbs instead of refined ones and sugar, a large share of protein, and little saturated fat.
 * Null when it is not known what the ingredients are.
 */
export function healthPoints(ingredients: MealIngredient[], servings: number): number | null {
  const known = ingredients.filter((i) => i.health);
  if (known.length < ingredients.length / 2) return null;
  const grams = (...groups: HealthGroup[]) => known.filter((i) => groups.includes(i.health!)).reduce((sum, i) => sum + i.grams, 0) / servings;
  const macros = (...groups: HealthGroup[]) => totalMacros(known.filter((i) => groups.includes(i.health!)));
  const all = totalMacros(ingredients);
  const energy = all.carbs * 4 + all.fat * 9 + all.protein * 4 || 1;

  const vegetables = part(grams('vegetable') + grams('fruit') * 0.7, 30, 250);
  const poor = macros('refined').carbs + macros('sugar').carbs * 1.5;
  // A few grams of refined carbs do not make a meal unhealthy, however few carbs there are.
  const carbs = 1 - part(poor, 0, Math.max(30, all.carbs));
  const protein = part((all.protein * 4) / energy, 0.1, 0.3);
  const saturated = 1 - part((macros('animalfat', 'processed').fat * 9) / energy, 0.05, 0.35);
  const processed = part(grams('processed'), 10, 80) * 0.15;
  return Math.max(0, vegetables * 0.3 + carbs * 0.25 + protein * 0.2 + saturated * 0.25 - processed);
}

export function healthOf(ingredients: MealIngredient[], servings: number): Health | null {
  const points = healthPoints(ingredients, servings);
  return points === null ? null : points >= 0.8 ? 3 : points >= 0.58 ? 2 : points >= 0.4 ? 1 : 0;
}
