import { totalMacros } from './nutrition.js';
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
  for (let round = 0; round < 400; round++) {
    if (done?.(rounded())) break;
    items.forEach((item, k) => {
      let top = 0;
      let bottom = 0;
      const total = totalMacros(items.map((o, j) => ({ per100: o.per100, grams: grams[j]! })));
      for (const m of MACROS) {
        const a = item.per100[m] / 100;
        const now = fixed[m] + total[m];
        top += a * (Math.min(target.max[m], Math.max(target.min[m], now)) - now);
        bottom += a * a;
      }
      if (bottom > 0) grams[k] = Math.min(item.max, Math.max(item.min, grams[k]! + top / bottom));
    });
  }
  return rounded();
}
