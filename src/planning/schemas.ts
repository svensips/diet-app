import { z } from 'zod';
import { COMPLEXITY, SPICE } from '../domain/levels.js';
import { ALLERGENS, EQUIPMENT } from '../domain/types.js';

const macros = z.object({ carbs: z.number(), fat: z.number(), protein: z.number() });
const text = z.string().min(1).max(200);
const name = z.union([text, z.object({ en: text, nl: text })]);
const lang = z.enum(['en', 'nl']);
const complexity = z.literal(COMPLEXITY);
const spice = z.literal(SPICE);

/** What the app sends. Limits keep one request from costing much more than intended. */
export const LookupRequest = z.object({ name: z.string().trim().min(1).max(80), lang });

export const PhotoRequest = z.object({
  image: z.string().max(4_000_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/),
  lang,
});

const range = z.object({ from: z.int().min(0).max(2000), to: z.int().min(1).max(2000).nullable() })
  .refine((r) => r.to === null || r.to > r.from);
export const MealsRequest = z.object({
  ingredients: z.array(z.object({
    id: text, name, kind: z.enum(['specific', 'generic']), wanted: z.boolean(),
    grams: z.number().min(0).max(5000), per100: macros,
  })).max(40),
  ranges: z.object({ carbs: range, fat: range, protein: range }),
  basis: z.enum(['serving', 'recipe']),
  servings: z.int().min(1).max(8),
  complexity,
  spice,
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
    speed: z.enum(['normal', 'fastest']),
    complexity,
    spice,
  }),
});

export const StepsRequest = z.object({
  name,
  minutes: z.number(),
  servings: z.int().min(1).max(8),
  ingredients: z.array(z.object({ name, grams: z.number() })).min(1).max(40),
  seasonings: z.array(text).max(40),
  lang,
  equipment: z.array(z.enum(EQUIPMENT)),
  fastest: z.boolean(),
});
export type StepsRequest = z.infer<typeof StepsRequest>;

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

/** One meal, without its steps. Ingredients are short lists, because every word Claude writes takes time. */
export const RawMeal = z.object({
  name: text,
  minutes: z.number(),
  ingredients: z.array(
    z.tuple([z.number().nullable(), text, z.number(), z.number(), z.number(), z.number(), z.array(z.string())])
      .transform(([userIngredient, name, grams, carbs, fat, protein, allergens]) => ({
        userIngredient, name, grams, per100: { carbs, fat, protein }, allergens,
      })),
  ).min(1).max(40),
  seasonings: z.array(text).max(40).default([]),
  spice: z.number(),
});
export type RawMeal = z.infer<typeof RawMeal>;

export const RawStep = z.object({ text: z.string().min(1).max(2000), minutes: z.number().nullish() });
export type RawStep = z.infer<typeof RawStep>;
