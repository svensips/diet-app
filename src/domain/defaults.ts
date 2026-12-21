import type { Ranges, Settings } from './types';

export const DEFAULT_RANGES: Ranges = {
  carbs: { from: 9, to: 10 },
  fat: { from: 3, to: 4 },
  protein: { from: 7, to: 8 },
};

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
  complexity: 2,
  spice: 1,
});
