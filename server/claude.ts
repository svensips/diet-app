import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { objectReader, type Ask, type Write } from '../src/planning/ask.js';
import { PlannerError } from '../src/services/planner.js';

const MODEL = 'claude-opus-5-6';

export interface Claude {
  ask: Ask;
  write: Write;
}

const COMMON = {
  model: MODEL,
  // If a safety filter declines by mistake, another Claude model answers instead.
  betas: ['server-side-fallback-2026-07-01'],
  fallbacks: 'default',
} satisfies Partial<Anthropic.Beta.MessageCreateParams>;

/** Turns every failure into a PlannerError. */
async function guard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof PlannerError) throw error;
    // Status only: messages can repeat what the user sent.
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
      console.error('Claude rejected the API key:', error.status);
      throw new PlannerError('not_configured');
    }
    if (error instanceof Anthropic.RateLimitError) throw new PlannerError('busy');
    if (error instanceof Anthropic.APIError) {
      console.error('Claude API error:', error.status, error.type);
      throw new PlannerError((error.status ?? 0) >= 500 ? 'busy' : 'failed');
    }
    console.error('Unreadable reply from Claude:', error instanceof Error ? error.name : 'unknown');
    throw new PlannerError('failed');
  }
}

function checkStop(reason: string | null) {
  if (reason === 'refusal') throw new PlannerError('refused');
  if (reason !== 'end_turn') {
    console.error('No usable reply from Claude:', reason);
    throw new PlannerError('failed');
  }
}

export const claudeWith = (client: Anthropic): Claude => ({
  ask: ({ schema, system, content, images = [], maxTokens }) => guard(async () => {
    const message = await client.beta.messages.stream({
      ...COMMON,
      max_tokens: maxTokens,
      system,
      messages: [{
        role: 'user',
        content: [
          ...images.map((image) => ({ type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/jpeg' as const, data: image.slice(image.indexOf(',') + 1) } })),
          { type: 'text', text: content },
        ],
      }],
      // Judging size and weight from a photo takes more thought than a name.
      output_config: { effort: images.length ? 'medium' : 'low', format: betaZodOutputFormat(schema) },
    }).finalMessage();
    checkStop(message.stop_reason);
    if (!message.parsed_output) throw new PlannerError('failed');
    return message.parsed_output;
  }),
  write: ({ system, content, maxTokens, signal, onObject, onPart }) => guard(async () => {
    const stream = client.beta.messages.stream({
      ...COMMON, max_tokens: maxTokens, system, messages: [{ role: 'user', content }], output_config: { effort: 'low' },
    }, signal ? { signal } : {});
    stream.on('text', objectReader(onObject, onPart));
    try {
      checkStop((await stream.finalMessage()).stop_reason);
    } catch (error) {
      if (!signal?.aborted) throw error;
    }
  }),
});
