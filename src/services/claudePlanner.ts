import type { Lang, Step } from '../domain/types';
import { stepsRequest } from '../planning/stepsRequest';
import { PlannerError, type ErrorCode, type FoodInfo, type MealsResult, type PhotoResult, type Planner } from './planner';

async function post<T>(path: string, code: string, body: unknown): Promise<T> {
  let reply: Response;
  try {
    reply = await fetch(`/api/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${code}` },
      body: JSON.stringify(body),
    });
  } catch {
    throw new PlannerError('offline');
  }
  const data = await reply.json().catch(() => null) as (T & { error?: ErrorCode }) | null;
  if (!reply.ok || !data) throw new PlannerError(data?.error ?? 'failed');
  return data;
}

export const checkCode = (code: string) => post<{ ok: true }>('check', code, {});

/** Recipes and photo reading by Claude, through our own server. */
export const claudePlanner = (code: string, lang: Lang): Planner => ({
  isExample: false,
  suggestions: () => [],
  async lookup(name) {
    try {
      return await post<FoodInfo>('lookup', code, { name, lang });
    } catch (error) {
      if (error instanceof PlannerError && error.code === 'not_food') return null;
      throw error;
    }
  },
  readPhoto: (images) => post<PhotoResult>('photo', code, { images, lang }),
  async createMeals(request, onMeal) {
    const result = await post<MealsResult>('meals', code, {
      ...request,
      // Pictures stay on the phone.
      ingredients: request.ingredients.map(({ thumb: _thumb, ...rest }) => rest),
    });
    if (result.ok) result.meals.forEach(onMeal);
    return result;
  },
  writeSteps: (meal, settings) => post<Step[]>('steps', code, stepsRequest(meal, settings)),
});
