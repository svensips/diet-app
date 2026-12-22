import { describe, expect, it } from 'vitest';
import {
  convertBasis, distance, effective, fitsLabel, floors, including, kcal, kcalRange, mealMacros, misses, rangeOf, scaleEnd, withWidth,
} from './nutrition';
import { fitAmounts } from './fit';
import { targets, totalMacros } from './nutrition';
import type { Ingredient, Macros, Range } from './types';

const item = (grams: number, per100: Macros, wanted = true): Ingredient => ({
  id: 'x', name: 'x', kind: 'specific', wanted, grams, per100,
});
/** Between two amounts in grams. */
const r = (from: number, to: number | null = from + 5): Range => ({ from: from / 5, to: to === null ? null : to / 5 });
const zero = { carbs: 0, fat: 0, protein: 0 };
const chicken = { carbs: 0, fat: 2.6, protein: 23 };

describe('ranges and calories', () => {
  it('accepts the calories on a label with some room for fibre, but not a misread digit', () => {
    const oats = { carbs: 58, fat: 7, protein: 13 };
    expect([370, 347, 37, 730].map((label) => fitsLabel(oats, label))).toEqual([true, true, false, false]);
  });
  it('puts a boundary value in the range that starts there', () => {
    expect([0, 4.9, 5, 23, 25].map(rangeOf)).toEqual([0, 0, 1, 4, 5]);
  });
  it('uses 4, 9 and 4 kcal per gram', () => {
    expect(kcal({ carbs: 10, fat: 10, protein: 10 })).toBe(170);
    expect(kcalRange({ carbs: r(40), protein: r(30), fat: r(15) })).toEqual([415, 500]);
    expect(kcalRange({ carbs: r(40, 60), protein: r(30), fat: r(15, null) })).toEqual([415, Infinity]);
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
    const choice = { carbs: r(25), fat: r(10), protein: r(15) };
    expect(effective(choice, { ...zero, protein: 9 }).protein).toEqual(r(45));
    expect(effective(choice, zero)).toEqual(choice);
  });
  it('cuts off the low end of a wide range, and moves it up when all of it is too low', () => {
    const choice = { carbs: r(20, 50), fat: r(0, null), protein: r(20, 40) };
    expect(effective(choice, { carbs: 6, fat: 3, protein: 8 })).toEqual({ carbs: r(30, 50), fat: r(15, null), protein: r(40, 60) });
  });
  it('extends the scale when ingredients or a range need more', () => {
    expect(scaleEnd('protein', 'serving', 1, 0, r(35))).toBe(20);
    expect(scaleEnd('protein', 'serving', 1, 40, r(200))).toBe(45);
    expect(scaleEnd('protein', 'serving', 1, 0, r(35, 150))).toBe(30);
    expect(scaleEnd('carbs', 'recipe', 2, 0, r(45))).toBe(60);
  });
});

describe('basis and checks', () => {
  it('converts there and back without drifting', () => {
    const mine = { carbs: r(45), fat: r(15, 30), protein: r(35, null) };
    expect(convertBasis(mine, 'recipe', 2)).toEqual({ carbs: r(95), fat: r(30, 60), protein: r(70, null) });
    expect(convertBasis(convertBasis(mine, 'recipe', 4), 'serving', 4)).toEqual(mine);
    expect(convertBasis(mine, 'recipe', 1)).toEqual(mine);
  });
  it('checks a meal in the unit of the sliders', () => {
    const meal = {
      id: 'm', name: 'm', minutes: 1, servings: 2, steps: [],
      ingredients: [{ name: 'c', grams: 400, per100: chicken }],
    };
    expect(mealMacros(meal, 'serving').protein).toBe(46);
    expect(misses(mealMacros(meal, 'serving'), { carbs: r(0), fat: r(5), protein: r(45) })).toEqual([]);
    expect(misses(mealMacros(meal, 'recipe'), { carbs: r(0), fat: r(10), protein: r(45) })).toEqual(['protein']);
  });
});

describe('wider ranges', () => {
  it('changes the width around the middle, never below the floor', () => {
    expect(withWidth(r(45), 4, 0)).toEqual(r(40, 60));
    expect(withWidth(r(45), 4, 9)).toEqual(r(45, 65));
    expect(withWidth(r(0), 6, 0)).toEqual(r(0, 30));
    expect(withWidth(r(40, 60), 1, 0)).toEqual(r(50));
    expect(withWidth(r(40, 60), null, 3)).toEqual(r(0, null));
  });
  it('widens just enough to let a meal in', () => {
    const mine = { carbs: r(45), fat: r(15), protein: r(35, null) };
    expect(including(mine, { carbs: 47, fat: 26, protein: 28 })).toEqual({ carbs: r(45), fat: r(15, 30), protein: r(25, null) });
    expect(misses({ carbs: 47, fat: 26, protein: 28 }, including(mine, { carbs: 47, fat: 26, protein: 28 }))).toEqual([]);
  });
  it('counts every amount inside a wide range as equally good', () => {
    const mine = { carbs: r(20, 80), fat: r(0, null), protein: r(30) };
    expect(distance({ carbs: 30, fat: 90, protein: 32.5 }, mine)).toBe(0);
    expect(distance({ carbs: 30, fat: 90, protein: 34 }, mine)).toBe(1.5);
  });
  it('leaves an amount alone where anything is allowed', () => {
    const rice = { carbs: 78, fat: 0.7, protein: 7 };
    const oil = { carbs: 0, fat: 100, protein: 0 };
    const mine = { carbs: r(45), fat: r(0, null), protein: r(0, null) };
    const grams = fitAmounts([
      { per100: rice, grams: 200, min: 0, max: 400 }, { per100: oil, grams: 12, min: 0, max: 50 },
    ], zero, targets(mine, 'serving', 1));
    expect(grams[1]).toBe(12);
    expect(misses(totalMacros([{ per100: rice, grams: grams[0]! }]), { ...mine })).toEqual([]);
  });
});
