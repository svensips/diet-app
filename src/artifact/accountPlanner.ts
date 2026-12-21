import { z } from 'zod';
import type { Lang } from '../domain/types';
import type { Ask } from '../planning/ask';
import { lookup, readPhoto } from '../planning/ingredients';
import { createMeals } from '../planning/meals';
import { PlannerError, type ErrorCode, type Planner } from '../services/planner';
import { use, type Sample } from './runtime';

const DAY = 24 * 60 * 60 * 1000;

function toBlob(dataUrl: string): Blob {
  const bytes = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
  return new Blob([Uint8Array.from(bytes, (c) => c.charCodeAt(0))], { type: 'image/jpeg' });
}

function codeOf(error: unknown): ErrorCode {
  const { code, reason } = (error ?? {}) as { code?: string; reason?: string };
  switch (code) {
    case 'not_granted':
    case 'sampling_disabled':
    case 'not_declared':
    case 'capability_disabled': return 'not_allowed';
    case 'rate_limited': return reason === 'usage_limit' ? 'usage_limit' : 'busy';
    case 'session_expired': return 'signed_out';
    case 'images_unavailable': return 'no_photos';
    case 'refused': return 'refused';
    default: return 'failed';
  }
}

/** Asks Claude on the account of whoever has the page open. */
export const askWithAccount = (load: () => Promise<Sample | null>): Ask => async ({ schema, system, content, image, effort }) => {
  const sample = await load();
  if (!sample) throw new PlannerError('not_allowed');
  if (image && !(await sample.limits().catch(() => null))?.images) throw new PlannerError('no_photos');
  let reply: unknown;
  try {
    reply = await sample.json(
      `${system}\n\nReply with only one JSON value that matches this JSON Schema:\n${JSON.stringify(z.toJSONSchema(schema))}\n\n${content}`,
      {
        ...(image ? { images: [toBlob(image)] } : {}),
        // The same ingredient has the same values tomorrow. New meals must be new.
        cache: effort === 'low' ? { gcTime: DAY } : false,
      },
    );
  } catch (error) {
    throw new PlannerError(codeOf(error));
  }
  const parsed = schema.safeParse(reply);
  if (!parsed.success) throw new PlannerError('failed');
  return parsed.data;
};

export function accountPlanner(lang: Lang): Planner {
  const ask = askWithAccount(() => use('sample'));
  return {
    isExample: false,
    suggestions: () => [],
    async lookup(name) {
      try {
        return await lookup(ask, { name, lang });
      } catch (error) {
        if (error instanceof PlannerError && error.code === 'not_food') return null;
        throw error;
      }
    },
    readPhoto: (image) => readPhoto(ask, { image, lang }),
    createMeals: (request) => createMeals(ask, request),
  };
}
