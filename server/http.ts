import Anthropic from '@anthropic-ai/sdk';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { z } from 'zod';
import { askWith, type Ask } from './claude.js';
import { PlannerFailure } from './errors.js';

const MIN_CODE = 16;
const hash = (value: string) => createHash('sha256').update(value).digest();

/**
 * Only people with the access code may spend Claude credit. Without a key and a long
 * enough code the server refuses everything, so a half-finished setup is never open.
 */
function authorize(request: Request) {
  const { ANTHROPIC_API_KEY: key, ACCESS_CODE: code } = process.env;
  if (!key || !code || code.length < MIN_CODE) {
    console.error(`Set ANTHROPIC_API_KEY, and ACCESS_CODE with at least ${MIN_CODE} characters.`);
    throw new PlannerFailure('not_configured');
  }
  const given = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  if (!timingSafeEqual(hash(given), hash(code))) throw new PlannerFailure('unauthorized');
}

let ask: Ask | undefined;
const defaultAsk: Ask = (options) => (ask ??= askWith(new Anthropic()))(options);

/** Wraps one action as a web-standard POST handler. */
export const endpoint = <T extends z.ZodType>(
  schema: T,
  run: (ask: Ask, input: z.infer<T>) => Promise<unknown>,
  askClaude: Ask = defaultAsk,
) => async (request: Request): Promise<Response> => {
  try {
    authorize(request);
    const input = schema.safeParse(await request.json().catch(() => null));
    if (!input.success) throw new PlannerFailure('bad_request');
    return Response.json(await run(askClaude, input.data));
  } catch (error) {
    const failure = error instanceof PlannerFailure ? error : new PlannerFailure('failed');
    if (failure !== error) console.error('Unexpected error:', error);
    return Response.json({ error: failure.code }, { status: failure.status });
  }
};
