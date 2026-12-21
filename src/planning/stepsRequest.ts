import type { Meal, Settings } from '../domain/types.js';
import type { StepsRequest } from './schemas.js';

export const stepsRequest = (meal: Meal, settings: Settings): StepsRequest => ({
  name: meal.name, minutes: meal.minutes, servings: meal.servings,
  ingredients: meal.ingredients.map(({ name, grams }) => ({ name, grams })),
  seasonings: meal.seasonings ?? [],
  lang: meal.lang ?? settings.lang, equipment: settings.equipment, fastest: settings.speed === 'fastest',
});
