import { describe, expect, it } from 'vitest';
import { healthOf, type HealthGroup } from './health';
import { nutritionLoss, scoreOf, toScore } from './score';
import type { Meal, MealIngredient, Ranges } from './types';

const item = (health: HealthGroup, grams: number, carbs: number, fat: number, protein: number): MealIngredient => ({
  name: health, grams, per100: { carbs, fat, protein }, health,
});
const lean = item('animalfat', 150, 0, 2, 23);
const fatty = item('animalfat', 150, 0, 25, 16);
const greens = item('vegetable', 250, 4, 0, 2);
const sweetPotato = item('whole', 200, 17, 0, 2);
const whiteRice = item('refined', 80, 79, 1, 7);

describe('the health score', () => {
  it('rewards lean meat, slow carbs and vegetables', () => {
    expect(healthOf([lean, sweetPotato, greens], 1)).toBe(3);
    expect(healthOf([fatty, whiteRice, item('sugar', 20, 100, 0, 0)], 1)).toBe(0);
  });
  it('drops for fatty meat, refined carbs and few vegetables, each on its own', () => {
    const best = healthOf([lean, sweetPotato, greens], 1)!;
    expect(healthOf([fatty, sweetPotato, greens], 1)).toBeLessThan(best);
    expect(healthOf([lean, whiteRice, greens], 1)).toBeLessThan(best);
    expect(healthOf([lean, sweetPotato, { ...greens, grams: 20 }], 1)).toBeLessThan(best);
  });
  it('does not count fish, nuts and olive oil as unhealthy fat', () => {
    expect(healthOf([item('good', 150, 0, 14, 20), sweetPotato, greens, item('good', 10, 0, 100, 0)], 1)).toBe(3);
  });
  it('looks at one serving, and says nothing about unknown ingredients', () => {
    const twice = [lean, sweetPotato, greens].map((i) => ({ ...i, grams: i.grams * 2 }));
    expect(healthOf(twice, 2)).toBe(healthOf([lean, sweetPotato, greens], 1));
    expect(healthOf([{ ...lean, health: undefined }], 1)).toBeNull();
  });
});

describe('the match score', () => {
  const ranges: Ranges = { carbs: { from: 6, to: 7 }, fat: { from: 0, to: 1 }, protein: { from: 7, to: 8 } };
  it('is 100 only when nothing is off', () => {
    expect(nutritionLoss({ carbs: 32, fat: 5, protein: 40 }, ranges)).toBe(0);
    expect(toScore(0)).toBe(100);
    expect(toScore(0.2)).toBe(99);
    expect(toScore(500)).toBe(0);
  });
  it('falls further when a nutrient is further off, and never ends for an open range', () => {
    const loss = (carbs: number) => nutritionLoss({ carbs, fat: 3, protein: 37 }, ranges);
    expect(loss(45)).toBeGreaterThan(loss(38));
    expect(loss(20)).toBeGreaterThan(loss(28));
    expect(nutritionLoss({ carbs: 900, fat: 3, protein: 37 }, { ...ranges, carbs: { from: 0, to: null } })).toBe(0);
  });
  it('follows a changed meal, and needs a goal', () => {
    const meal: Meal = { id: 'a', name: 'a', minutes: 1, servings: 1, steps: [], ingredients: [lean, sweetPotato, greens], penalty: 0, goal: { ranges: { ...ranges, carbs: { from: 8, to: 9 }, protein: { from: 8, to: 9 } }, basis: 'serving', health: 3 } };
    const { goal: _goal, ...free } = meal;
    expect(scoreOf(free)).toBeNull();
    expect(scoreOf(meal)).toBe(100);
    expect(scoreOf({ ...meal, ingredients: [lean, sweetPotato] })).toBeLessThan(scoreOf(meal)!);
  });
});
