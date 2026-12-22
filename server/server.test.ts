import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Ask } from '../src/planning/ask';
import { endpoint } from './http';
import { lookup, readPhoto } from '../src/planning/ingredients';
import { LookupRequest, PhotoRequest } from '../src/planning/schemas';

const reply = (...replies: unknown[]) => {
  const mock = vi.fn(async () => {
    const next = replies.shift();
    if (next instanceof Error) throw next;
    return next;
  });
  return mock as unknown as Ask & typeof mock;
};

describe('ingredients', () => {
  const food = { is_food: true, name: ' zalm ', kind: 'specific', per100: { carbs: 0, fat: 13, protein: 20 } };
  it('cleans up a lookup and refuses what is not food', async () => {
    expect(await lookup(reply(food), { name: 'zalm', lang: 'nl' })).toMatchObject({ name: 'zalm' });
    await expect(lookup(reply({ ...food, is_food: false }), { name: 'steen', lang: 'nl' })).rejects.toMatchObject({ code: 'not_food' });
    await expect(lookup(reply({ ...food, per100: { carbs: 90, fat: 90, protein: 0 } }), { name: 'x', lang: 'nl' })).rejects.toMatchObject({ code: 'failed' });
  });
  const seen = (patch = {}) => ({
    ...food, nutrition_from: 'typical', label_kcal: null, packaged: false, weight_from: 'estimate',
    piece_count: null, piece_grams: null, size_reference: null, grams: 300, ...patch,
  });
  const read = (patch: object) => readPhoto(reply(seen(patch)), { images: ['data:image/jpeg;base64,AAAA'], lang: 'nl' });
  it('multiplies counted pieces itself', async () => {
    expect(await read({ weight_from: 'count', piece_count: 3, piece_grams: 52, grams: 999 })).toMatchObject({ packageGrams: 156, pieces: { count: 3, grams: 52 }, weightFrom: 'count' });
    const unclear = await read({ weight_from: 'count' });
    expect(unclear).toMatchObject({ packageGrams: 300, weightFrom: 'estimate' });
    expect(unclear.pieces).toBeUndefined();
  });
  it('names the size reference, and doubts a label whose calories do not match', async () => {
    expect((await read({ size_reference: ' vork ' })).reference).toBe('vork');
    expect((await read({ size_reference: 'vork', weight_from: 'label' })).reference).toBeUndefined();
    // 13 g of fat and 20 g of protein are 197 kcal.
    expect((await read({ nutrition_from: 'label', label_kcal: 200 })).labelDoubtful).toBeUndefined();
    expect((await read({ nutrition_from: 'label', label_kcal: 97 })).labelDoubtful).toBe(true);
    await expect(read({ grams: 0 })).rejects.toMatchObject({ code: 'failed' });
  });
  it('sends the photo as an image and returns the weight', async () => {
    const ask = reply(seen({ grams: 999.6 }));
    expect(await readPhoto(ask, { images: ['data:image/jpeg;base64,AAAA'], lang: 'nl' })).toMatchObject({ packageGrams: 1000, weightFrom: 'estimate', nutritionFrom: 'typical' });
    expect(JSON.stringify(ask.mock.calls[0])).toContain('base64,AAAA');
    expect(PhotoRequest.safeParse({ images: ['https://example.com/a.jpg'], lang: 'nl' }).success).toBe(false);
  });
});

describe('access', () => {
  const CODE = 'a-long-test-access-code';
  const send = (code?: string, body: unknown = { name: 'zalm', lang: 'nl' }) => {
    const run = vi.fn(async () => ({ ok: true }));
    const post = endpoint(LookupRequest, run, () => ({ ask: reply() }));
    const headers = code ? { authorization: `Bearer ${code}` } : undefined;
    return post(new Request('http://localhost/api/lookup', { method: 'POST', headers, body: JSON.stringify(body) }))
      .then((r) => ({ status: r.status, ran: run.mock.calls.length }));
  };
  beforeEach(() => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'test');
    vi.stubEnv('ACCESS_CODE', CODE);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

  it('lets only the right code through', async () => {
    expect(await send(CODE)).toEqual({ status: 200, ran: 1 });
    expect(await send('wrong')).toEqual({ status: 401, ran: 0 });
    expect(await send()).toEqual({ status: 401, ran: 0 });
  });
  it('stays closed when the setup is incomplete', async () => {
    vi.stubEnv('ACCESS_CODE', '');
    expect(await send('')).toEqual({ status: 503, ran: 0 });
    vi.stubEnv('ACCESS_CODE', 'short');
    expect(await send('short')).toEqual({ status: 503, ran: 0 });
  });
  it('refuses input that does not match', async () => {
    expect(await send(CODE, { name: '' })).toEqual({ status: 400, ran: 0 });
  });
});
