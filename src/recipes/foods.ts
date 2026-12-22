import { perMacro } from '../domain/nutrition';
import type { Kind, Lang, Macros, Text } from '../domain/types';
import { FOOD_TABLE } from './foodTable';

type Both = Record<Lang, string>;

export type FoodClass =
  | 'meat' | 'stew' | 'mince' | 'cured' | 'white' | 'oily' | 'tinned' | 'shell' | 'plant' | 'egg' | 'legume'
  | 'carb' | 'veg' | 'base' | 'raw' | 'fruit' | 'fat' | 'nuts' | 'dairy' | 'cheese' | 'sauce' | 'taste';

export interface Food {
  id: string;
  name: Both;
  /** For titles, and for later mentions in the steps. */
  short: Both;
  kind: Kind;
  per100: Macros;
  /** Food groups and allergens. */
  tags: string[];
  cls: FoodClass;
  /** How to prepare it, a key of the phrases in steps.ts. */
  cut: string;
  /** Minutes in a pan (or in water for carbs), and in the oven. Null when that does not suit it. */
  pan: number | null;
  oven: number | null;
}

const minutes = (text: string) => (text === '-' ? null : Number(text));

export const FOODS: Food[] = FOOD_TABLE.trim().split('\n').map((line) => {
  const [id, en, nl, values, tags, cls, cut, pan, oven] = line.split('|') as [string, string, string, string, string, FoodClass, string, string, string];
  const [carbs, fat, protein] = values.split(' ').map(Number) as [number, number, number];
  const [enFull, enShort] = en.split('~') as [string, string];
  const [nlFull, nlShort] = nl.split('~') as [string, string];
  return {
    id, name: { en: enFull, nl: nlFull }, short: { en: enShort, nl: nlShort }, kind: 'specific', per100: { carbs, fat, protein },
    tags: tags.split(' ').filter(Boolean), cls, cut, pan: minutes(pan), oven: minutes(oven),
  };
});

const BY_ID = new Map(FOODS.map((f) => [f.id, f]));

export const food = (id: string): Food => {
  const found = BY_ID.get(id);
  if (!found) throw new Error(`Unknown food: ${id}`);
  return found;
};

const GROUPS: [tag: string, en: string, nl: string][] = [
  ['fish', 'fish', 'vis'],
  ['shellfish', 'shellfish', 'schaaldieren'],
  ['meat', 'meat', 'vlees'],
  ['poultry', 'poultry', 'gevogelte'],
  ['beef', 'beef', 'rundvlees'],
  ['pork', 'pork', 'varkensvlees'],
  ['mince', 'mince', 'gehakt'],
  ['cheese', 'cheese', 'kaas'],
  ['milk', 'dairy', 'zuivel'],
  ['nuts', 'nuts', 'noten'],
  ['legume', 'beans and pulses', 'peulvruchten'],
  ['vegetable', 'vegetables', 'groente'],
  ['fruit', 'fruit', 'fruit'],
  ['gluten', 'gluten', 'gluten'],
  ['soy', 'soy', 'soja'],
];

/** A group takes the lowest value of its members, so it never blocks a range too early. */
export const GENERICS: Food[] = GROUPS.map(([tag, en, nl]) => {
  const members = FOODS.filter((f) => f.tags.includes(tag));
  return {
    id: tag, name: { en, nl }, short: { en, nl }, kind: 'generic', tags: [tag], cls: 'taste', cut: '-', pan: null, oven: null,
    per100: perMacro((m) => Math.min(...members.map((f) => f.per100[m]))),
  };
});

