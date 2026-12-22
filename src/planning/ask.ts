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
  /** JPEG data URLs. */
  images?: string[];
  maxTokens: number;
}) => Promise<z.infer<T>>;

/**
 * Lets Claude write a series of JSON objects and hands over each one as soon as it is complete.
 * The objects are not checked yet. Resolves when the answer ends or the signal aborts.
 */
export type Write = (options: {
  system: string;
  content: string;
  /** Prefer a smaller, faster model where there is a choice. */
  fastest: boolean;
  maxTokens: number;
  signal?: AbortSignal;
  onObject: (value: unknown) => void;
  /** Gets the object that is being written, as far as it is. Empty between objects. */
  onPart?: (text: string) => void;
}) => Promise<void>;

/**
 * Finds the complete top-level JSON objects in text that arrives in pieces.
 * Line breaks, code fences and a surrounding list are ignored.
 */
export function objectReader(onObject: (value: unknown) => void, onPart?: (text: string) => void): (piece: string) => void {
  let text = '';
  let depth = 0;
  let quoted = false;
  let escaped = false;
  return (piece) => {
    for (const c of piece) {
      if (depth === 0 && c !== '{') continue;
      text += c;
      if (escaped) escaped = false;
      else if (quoted && c === '\\') escaped = true;
      else if (c === '"') quoted = !quoted;
      else if (!quoted && c === '{') depth++;
      else if (!quoted && c === '}' && --depth === 0) {
        const complete = text;
        text = '';
        let value: unknown;
        try {
          value = JSON.parse(complete);
        } catch {
          continue;
        }
        onObject(value);
      }
    }
    onPart?.(text);
  };
}
