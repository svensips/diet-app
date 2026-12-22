import { z } from 'zod';

const macros = z.object({ carbs: z.number(), fat: z.number(), protein: z.number() });
const lang = z.enum(['en', 'nl']);

/** What the app sends. Limits keep one request from costing much more than intended. */
export const LookupRequest = z.object({ name: z.string().trim().min(1).max(80), lang });

export const PhotoRequest = z.object({
  image: z.string().max(4_000_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/),
  lang,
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