/** Other everyday names, and names that would otherwise find the wrong food. */
const ALIASES: Record<string, string[]> = {
  bread: ['brood', 'bread', 'boterham', 'toast'], beefstrips: ['steak', 'biefstuk', 'beef steak'], porkfillet: ['varkenshaas', 'pork fillet'],
  ricenoodles: ['noedels', 'noodles'], eggnoodles: ['bami', 'mie'], pasta: ['spaghetti', 'penne', 'macaroni', 'tagliatelle', 'fusilli'],
  brownrice: ['bruine rijst', 'volkoren rijst'], oil: ['olie', 'oil'], prawns: ['scampi', 'shrimp', 'gamba’s'], paksoi: ['bok choy'], springonion: ['lente-ui', 'bosuitje'],
  courgette: ['zucchini'], aubergine: ['eggplant'], rocket: ['arugula'], coconutmilk: ['kokosmelk'], greenbeans: ['sperzieboon', 'haricots verts', 'boontjes'],
  whitecabbage: ['kool', 'witte kool', 'cabbage'], quark: ['kwark'], lettuce: ['sla', 'ijsbergsla', 'lettuce'], kidney: ['bonen', 'beans', 'bruine bonen'],
  mushrooms: ['paddenstoelen', 'kastanjechampignons'], gouda: ['geraspte kaas', 'goudse kaas', 'cheddar'], smokedsausage: ['worst', 'sausage'], egg: ['ei', 'egg'],
  ham: ['achterham', 'beenham', 'schouderham', 'hamblokjes', 'hamreepjes'], bacon: ['spekblokjes', 'ontbijtspek', 'katenspek'], chicken: ['kipblokjes', 'kipreepjes', 'kipfiletblokjes'],
  wholepasta: ['volkoren pasta', 'volkoren spaghetti', 'volkoren penne', 'volkoren macaroni'], thigh: ['kipdijfilet', 'kipdij'], beefmince: ['tartaar'], potatoes: ['krieltjes', 'aardappel'], cherrytomato: ['snoeptomaten', 'kerstomaten'],
};

export const clean = (s: string) => s.trim().toLocaleLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const words = (s: string) => clean(s).split(/[^\p{L}\d]+/u).filter(Boolean);
/** Without a plural ending, for comparing only. */
const stem = (w: string) => (w.length > 3 ? w.replace(/(en|es|s|e)$/, '') : w);

const ALL = [...GENERICS, ...FOODS].map((f) => {
  const names = [...new Set([...(ALIASES[f.id] ?? []), f.short.en, f.short.nl, f.name.en, f.name.nl].map(clean))];
  return { f, names, stems: names.map((n) => words(n).map(stem)) };
});

/** Best match for a typed name: the exact name, then all typed words, then a known name inside a longer product name. */
export function findFood(name: string, loose = true): Food | undefined {
  const q = clean(name);
  if (q.length < 2) return undefined;
  const typed = words(q).map(stem);
  const all = ALL.find((x) => x.names.includes(q))
    ?? ALL.find((x) => x.stems.some((s) => s.length === typed.length && s.every((w, i) => w === typed[i])))
    ?? ALL.find((x) => x.stems.some((s) => typed.length > 0 && typed.every((w) => s.includes(w))))
    ?? (q.length > 3 ? ALL.find((x) => x.names.some((n) => n.startsWith(q))) : undefined);
  if (all || !loose) return all?.f;
  // "AH kipfilet naturel" holds "kipfilet". The longest name wins, so "sweet potato" beats "potato".
  let best: { f: Food; size: number } | undefined;
  for (const { f, stems } of ALL) {
    for (const s of stems) {
      const size = s.join('').length;
      if (size > 2 && size > (best?.size ?? 0) && s.every((w) => typed.includes(w))) best = { f, size };
    }
  }
  return best?.f;
}

/** Says whether a name falls under something the user avoids. Rather too much than too little. */
export function nameMatcher(avoided: string[]): (name: Text) => boolean {
  const list = avoided.map((a) => words(a).map(stem)).filter((a) => a.length);
  return (name) => (typeof name === 'string' ? [name] : [name.en, name.nl]).some((n) => {
    const own = words(n);
    return list.some((a) => a.every((w) => own.some((o) => (w.length > 2 ? o.startsWith(w) : stem(o) === w))));
  });
}
