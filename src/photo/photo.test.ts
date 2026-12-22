import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { PlannerError, type PhotoResult } from '../services/planner';
import { PHOTO_FOODS } from './foods';
import { modelFirst } from './modelFirst';
import { best, toResult, type Recognise } from './recogniser';

const model = JSON.parse(readFileSync('public/photo-model/model.json', 'utf8')) as { labels: string[]; sure: number };

describe('foods the model knows', () => {
  it('are all classes of the model', () => {
    expect(Object.keys(PHOTO_FOODS).filter((id) => !model.labels.includes(id))).toEqual([]);
  });

  it('leave food with a label to Claude', () => {
    for (const id of ['other', 'cheese', 'yogurt', 'ham', 'bread', 'chicken']) {
      expect(model.labels).toContain(id);
      expect(PHOTO_FOODS[id]).toBeUndefined();
    }
  });

  it.each(Object.entries(PHOTO_FOODS))('%s has possible values', (_id, food) => {
    const { carbs, fat, protein } = food.info.per100;
    for (const value of [carbs, fat, protein, food.grams]) expect(value).toBeGreaterThanOrEqual(0);
    expect(carbs + fat + protein).toBeGreaterThan(0);
    expect(carbs + fat + protein).toBeLessThanOrEqual(100);
    expect(food.grams).toBeGreaterThan(0);
    expect(food.info.name).toMatchObject({ en: expect.stringMatching(/./), nl: expect.stringMatching(/./) });
  });
});

describe('reading the scores', () => {
  it('turns the highest score into a chance', () => {
    const guess = best([0, Math.log(3), 0], ['apple', 'banana', 'other']);
    expect(guess.label).toBe('banana');
    expect(guess.chance).toBeCloseTo(0.6);
  });

  it('gives one piece of the usual weight', () => {
    expect(toResult({ guess: { label: 'banana', chance: 0.9 }, sure: 0.7 })).toMatchObject({
      packageGrams: 120, weightFrom: 'count', pieces: { count: 1, grams: 120 }, byModel: true, nutritionFrom: 'typical',
    });
    expect(toResult({ guess: { label: 'spinach', chance: 0.9 }, sure: 0.7 })).toMatchObject({ weightFrom: 'estimate', packageGrams: 200 });
  });

  it('leaves doubt, packages and unknown food to Claude', () => {
    expect(toResult({ guess: { label: 'banana', chance: 0.69 }, sure: 0.7 })).toBeNull();
    expect(toResult({ guess: { label: 'other', chance: 1 }, sure: 0.7 })).toBeNull();
    expect(toResult({ guess: { label: 'cheese', chance: 1 }, sure: 0.7 })).toBeNull();
  });
});

describe('model first', () => {
  const claude = { name: 'from Claude' } as unknown as PhotoResult;
  const setup = (recognise: Recognise | Error, patience?: number) => {
    const readPhoto = vi.fn(async () => claude);
    const load = vi.fn(async () => { if (recognise instanceof Error) throw recognise; return recognise; });
    return { readPhoto, load, read: modelFirst(load, { readPhoto }, patience) };
  };
  const sees = (label: string, chance: number): Recognise => async () => ({ guess: { label, chance }, sure: 0.7 });

  it('does not ask Claude when the model is sure', async () => {
    const { read, readPhoto } = setup(sees('banana', 0.95));
    expect((await read(['a'])).byModel).toBe(true);
    expect(readPhoto).not.toHaveBeenCalled();
  });

  it('asks Claude when the model is not sure, fails, or is not there in time', async () => {
    expect(await setup(sees('banana', 0.3)).read(['a'])).toBe(claude);
    expect(await setup(new Error('offline')).read(['a'])).toBe(claude);
    expect(await setup(() => new Promise(() => {}), 5).read(['a'])).toBe(claude);
  });

  it('goes straight to Claude for an extra photo or when asked', async () => {
    const { read, load } = setup(sees('banana', 0.95));
    expect(await read(['a', 'b'])).toBe(claude);
    expect(await read(['a'], true)).toBe(claude);
    expect(load).not.toHaveBeenCalled();
  });

  it('works without Claude, but then only for food it is sure about', async () => {
    const alone = (chance: number) => modelFirst(async () => sees('banana', chance), null)(['a']);
    expect(await alone(0.95)).toMatchObject({ byModel: true, canAskClaude: false });
    await expect(alone(0.3)).rejects.toEqual(new PlannerError('no_photos'));
  });
});
