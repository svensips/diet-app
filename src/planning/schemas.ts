import { z } from 'zod';

const macros = z.object({ carbs: z.number(), fat: z.number(), protein: z.number() });
const lang = z.enum(['en', 'nl']);

/** What the app sends. Limits keep one request from costing much more than intended. */
export const LookupRequest = z.object({ name: z.string().trim().min(1).max(80), lang });

/** Together they must stay under what the server accepts in one request. */
export const MAX_PHOTOS = 3;

export const PhotoRequest = z.object({
  images: z.array(z.string().max(1_400_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)).min(1).max(MAX_PHOTOS),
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
  nutrition_from: z.enum(['label', 'typical']).describe('label only when the values were read in a photo'),
  label_kcal: z.number().nullable().describe('kcal per 100 g as printed on the label, or null when not readable'),
  packaged: z.boolean().describe('true when the food is in packaging that normally has a label'),
  weight_from: z.enum(['label', 'scale', 'count', 'estimate']),
  piece_count: z.number().nullable().describe('Number of loose pieces when weight_from is count, otherwise null'),
  piece_grams: z.number().nullable().describe('Edible weight of one piece when weight_from is count, otherwise null'),
  size_reference: z.string().nullable().describe('Short everyday name, in the requested language, of the object used to judge the size, or null'),
  grams: z.number().describe('Weight of all the edible food'),
});
