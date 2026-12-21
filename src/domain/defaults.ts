import type { Ranges, Settings } from './types';

export const DEFAULT_RANGES: Ranges = { carbs: 9, fat: 3, protein: 7 };

export const defaultSettings = (language: string): Settings => ({
  lang: language.toLowerCase().startsWith('nl') ? 'nl' : 'en',
  appearance: 'system',
  servings: 1,
  basis: 'serving',
  mealCount: 3,
  diet: 'everything',
  allergies: [],
  neverUse: [],
  maxMinutes: 0,
  equipment: ['hob', 'oven', 'microwave'],
  keepAwake: true,
  speed: 'normal',
});
