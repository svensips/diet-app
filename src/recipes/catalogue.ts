import type { Equipment, Lang } from '../domain/types';
import type { Spice } from '../domain/levels';
import { DISHES, SETS, SIDES } from './dishes';

export interface Portion {
  id: string;
  /** Grams per serving, before the amounts are adjusted. */
  grams: number;
}
export interface Slot {
  key: string;
  options: Portion[];
}
export interface Dish {
  id: string;
  name: Record<Lang, string>;
  minutes: number;
  equipment: Equipment[];
  /** Kitchens for a side dish, one kitchen for a main dish. */
  kitchens: string[];
  heat: [least: Spice, most: Spice];
  slots: Slot[];
  fixed: (Portion & { optional: boolean })[];
  /** Seasonings that cook along, and those for the end. Grams hold the kitchen measure per serving. */
  cook: Portion[];
  finish: Portion[];
  steps: { text: Record<Lang, string>; timer: string | null }[];
}

const portion = (word: string): Portion => {
  const [id, grams] = word.split(':');
  return { id: id!, grams: Number(grams) };
};
const list = (text: string) => text.split(/\s+/).filter(Boolean);
const portions = (text: string): Portion[] => list(text).flatMap((w) => (SETS[w] ? portions(SETS[w]) : [portion(w)]));

function parse(block: string): Dish {
  const [head, ...lines] = block.trim().split('\n');
  const [id, en, nl, minutes, equipment, kitchens, heat] = head!.split('|').map((p) => p.trim()) as [string, string, string, string, string, string, string];
  const [least, most] = heat.split('-').map(Number) as [Spice, Spice];
  const dish: Dish = {
    id, name: { en, nl }, minutes: Number(minutes), equipment: list(equipment) as Equipment[], kitchens: list(kitchens), heat: [least, most],
    slots: [], fixed: [], cook: [], finish: [], steps: [],
  };
  for (const line of lines) {
    const kind = line[0]!;
    const rest = line.slice(1).trim();
    if (kind === '=') dish.fixed = list(rest).map((w) => ({ ...portion(w.replace('?', '')), optional: w.endsWith('?') }));
    else if (kind === 's') dish.cook = portions(rest);
    else if (kind === 'f') dish.finish = portions(rest);
    else if (kind === '-') {
      const [, text, timer] = /^(.*?)(?:\s@(\S+))?$/.exec(rest)!;
      const [first, second] = text!.split('||').map((p) => p.trim());
      dish.steps.push({ text: { en: first!, nl: second ?? first! }, timer: timer ?? null });
    } else dish.slots.push({ key: kind, options: portions(rest) });
  }
  return dish;
}

const load = (text: string) => text.trim().split(/\n(?=# )/).map((block) => parse(block.replace(/^# /, '')));

export const MAINS: Dish[] = load(DISHES);
export const EXTRAS: Dish[] = load(SIDES);
const BY_ID = new Map([...MAINS, ...EXTRAS].map((d) => [d.id, d]));
export const dishById = (id: string): Dish | undefined => BY_ID.get(id);

/** Every choice for every slot, without using a food twice. */
export function* combinations(slots: Slot[], taken: string[] = []): Generator<Record<string, Portion>> {
  const [slot, ...rest] = slots;
  if (!slot) return yield {};
  for (const option of slot.options) {
    if (taken.includes(option.id)) continue;
    for (const others of combinations(rest, [...taken, option.id])) yield { [slot.key]: option, ...others };
  }
}

export const fixedIds = (dish: Dish) => dish.fixed.map((f) => f.id);

/** How many different recipes there are, not counting other amounts, spiciness or side dishes. */
export const countRecipes = () => MAINS.reduce((sum, d) => sum + [...combinations(d.slots, fixedIds(d))].length, 0);
