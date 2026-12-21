import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { z } from 'zod';
import { PlannerFailure } from './errors.js';

const MODEL = 'claude-opus-5-6';

export type Ask = <T extends z.ZodType>(options: {
  schema: T;
  system: string;
  content: string | Anthropic.Beta.BetaContentBlockParam[];
  effort: 'low' | 'medium';
  maxTokens: number;
}) => Promise<z.infer<T>>;

/** Sends one request and returns a reply that matches the schema, or throws a PlannerFailure. */
export const askWith = (client: Anthropic): Ask => async ({ schema, system, content, effort, maxTokens }) => {
  try {
    const message = await client.beta.messages.stream({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content }],
      output_config: { effort, format: betaZodOutputFormat(schema) },
      // If a safety filter declines by mistake, another Claude model answers instead.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    }).finalMessage();
    if (message.stop_reason === 'refusal') throw new PlannerFailure('refused');
    if (message.stop_reason !== 'end_turn' || !message.parsed_output) {
      console.error('No usable reply from Claude:', message.stop_reason);
      throw new PlannerFailure('failed');
    }
    return message.parsed_output;
  } catch (error) {
    if (error instanceof PlannerFailure) throw error;
    // Status only: messages can repeat what the user sent.
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
      console.error('Claude rejected the API key:', error.status);
      throw new PlannerFailure('not_configured');
    }
    if (error instanceof Anthropic.RateLimitError) throw new PlannerFailure('busy');
    if (error instanceof Anthropic.APIError) {
      console.error('Claude API error:', error.status, error.type);
      throw new PlannerFailure((error.status ?? 0) >= 500 ? 'busy' : 'failed');
    }
    console.error('Unreadable reply from Claude:', error instanceof Error ? error.name : 'unknown');
    throw new PlannerFailure('failed');
  }
};
