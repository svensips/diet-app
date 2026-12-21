import { z } from 'zod';
import type { Lang } from '../domain/types';
import { objectReader, type Ask, type Write } from '../planning/ask';
import { lookup, readPhoto } from '../planning/ingredients';
import { createMeals, writeSteps } from '../planning/meals';
import { stepsRequest } from '../planning/stepsRequest';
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
export const askWithAccount = (load: () => Promise<Sample | null>): Ask => async ({ schema, system, content, image }) => {
  const sample = await load();
  if (!sample) throw new PlannerError('not_allowed');
  if (image && !(await sample.limits().catch(() => null))?.images) throw new PlannerError('no_photos');
  let reply: unknown;
  try {
    reply = await sample.json(
      `${system}\n\nReply with only one JSON value that matches this JSON Schema:\n${JSON.stringify(z.toJSONSchema(schema))}\n\n${content}`,
      {
        ...(image ? { images: [toBlob(image)] } : {}),
        effort: 'low',
        // The same ingredient has the same values tomorrow.
        cache: { gcTime: DAY },
      },
    );
  } catch (error) {
    throw new PlannerError(codeOf(error));
  }
  const parsed = schema.safeParse(reply);
  if (!parsed.success) throw new PlannerError('failed');
  return parsed.data;
};

/** Smaller than the platform's everyday model, so it writes faster. */
const FASTEST = { model: 'claude-haiku-5-5', modelTier: 'quick' } as const;

/** Lets Claude write on the account of whoever has the page open. */
export const writeWithAccount = (load: () => Promise<Sample | null>): Write => async ({ system, content, fastest, signal, onObject }) => {
  const sample = await load();
  if (!sample) throw new PlannerError('not_allowed');
  const read = objectReader(onObject);
  try {
    await sample(`${system}\n\n${content}`, {
      // Little thinking up front, so the first words come sooner. A new request must give something new.
      effort: 'low', cache: false, onText: ({ delta }) => read(delta),
      ...(signal ? { signal } : {}), ...(fastest ? FASTEST : {}),
    });
  } catch (error) {
    if (signal?.aborted) return;
    throw new PlannerError(codeOf(error));
  }
};

export function accountPlanner(lang: Lang): Planner {
  const load = () => use('sample');
  const ask = askWithAccount(load);
  const write = writeWithAccount(load);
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
    createMeals: (request, onMeal, signal) => createMeals(write, request, onMeal, signal),
    writeSteps: (meal, settings, onSteps) => writeSteps(write, stepsRequest(meal, settings), onSteps),
  };
}
