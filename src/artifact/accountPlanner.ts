import { z } from 'zod';
import type { Lang } from '../domain/types';
import type { Ask } from '../planning/ask';
import { lookup, readPhoto } from '../planning/ingredients';
import { PlannerError, type ErrorCode, type Helper } from '../services/planner';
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

/** The tier answers instead when the viewer's plan does not have the model. */
const NORMAL = { model: 'claude-sonnet-5-6', modelTier: 'default' } as const;

/** Asks Claude on the account of whoever has the page open. */
export const askWithAccount = (load: () => Promise<Sample | null>): Ask => async ({ schema, system, content, images = [] }) => {
  const sample = await load();
  if (!sample) throw new PlannerError('not_allowed');
  const allowed = images.length ? (await sample.limits().catch(() => null))?.images?.maxCount ?? 0 : 0;
  if (images.length && !allowed) throw new PlannerError('no_photos');
  let reply: unknown;
  try {
    reply = await sample.json(
      `${system}\n\nReply with only one JSON value that matches this JSON Schema:\n${JSON.stringify(z.toJSONSchema(schema))}\n\n${content}`,
      {
        // Judging size and weight from a photo takes more thought than a name. The newest photo matters most.
        ...(images.length ? { images: images.slice(-allowed).map(toBlob), ...NORMAL, effort: 'medium' as const } : { effort: 'low' as const }),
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

/** Claude on the account of whoever has the page open. */
export function accountHelper(lang: Lang): Helper {
  const ask = askWithAccount(() => use('sample'));
  return {
    async lookup(name) {
      try {
        return await lookup(ask, { name, lang });
      } catch (error) {
        if (error instanceof PlannerError && error.code === 'not_food') return null;
        throw error;
      }
    },
    readPhoto: (images) => readPhoto(ask, { images, lang }),
  };
}
