import { describe, expect, it } from 'vitest';
import {
  convertBasis, effective, floors, kcal, kcalRange, mealMacros, misses, rangeOf, scaleTop,
} from './nutrition';
import type { Ingredient, Macros } from './types';

const item = (grams: number, per100: Macros, wanted = true): Ingredient => ({
  id: 'x', name: 'x', kind: 'specific', wanted, grams, per100,
});
const chicken = { carbs: 0, fat: 2.6, protein: 23 };

describe('ranges and calories', () => {
  it('puts a boundary value in the range that starts there', () => {
    expect([0, 4.9, 5, 23, 25].map(rangeOf)).toEqual([0, 0, 1, 4, 5]);
  });
  it('uses 4, 9 and 4 kcal per gram', () => {
    expect(kcal({ carbs: 10, fat: 10, protein: 10 })).toBe(170);
    expect(kcalRange({ carbs: 8, protein: 6, fat: 3 })).toEqual([415, 500]);
  });
});

describe('slider floors', () => {
  it('divides by servings only when the sliders are per serving', () => {
    const list = [item(400, chicken)];
    expect(floors(list, 'serving', 2).protein).toBe(9); // 46 g
    expect(floors(list, 'recipe', 2).protein).toBe(18); // 92 g
  });
  it('ignores unwanted ingredients', () => {
    expect(floors([item(400, chicken, false)], 'recipe', 1).protein).toBe(0);
  });
  it('returns to the own choice when the floor drops', () => {
    const choice = { carbs: 5, fat: 2, protein: 3 };
    expect(effective(choice, { carbs: 0, fat: 0, protein: 9 }).protein).toBe(9);
    expect(effective(choice, { carbs: 0, fat: 0, protein: 0 })).toEqual(choice);
  });
  it('extends the scale when ingredients need more', () => {
    expect(scaleTop('protein', 'serving', 1, 0)).toBe(19);
    expect(scaleTop('protein', 'serving', 1, 40)).toBe(44);
    expect(scaleTop('carbs', 'recipe', 2, 0)).toBe(59);
  });
});

describe('basis and checks', () => {
  it('converts there and back without drifting', () => {
    const r = { carbs: 9, fat: 3, protein: 7 };
    expect(convertBasis(convertBasis(r, 'recipe', 4), 'serving', 4)).toEqual(r);
    expect(convertBasis(r, 'recipe', 1)).toEqual(r);
  });
  it('checks a meal in the unit of the sliders', () => {
    const meal = {
      id: 'm', name: 'm', minutes: 1, servings: 2, steps: [],
      ingredients: [{ name: 'c', grams: 400, per100: chicken }],
    };
    expect(mealMacros(meal, 'serving').protein).toBe(46);
    expect(misses(mealMacros(meal, 'serving'), { carbs: 0, fat: 1, protein: 9 })).toEqual([]);
    expect(misses(mealMacros(meal, 'recipe'), { carbs: 0, fat: 2, protein: 9 })).toEqual(['protein']);
  });
});
