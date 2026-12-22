import type { Lang } from '../domain/types';
import { PlannerError, type ErrorCode, type FoodInfo, type Helper, type PhotoResult } from './planner';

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

/** Claude through our own server. */
export const serverHelper = (code: string, lang: Lang): Helper => ({
  async lookup(name) {
    try {
      return await post<FoodInfo>('lookup', code, { name, lang });
    } catch (error) {
      if (error instanceof PlannerError && error.code === 'not_food') return null;
      throw error;
    }
  },
  readPhoto: (images) => post<PhotoResult>('photo', code, { images, lang }),
});
