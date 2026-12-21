import type { z } from 'zod';
import type { Lang } from '../src/domain/types.js';
import type { FoodInfo, PhotoResult } from '../src/services/planner.js';
import type { Ask } from './claude.js';
import { PlannerFailure } from './errors.js';
import { LookupReply, PhotoReply, type LookupRequest, type PhotoRequest } from './schemas.js';

export const LANGUAGE: Record<Lang, string> = { en: 'British English', nl: 'Dutch' };

const RULES = `You identify food for a meal planning app.
- kind is "specific" for one product or food with its own nutrition, such as cottage cheese, salmon or chicken breast. It is "generic" for a group, such as fish, meat, cheese or vegetables.
- Give carbs without fibre, fat and protein in grams per 100 g, for the food as bought. Use a nutrition label when you can read one, and otherwise typical values.
- For a generic food, give for each nutrient the lowest value that is normal in that group.
- If it is not something to cook with or eat, set is_food to false and fill the other fields with an empty name and zeros.`;

function toInfo(reply: z.infer<typeof LookupReply>): FoodInfo {
  const { carbs, fat, protein } = reply.per100;
  const sane = [carbs, fat, protein].every((v) => v >= 0) && carbs + fat + protein <= 101;
  if (!sane || !reply.name.trim()) throw new PlannerFailure('failed');
  return { name: reply.name.trim(), kind: reply.kind, per100: reply.per100 };
}

export async function lookup(ask: Ask, request: z.infer<typeof LookupRequest>): Promise<FoodInfo> {
  const reply = await ask({
    schema: LookupReply, system: RULES, effort: 'low', maxTokens: 4000,
    content: `Ingredient typed by the user: ${JSON.stringify(request.name)}\nLanguage for the name: ${LANGUAGE[request.lang]}`,
  });
  if (!reply.is_food) throw new PlannerFailure('not_food');
  return toInfo(reply);
}

export async function readPhoto(ask: Ask, request: z.infer<typeof PhotoRequest>): Promise<PhotoResult> {
  const reply = await ask({
    schema: PhotoReply, effort: 'low', maxTokens: 6000,
    system: `${RULES}
- The photo shows one ingredient. If there are several, take the most prominent one.
- Read the net weight from the package if it is visible. Otherwise estimate it from the size and usual packaging, and set weight_guessed to true. Always give a weight above 0 for food.`,
    content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: request.image.slice(request.image.indexOf(',') + 1) } },
      { type: 'text', text: `Which ingredient is this, and how much is there? Language for the name: ${LANGUAGE[request.lang]}` },
    ],
  });
  if (!reply.is_food) throw new PlannerFailure('not_food');
  const grams = Math.round(reply.package_grams);
  if (grams < 1) throw new PlannerFailure('failed');
  return { ...toInfo(reply), packageGrams: Math.min(5000, grams), weightGuessed: reply.weight_guessed };
}
