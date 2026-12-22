import { healthOf } from './health.js';
import { high, low, mealMacros } from './nutrition.js';
import { MACROS, type Macros, type Meal, type Ranges } from './types.js';

/** Points lost for each way a recipe differs from what was asked, apart from the nutrition. */
export const PENALTY = {
  /** Per step of complexity or spiciness, and per step less healthy than asked. */
  complexity: 5,
  spice: 8,
  health: 6,
  /** Per wanted ingredient that joins the dish as an extra, or that can only be served next to it. */
  extra: 3,
  aside: 12,
  /** It does not belong with the dish at all, such as fish with porridge. */
  clash: 45,
} as const;

/** Points lost for nutrients outside their range: about 20 for being 10 g off at 40 g. */
export const nutritionLoss = (macros: Macros, ranges: Ranges): number => MACROS.reduce((sum, m) => {
  const above = macros[m] - high(ranges[m]);
  const below = low(ranges[m]) - macros[m];
  const off = Math.max(0, above, below);
  if (off < 1e-6) return sum;
  const edge = above > 0 ? high(ranges[m]) : low(ranges[m]);
  return sum + (80 * off) / Math.max(25, edge);
}, 0);

/** 0 to 100. Only a recipe with nothing off gets 100. */
export function toScore(loss: number): number {
  const score = Math.max(0, Math.round(100 - loss));
  return loss > 1e-6 ? Math.min(99, score) : score;
}

/** How close a meal is to what was asked, also after it was changed. Null for meals without a score. */
export function scoreOf(meal: Meal): number | null {
  if (!meal.goal || meal.penalty === undefined) return null;
  const health = healthOf(meal.ingredients, meal.servings) ?? 0;
  const less = Math.max(0, (meal.goal.health ?? 0) - health) * PENALTY.health;
  return toScore(meal.penalty + less + nutritionLoss(mealMacros(meal, meal.goal.basis), meal.goal.ranges));
}
