/** How much goes into a meal: 1 simple, 2 varied, 3 elaborate. */
export const COMPLEXITY = [1, 2, 3] as const;
export type Complexity = (typeof COMPLEXITY)[number];

/** 0 none, 1 mild, 2 medium, 3 hot. */
export const SPICE = [0, 1, 2, 3] as const;
export type Spice = (typeof SPICE)[number];

/** How healthy a meal is, from 0 to 3. As a wish it is the least that is good enough, so 0 means no preference. */
export const HEALTH = [0, 1, 2, 3] as const;
export type Health = (typeof HEALTH)[number];

/**
 * What a meal really is, counted from everything that goes in, whatever was asked for.
 * The instructions to Claude ask for amounts well inside these limits.
 */
export const complexityOf = (ingredients: number, seasonings: number): Complexity => {
  const parts = ingredients + seasonings;
  return parts >= 17 ? 3 : parts >= 11 ? 2 : 1;
};
