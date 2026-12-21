import type { Kind, Macro, Macros, Meal, MealRequest, Text } from '../domain/types';

export interface FoodInfo {
  name: Text;
  kind: Kind;
  per100: Macros;
}

export interface PhotoResult extends FoodInfo {
  packageGrams: number;
  /** True when the weight was not readable on the package. */
  weightGuessed: boolean;
}

export type MealsResult =
  | { ok: true; meals: Meal[] }
  | { ok: false; reason: 'range'; macro: Macro; suggest: 'higher' | 'lower' }
  | { ok: false; reason: 'conflict'; name: Text }
  | { ok: false; reason: 'filters' };

/**
 * Everything the screens need from Claude. The example planner implements it
 * without a network; the Claude planner will implement it through our server.
 */
export interface Planner {
  isExample: boolean;
  suggestions(): Text[];
  lookup(name: string): Promise<FoodInfo | null>;
  readPhoto(image: string): Promise<PhotoResult>;
  createMeals(request: MealRequest): Promise<MealsResult>;
}
