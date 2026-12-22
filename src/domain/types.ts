import type { HealthGroup } from './health.js';
import type { Complexity, Health, Spice } from './levels.js';

export type Lang = 'en' | 'nl';
/** Text in one language (from Claude) or in both (example data). */
export type Text = string | Record<Lang, string>;

export const MACROS = ['carbs', 'fat', 'protein'] as const;
export type Macro = (typeof MACROS)[number];
export type Macros = Record<Macro, number>;

export type Kind = 'specific' | 'generic';

export interface Ingredient {
  id: string;
  name: Text;
  kind: Kind;
  wanted: boolean;
  /** Total grams for the whole recipe. 0 for unwanted ingredients. */
  grams: number;
  /** For a generic ingredient, the low end of its group. */
  per100: Macros;
  /** Small data-URL picture when added by photo. */
  thumb?: string;
}

/** Between `from` and `to`, in steps of 5 g. A `to` of null means there is no maximum. */
export interface Range {
  from: number;
  to: number | null;
}
export type Ranges = Record<Macro, Range>;
/** What the slider ranges describe. */
export type Basis = 'serving' | 'recipe';

export type Diet = 'everything' | 'pescatarian' | 'vegetarian' | 'vegan';
export const ALLERGENS = [
  'gluten', 'milk', 'egg', 'nuts', 'peanut', 'soy', 'fish', 'shellfish', 'sesame',
] as const;
export type Allergen = (typeof ALLERGENS)[number];
export const EQUIPMENT = ['hob', 'oven', 'microwave', 'airfryer', 'blender'] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export interface Settings {
  lang: Lang;
  appearance: 'system' | 'light' | 'dark';
  servings: number;
  basis: Basis;
  mealCount: number;
  diet: Diet;
  allergies: Allergen[];
  neverUse: string[];
  /** Minutes; 0 means no limit. */
  maxMinutes: number;
  equipment: Equipment[];
  keepAwake: boolean;
  /** Starting values for new meals. */
  complexity: Complexity;
  spice: Spice;
  health: Health;
}

export interface MealIngredient {
  name: Text;
  grams: number;
  per100: Macros;
  /** True when the user added it. */
  own?: boolean;
  /** Its id in the app's own food table, and its place in the dish. */
  food?: string;
  slot?: string;
  health?: HealthGroup;
}

export interface Step {
  text: Text;
  timerMinutes?: number;
}

export interface Meal {
  id: string;
  name: Text;
  minutes: number;
  servings: number;
  ingredients: MealIngredient[];
  /** Herbs, spices and other flavourings with a kitchen measure, such as "1 tsp smoked paprika". */
  seasonings?: Text[];
  /** What the meal really is, which can differ from what was asked. Missing on older and example meals. */
  complexity?: Complexity;
  spice?: Spice;
  /** Empty until the meal is opened or saved for the first time. */
  steps: Step[];
  /** What was asked for, to show when a changed recipe no longer fits. Missing on older meals. */
  goal?: { ranges: Ranges; basis: Basis; health?: Health };
  /** Points lost in the match score for everything except nutrition and health. Missing on meals by Claude. */
  penalty?: number;
  /** The dish from the app's own recipes, to write the steps again after a change. */
  recipe?: { dish: string; sides: string[]; spice: Spice };
  /** The language Claude wrote it in. */
  lang?: Lang;
}

export interface MealRequest {
  ingredients: Ingredient[];
  ranges: Ranges;
  basis: Basis;
  servings: number;
  complexity: Complexity;
  spice: Spice;
  health: Health;
  settings: Settings;
}
