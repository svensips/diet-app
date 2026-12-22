import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '../domain/defaults';
import type { Meal } from '../domain/types';
import { LookupReply } from '../planning/schemas';
import { askWithAccount } from './accountPlanner';
import { AccountStore, mealDoc, type Kept } from './accountStore';
import type { Sample } from './runtime';

const food = { is_food: true, name: 'zalm', kind: 'specific', per100: { carbs: 0, fat: 13, protein: 20 } };
const options = { schema: LookupReply, system: 'RULES', content: 'zalm', maxTokens: 1 };
const sampleWith = (json: Sample['json'], images = true): Sample => Object.assign(async () => ({ text: '', truncated: false }), { json, limits: async () => (images ? { images: { maxCount: 1 } } : {}) });

describe('asking through the viewer’s account', () => {
  it('sends the rules, the shape and the photo, and checks the answer', async () => {
    const json = vi.fn(async (_input: string, _options?: object) => food);
    expect(await askWithAccount(async () => sampleWith(json))({ ...options, images: ['data:image/jpeg;base64,AA==', 'data:image/jpeg;base64,AAAA'] })).toEqual(food);
    const [prompt, sent] = json.mock.calls[0]!;
    expect(prompt).toContain('RULES');
    expect(prompt).toContain('is_food');
    // Only one photo is allowed here, so the newest is sent.
    expect((sent as { images: Blob[] }).images.map((i) => i.size)).toEqual([3]);
    expect(sent).toMatchObject({ effort: 'medium', model: expect.stringContaining('sonnet') });
  });
  it.each([
    [{ code: 'not_granted' }, 'not_allowed'],
    [{ code: 'rate_limited', reason: 'usage_limit' }, 'usage_limit'],
    [{ code: 'rate_limited' }, 'busy'],
    [{ code: 'invalid_json' }, 'failed'],
  ])('explains %j', async (error, code) => {
    await expect(askWithAccount(async () => sampleWith(async () => { throw error; }))(options)).rejects.toMatchObject({ code });
  });
  it('rejects an answer with the wrong shape, and photos where they are not possible', async () => {
    await expect(askWithAccount(async () => sampleWith(async () => ({ name: 1 })))(options)).rejects.toMatchObject({ code: 'failed' });
    await expect(askWithAccount(async () => sampleWith(async () => food, false))({ ...options, images: ['data:,'] })).rejects.toMatchObject({ code: 'no_photos' });
  });
});

/** A small stand-in for the page's database. */
function fakeRuntime() {
  const rows = new Map<string, Record<string, unknown>>();
  let notify = () => {};
  let fail = false;
  const docs = () => [...rows].map(([id, data]) => ({ id, exists: true, data: () => data }));
  const collection = {
    doc: (id: string) => ({
      set: async (data: Record<string, unknown>) => { if (fail) throw { code: 'unavailable' }; rows.set(id, data); notify(); },
      delete: async () => { rows.delete(id); notify(); },
    }),
    get: async () => ({ docs: docs() }),
    onSnapshot: (next: (s: object) => void) => {
      notify = () => next({ docs: docs(), metadata: { fromCache: false, hasPendingWrites: false } });
      notify();
      return () => { notify = () => {}; };
    },
  };
  const paths: string[] = [];
  vi.stubGlobal('window', { claude: { use: async (name: string) => (name === 'user' ? { id: async () => 'u1' } : { collection: (p: string) => { paths.push(p); return collection; } }) } });
  return { rows, paths, break: () => { fail = true; } };
}
const meal = (id: string): Meal => ({ id, name: id, minutes: 1, servings: 1, ingredients: [], steps: [] });

describe('keeping data with the page', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('stores privately, newest meal first, and clears everything', async () => {
    const db = fakeRuntime();
    let kept: Kept | null = null;
    const store = (await AccountStore.open((k) => { kept = k; }, () => {}))!;
    void store.saveMeal(meal('a: 1,2'), 1);
    void store.saveSettings({ ...defaultSettings('nl'), mealCount: 5 });
    await store.saveMeal(meal('b'), 2);
    await Promise.resolve();
    expect(db.paths).toEqual(['data/users/u1']);
    expect(kept!.saved.map((m) => m.id)).toEqual(['b', 'a: 1,2']);
    expect(kept!.settings).toMatchObject({ lang: 'nl', mealCount: 5 });
    await store.clear();
    expect(db.rows.size).toBe(0);
  });
  it('reports a failed write', async () => {
    const db = fakeRuntime();
    const problem = vi.fn();
    const store = (await AccountStore.open(() => {}, problem))!;
    db.break();
    expect(await store.saveMeal(meal('a'), 1)).toBe(false);
    expect(problem).toHaveBeenCalledOnce();
  });
  it('makes valid document names', () => {
    expect(mealDoc('ricebowl:rijst 12,ü/x')).toMatch(/^[\w\-.~:@+]+$/);
  });
});
