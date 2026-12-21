import { z } from 'zod';
import { ALLERGENS, EQUIPMENT } from '../src/domain/types.js';

const macros = z.object({ carbs: z.number(), fat: z.number(), protein: z.number() });
const text = z.string().min(1).max(200);
const name = z.union([text, z.object({ en: text, nl: text })]);
const lang = z.enum(['en', 'nl']);

/** What the app sends. Limits keep one request from costing much more than intended. */
export const LookupRequest = z.object({ name: z.string().trim().min(1).max(80), lang });

export const PhotoRequest = z.object({
  image: z.string().max(4_000_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/),
  lang,
});

const range = z.int().min(0).max(2000);
export const MealsRequest = z.object({
  ingredients: z.array(z.object({
    id: text, name, kind: z.enum(['specific', 'generic']), wanted: z.boolean(),
    grams: z.number().min(0).max(5000), per100: macros,
  })).max(40),
  ranges: z.object({ carbs: range, fat: range, protein: range }),
  basis: z.enum(['serving', 'recipe']),
  servings: z.int().min(1).max(8),
  settings: z.object({
    lang,
    appearance: z.enum(['system', 'light', 'dark']),
    servings: z.int(),
    basis: z.enum(['serving', 'recipe']),
    mealCount: z.int().min(1).max(5),
    diet: z.enum(['everything', 'pescatarian', 'vegetarian', 'vegan']),
    allergies: z.array(z.enum(ALLERGENS)),
    neverUse: z.array(text).max(60),
    maxMinutes: z.int().min(0).max(600),
    equipment: z.array(z.enum(EQUIPMENT)),
    keepAwake: z.boolean(),
  }),
});

/** What Claude returns. */
export const LookupReply = z.object({
  is_food: z.boolean(),
  name: z.string().describe('Short everyday name in the requested language, lower case unless it is a brand'),
  kind: z.enum(['specific', 'generic']),
  per100: macros.describe('Grams per 100 g as bought'),
});

export const PhotoReply = LookupReply.extend({
  package_grams: z.number().describe('Net weight of everything edible in the photo'),
  weight_guessed: z.boolean().describe('false only when the weight is readable in the photo'),
});

export const MealsReply = z.object({
  meals: z.array(z.object({
    name: z.string(),
    minutes: z.number().describe('Total time including preparation'),
    ingredients: z.array(z.object({
      user_ingredient: z.number().nullable().describe('Number of the wanted ingredient this is, or null when you added it'),
      name: z.string(),
      grams: z.number().describe('For the whole recipe'),
      per100: macros,
      allergens: z.array(z.enum(ALLERGENS)),
    })),
    steps: z.array(z.object({
      text: z.string(),
      timer_minutes: z.number().nullable().describe('Only for a step with a waiting or cooking time'),
    })),
  })),
});
export type RawMeal = z.infer<typeof MealsReply>['meals'][number];
