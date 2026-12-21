import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { Ask } from '../src/planning/ask.js';
import { PlannerError } from '../src/services/planner.js';

const MODEL = 'claude-opus-5-6';

/** Sends one request and returns a reply that matches the schema, or throws a PlannerError. */
export const askWith = (client: Anthropic): Ask => async ({ schema, system, content, image, effort, maxTokens }) => {
  try {
    const message = await client.beta.messages.stream({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{
        role: 'user',
        content: [
          ...(image ? [{ type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/jpeg' as const, data: image.slice(image.indexOf(',') + 1) } }] : []),
          { type: 'text', text: content },
        ],
      }],
      output_config: { effort, format: betaZodOutputFormat(schema) },
      // If a safety filter declines by mistake, another Claude model answers instead.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    }).finalMessage();
    if (message.stop_reason === 'refusal') throw new PlannerError('refused');
    if (message.stop_reason !== 'end_turn' || !message.parsed_output) {
      console.error('No usable reply from Claude:', message.stop_reason);
      throw new PlannerError('failed');
    }
    return message.parsed_output;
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
};
