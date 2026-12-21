import type { Kind, Macro, Macros, Meal, MealRequest, Text } from '../domain/types.js';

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

export type ErrorCode =
  | 'unauthorized' | 'not_configured' | 'bad_request' | 'not_food' | 'busy' | 'refused' | 'failed';

/** Thrown by a planner that could not answer. "offline" means our server was not reached. */
export class PlannerError extends Error {
  constructor(readonly code: ErrorCode | 'offline') {
    super(code);
  }
}

/**
 * Everything the screens need from Claude. The example planner implements it
 * without a network, and the Claude planner through our server.
 */
export interface Planner {
  isExample: boolean;
  suggestions(): Text[];
  lookup(name: string): Promise<FoodInfo | null>;
  readPhoto(image: string): Promise<PhotoResult>;
  createMeals(request: MealRequest): Promise<MealsResult>;
}
