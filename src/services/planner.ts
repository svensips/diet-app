import type { HealthGroup } from '../domain/health.js';
import type { Kind, Macros, Meal, MealRequest, Text } from '../domain/types.js';

export interface FoodInfo {
  name: Text;
  kind: Kind;
  per100: Macros;
  /** Its id in the app's own list. */
  food?: string;
  health?: HealthGroup;
}

export interface PhotoResult extends FoodInfo {
  packageGrams: number;
  /** True when the weight was not readable on the package. */
  weightGuessed: boolean;
}

export type MealsResult =
  | { ok: true; meals: Meal[] }
  | { ok: false; reason: 'conflict'; name: Text }
  | { ok: false; reason: 'filters' };

export type ErrorCode =
  | 'unauthorized' | 'not_configured' | 'bad_request' | 'not_food' | 'busy' | 'refused' | 'failed'
  // Only in the browser: no server reached, or the viewer's own Claude account said no.
  | 'offline' | 'not_allowed' | 'usage_limit' | 'signed_out' | 'no_photos';

/** Thrown when there is no usable answer. */
export class PlannerError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
  }
}

/** What Claude can still do when there is a connection: name what the app's own list does not hold, and read photos. */
export interface Helper {
  lookup(name: string): Promise<FoodInfo | null>;
  readPhoto(image: string): Promise<PhotoResult>;
}

/** Everything the screens need for ingredients and meals. The recipes are the app's own. */
export interface Planner extends Helper {
  suggestions(): Text[];
  /** A food from the app's own list, while someone types. */
  known(name: string): FoodInfo | null;
  createMeals(request: MealRequest): Promise<MealsResult>;
  /** The changed meal with steps that fit it. */
  withSteps(old: Meal, next: Meal): Meal;
}
