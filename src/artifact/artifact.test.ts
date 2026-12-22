import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '../domain/defaults';
import type { Meal } from '../domain/types';
import { LookupReply } from '../planning/schemas';
import { askWithAccount, writeWithAccount } from './accountPlanner';
import { AccountStore, mealDoc, type Kept } from './accountStore';
import type { Sample, SampleOptions } from './runtime';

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

describe('writing through the viewer’s account', () => {
  const base = { system: 'RULES', content: 'x', fastest: false, maxTokens: 1 };
  const load = (run: (options: SampleOptions) => Promise<void>) => {
    const sent: SampleOptions[] = [];
    const sample = async (_: string, options: SampleOptions = {}) => { sent.push(options); await run(options); return { text: '', truncated: false }; };
    return { sent, load: async () => Object.assign(sample, { json: async () => null, limits: async () => ({}) }) as Sample };
  };
  it('hands over each object while the answer is still coming', async () => {
    const seen: unknown[] = [];
    const claude = load(async ({ onText }) => {
      onText!({ text: '', delta: '{"a":1}\n{"b"' });
      expect(seen).toEqual([{ a: 1 }]);
      onText!({ text: '', delta: ':2}' });
    });
    await writeWithAccount(claude.load)({ ...base, onObject: (o) => seen.push(o) });
    expect(seen).toEqual([{ a: 1 }, { b: 2 }]);
    expect(claude.sent[0]).toMatchObject({ effort: 'low', cache: false });
    expect(claude.sent[0]!.model).toContain('sonnet');
  });
  it('reports whether the asked model answered', async () => {
    const models: (string | null)[] = [];
    const answer = (extra: object) => async () => Object.assign(async () => ({ text: '', truncated: false, ...extra }), { json: async () => null, limits: async () => ({}) }) as Sample;
    await writeWithAccount(answer({ modelApplied: 'claude-sonnet-5-6' }), (m) => models.push(m))({ ...base, onObject: () => {} });
    await writeWithAccount(answer({}), (m) => models.push(m))({ ...base, onObject: () => {} });
    expect(models).toEqual(['claude-sonnet-5-6', null]);
  });
  it('is quiet when stopped, explains other failures, and can use the fastest model', async () => {
    const stop = new AbortController();
    await writeWithAccount(load(async () => { stop.abort(); throw { code: 'cancelled' }; }).load)({ ...base, signal: stop.signal, onObject: () => {} });
    const limited = load(async () => { throw { code: 'rate_limited', reason: 'usage_limit' }; });
    await expect(writeWithAccount(limited.load)({ ...base, fastest: true, onObject: () => {} })).rejects.toMatchObject({ code: 'usage_limit' });
    expect(limited.sent[0]!.model).toContain('haiku');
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
