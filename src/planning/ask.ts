import type { z } from 'zod';

/**
 * One question to Claude, answered with data that matches the schema.
 * The server asks through the Claude API, and the shared page through the viewer's own account.
 * Both throw a PlannerError when there is no usable answer.
 */
export type Ask = <T extends z.ZodType>(options: {
  schema: T;
  system: string;
  content: string;
  /** JPEG data URL. */
  image?: string;
  effort: 'low' | 'medium';
  maxTokens: number;
}) => Promise<z.infer<T>>;
