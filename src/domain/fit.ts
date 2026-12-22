import { perMacro, totalMacros } from './nutrition.js';
import { MACROS, type Macros } from './types.js';

export interface Adjustable {
  per100: Macros;
  grams: number;
  min: number;
  max: number;
}

/**
 * Changes the amounts, within their limits, until the meal is inside the target, or as close as possible.
 * Bounded least squares by coordinate descent. Stops early once `done` accepts the rounded amounts.
 */
export function fitAmounts(items: Adjustable[], fixed: Macros, target: { min: Macros; max: Macros }, done?: (grams: number[]) => boolean): number[] {
  const grams = items.map((i) => i.grams);
  const rounded = () => grams.map(Math.round);
  const added = totalMacros(items);
  const now = perMacro((m) => fixed[m] + added[m]);
  for (let round = 0; round < 200; round++) {
    if (done?.(rounded())) break;
    let moved = 0;
    items.forEach((item, k) => {
      let top = 0;
      let bottom = 0;
      for (const m of MACROS) {
        const a = item.per100[m] / 100;
        top += a * (Math.min(target.max[m], Math.max(target.min[m], now[m])) - now[m]);
        bottom += a * a;
      }
      if (bottom <= 0) return;
      const next = Math.min(item.max, Math.max(item.min, grams[k]! + top / bottom));
      const change = next - grams[k]!;
      grams[k] = next;
      moved += Math.abs(change);
      for (const m of MACROS) now[m] += (item.per100[m] * change) / 100;
    });
    // Nothing left to gain.
    if (moved < 0.1) break;
  }
  return rounded();
}
