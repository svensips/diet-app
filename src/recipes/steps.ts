import type { Lang, MealIngredient, Step } from '../domain/types';
import type { Dish } from './catalogue';
import { food, type Food } from './foods';

type Both = Record<Lang, string>;

/** An ingredient as the steps see it. `slot` says which words in the dish stand for it. */
export interface Item {
  slot: string;
  food: Food;
  name: Both;
  short: Both;
  grams: number;
}

/** How to prepare a food. {x} is the food with its amount. */
const CUT: Record<string, Both> = {
  dice: { en: 'Cut {x} into 2 cm pieces.', nl: 'Snijd {x} in stukjes van 2 cm.' },
  dice2: { en: 'Cut {x} into 2 cm cubes.', nl: 'Snijd {x} in blokjes van 2 cm.' },
  dice1: { en: 'Cut {x} into 1 cm pieces.', nl: 'Snijd {x} in stukjes van 1 cm.' },
  strip: { en: 'Slice {x} into strips.', nl: 'Snijd {x} in reepjes.' },
  slice: { en: 'Cut {x} into slices of 1 cm.', nl: 'Snijd {x} in plakken van 1 cm.' },
  sliceveg: { en: 'Slice {x} thinly.', nl: 'Snijd {x} in dunne plakjes.' },
  segment: { en: 'Peel {x} and cut into segments.', nl: 'Schil {x} en snijd in partjes.' },
  floret: { en: 'Cut {x} into small florets.', nl: 'Snijd {x} in kleine roosjes.' },
  halve: { en: 'Halve {x}.', nl: 'Halveer {x}.' },
  ring: { en: 'Peel {x} and cut into thin half rings.', nl: 'Pel {x} en snijd in dunne halve ringen.' },
  ringthin: { en: 'Slice {x} into thin rings.', nl: 'Snijd {x} in dunne ringetjes.' },
  shred: { en: 'Shred {x}.', nl: 'Snijd {x} in dunne repen.' },
  trim: { en: 'Trim the ends off {x}.', nl: 'Haal de uiteinden van {x}.' },
  wash: { en: 'Wash {x}.', nl: 'Was {x}.' },
  rinse: { en: 'Rinse {x} in a sieve.', nl: 'Spoel {x} af in een zeef.' },
  drain: { en: 'Drain and rinse {x}.', nl: 'Laat {x} uitlekken en spoel af.' },
  pat: { en: 'Pat {x} dry with kitchen paper.', nl: 'Dep {x} droog met keukenpapier.' },
  flake: { en: 'Flake {x} with a fork.', nl: 'Verdeel {x} met een vork in stukjes.' },
  crumble: { en: 'Crumble {x}.', nl: 'Verkruimel {x}.' },
  tear: { en: 'Tear {x} into pieces.', nl: 'Scheur {x} in stukken.' },
  chop: { en: 'Chop {x} finely.', nl: 'Hak {x} fijn.' },
  choprough: { en: 'Chop {x} roughly.', nl: 'Hak {x} grof.' },
  potato: { en: 'Peel {x} and cut into 2 cm cubes.', nl: 'Schil {x} en snijd in blokjes van 2 cm.' },
};

const FRY: Partial<Record<Food['cls'], Both>> = {
  meat: { en: 'Fry {x} over high heat until brown and cooked through.', nl: 'Bak {x} op hoog vuur bruin en gaar.' },
  stew: { en: 'Brown {x} well over high heat.', nl: 'Bak {x} op hoog vuur rondom goed bruin.' },
  mince: { en: 'Fry {x} until loose, brown and cooked through.', nl: 'Bak {x} rul, bruin en gaar.' },
  cured: { en: 'Fry {x} until lightly browned.', nl: 'Bak {x} lichtbruin.' },
  white: { en: 'Fry {x} on both sides until it flakes easily.', nl: 'Bak {x} aan beide kanten tot de vis makkelijk uit elkaar valt.' },
  oily: { en: 'Fry {x} on both sides until just cooked.', nl: 'Bak {x} aan beide kanten net gaar.' },
  shell: { en: 'Fry {x} until cooked through.', nl: 'Bak {x} gaar.' },
  plant: { en: 'Fry {x} until golden on all sides.', nl: 'Bak {x} rondom goudbruin.' },
  legume: { en: 'Fry {x} until warm and a little crisp.', nl: 'Bak {x} tot ze warm en een beetje krokant zijn.' },
  veg: { en: 'Fry {x} until tender.', nl: 'Bak {x} gaar.' },
};

const WATER: Record<string, Both> = {
  boil: { en: 'Cook {x} as the pack says and drain.', nl: 'Kook {x} zoals op de verpakking staat en giet af.' },
  soak: { en: 'Cover {x} with boiling water, leave to stand with a lid on and drain if needed.', nl: 'Overgiet {x} met kokend water, laat afgedekt staan en giet zo nodig af.' },
  potato: { en: 'Peel {x}, cut into chunks and boil until tender. Drain well.', nl: 'Schil {x}, snijd in stukken en kook gaar. Giet goed af.' },
  warm: { en: 'Warm {x} in a dry frying pan or the oven.', nl: 'Verwarm {x} in een droge koekenpan of de oven.' },
  toast: { en: 'Toast {x}.', nl: 'Rooster {x}.' },
};

const SAY = {
  oven: { en: 'Preheat the oven to {n} °C.', nl: 'Verwarm de oven voor op {n} °C.' },
  heat: { en: 'Heat {x} in a large pan.', nl: 'Verhit {x} in een ruime pan.' },
  batches: { en: 'Do this in {n} batches, so that it browns instead of stewing.', nl: 'Doe dit in {n} delen, zodat het bruin bakt en niet gaat stoven.' },
  trays: { en: 'Use two trays, so that everything browns.', nl: 'Gebruik twee bakplaten, zodat alles bruin wordt.' },
  egg: { en: 'Boil {x} for 8 minutes, then peel and halve.', nl: 'Kook {x} in 8 minuten hard, pel en halveer.' },
  poach: { en: 'Add {x} and let it cook gently until done.', nl: 'Voeg {x} toe en laat zachtjes gaar worden.' },
  aromaSpiced: { en: 'Fry {x} gently until soft. Add {s} for the last minute.', nl: 'Bak {x} zachtjes tot het glazig is. Bak de laatste minuut {s} mee.' },
  aroma: { en: 'Fry {x} gently until soft.', nl: 'Bak {x} zachtjes tot het glazig is.' },
  spices: { en: 'Fry {s} for a minute.', nl: 'Bak {s} een minuut.' },
  veg: { en: 'Add {x} and stir-fry until just tender.', nl: 'Voeg {x} toe en roerbak beetgaar.' },
  into: { en: 'Add {x} and simmer until just tender.', nl: 'Voeg {x} toe en laat beetgaar worden.' },
  griddle: { en: 'Fry {x} in a hot pan until browned and tender.', nl: 'Bak {x} in een hete pan bruin en gaar.' },
  boilveg: { en: 'Boil or steam {x} until just tender.', nl: 'Kook of stoom {x} beetgaar.' },
  serve: { en: 'Serve with {x}.', nl: 'Serveer met {x}.' },
  porridge: { en: 'Whisk {x} into four times as much boiling salted water and stir until thick.', nl: 'Klop {x} door vier keer zoveel kokend water met wat zout en roer tot het dik is.' },
  aside: { en: 'Serve {x} with it.', nl: 'Serveer {x} erbij.' },
  drizzle: { en: 'Drizzle with {x}.', nl: 'Besprenkel met {x}.' },
  finish: { en: 'Finish with {f}.', nl: 'Maak af met {f}.' },
  season: { en: 'Season with {s}.', nl: 'Breng op smaak met {s}.' },
  salt: { en: 'a pinch of salt', nl: 'een snufje zout' },
  taste: { en: 'Taste, and add salt and pepper if needed.', nl: 'Proef en voeg zo nodig zout en peper toe.' },
  enjoy: { en: 'Serve straight away.', nl: 'Serveer meteen.' },
} satisfies Record<string, Both>;

const FATS = ['oil', 'sunoil', 'butter', 'sesameoil', 'evoo'];
/** Most grams of meat, fish or tofu that brown well in one pan, and of everything on one tray. */
const PAN = 450;
const TRAY = 1100;
const RAW: Food['cls'][] = ['meat', 'stew', 'mince', 'white', 'oily', 'shell'];

const join = (parts: string[], lang: Lang) =>
  (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} ${lang === 'nl' ? 'en' : 'and'} ${parts.at(-1)}`);

/** A main or side dish with the seasonings that cook along. */
export interface Part {
  dish: Dish;
  cook: Both[];
}

/** Writes the steps in one language. A null timer means there is nothing to wait for. */
function write(lang: Lang, [main, ...sides]: Part[], items: Item[], finish: Both[]): { text: string; timer: number | null }[] {
  const steps: { text: string; timer: number | null }[] = [];
  const told = new Set<Item>();
  let { cook } = main!;
  let cookTold = cook.length === 0;
  let finishTold = finish.length === 0;
  const both = (text: Both) => text[lang];

  const at = (keys: string) => keys.split('+').flatMap((key) => items.filter((i) => i.slot === key || i.slot === `${key}+`));
  /** With the amount the first time. */
  const names = (list: Item[]) => [...new Map(list.map((item) => {
    const first = !told.has(item);
    told.add(item);
    return [item, first ? `${item.grams} g ${both(item.name)}` : both(item.short)];
  })).values()];
  const say = (list: Item[]) => join(names(list), lang);
  const fill = (text: Both, list: Item[]) => both(text).replace('{x}', () => say(list));
  const add = (parts: (string | null)[], timer: number | null = null) => {
    const text = parts.filter(Boolean).join(' ');
    if (text) steps.push({ text, timer });
  };
  const most = (list: Item[], place: 'pan' | 'oven') => Math.max(0, ...list.map((i) => i.food[place] ?? 0)) || null;
  const cut = (list: Item[]) => list.filter((i) => !told.has(i) && CUT[i.food.cut]).map((i) => fill(CUT[i.food.cut]!, [i])).join(' ');
  /** The first fat that has not been used yet goes in the pan. */
  const heat = () => {
    const fat = items.find((i) => FATS.includes(i.food.id) && i.slot === i.food.id && !told.has(i));
    return fat ? fill(SAY.heat, [fat]) : null;
  };

  function fry(list: Item[]) {
    for (const item of list) {
      const { cls } = item.food;
      if (cls === 'egg') { add([fill(SAY.egg, [item])], 8); continue; }
      const how = item.food.cut === 'potato' ? null : FRY[cls];
      if (item.food.cut === 'potato') { add([fill(WATER.potato!, [item])], item.food.pan); continue; }
      const prep = cut([item]);
      if (!how) { if (prep) add([prep]); continue; }
      const parts = Math.ceil(item.grams / PAN);
      add([prep, heat(), fill(how, [item]), RAW.includes(cls) && parts > 1 ? both(SAY.batches).replace('{n}', String(parts)) : null], item.food.pan);
    }
  }

  function boil(list: Item[]) {
    for (const item of list) {
      const how = WATER[item.food.cut];
      if (how) add([fill(how, [item])], item.food.pan);
      else if (item.food.cls === 'carb') add([fill(SAY.porridge, [item])], item.food.pan);
    }
  }

  function macro(name: string, args: string[]) {
    const list = at(args.join('+'));
    if (name === 'oven') return add([both(SAY.oven).replace('{n}', args[0]!)]);
    if (!list.length && name !== 'aroma') return;
    switch (name) {
      case 'cut': return add([cut(list)]);
      case 'boil': return boil(list);
      case 'cook': return fry(list);
      case 'poach': {
        const eggs = list.filter((i) => i.food.cls === 'egg');
        const rest = list.filter((i) => i.food.cls !== 'egg');
        if (rest.length) add([cut(rest), fill(SAY.poach, rest)], most(rest, 'pan'));
        return eggs.forEach((i) => add([fill(SAY.egg, [i])], 8));
      }
      case 'aroma': {
        const spices = cookTold ? '' : join(cook.map(both), lang);
        cookTold = true;
        if (list.length) return add([cut(list), heat(), fill(spices ? SAY.aromaSpiced : SAY.aroma, list).replace('{s}', () => spices)], 4);
        return spices ? add([heat(), both(SAY.spices).replace('{s}', () => spices)], 1) : undefined;
      }
      case 'veg': return add([cut(list), heat(), fill(SAY.veg, list)], most(list, 'pan'));
      case 'griddle': return add([cut(list), fill(SAY.griddle, list)], most(list, 'pan'));
      case 'into': return add([cut(list), fill(SAY.into, list)], most(list, 'pan'));
      case 'boilveg': {
        boil(list.filter((i) => WATER[i.food.cut]));
        const rest = list.filter((i) => !WATER[i.food.cut]);
        const raw = rest.filter((i) => i.food.pan === null);
        if (raw.length) add([cut(raw)]);
        const cooked = rest.filter((i) => i.food.pan !== null);
        return cooked.length ? add([cut(cooked), fill(SAY.boilveg, cooked)], most(cooked, 'pan')) : undefined;
      }
      case 'cookmash': return add([fill(SAY.boilveg, list)], 20);
      case 'serve': return add([fill(SAY.serve, list)]);
      default: throw new Error(`Unknown step: ${name}`);
    }
  }

  function free(text: string, timer: string | null) {
    let last = true;
    const kept = text.split(/(?<=[.!])\s+/).map((sentence) => {
      const lists = [...sentence.matchAll(/\{([\w+]+)\}/g)].map((m) => m[1]!.split('+'));
      // Checked before anything is named, so that what is left of a dropped sentence still gets a step.
      const whole = lists.every((keys) => keys.includes('s') || at(keys.join('+')).length > 0);
      // A remark such as "Cold rice fries best" goes with the sentence before it.
      last = lists.length ? whole : last;
      return last ? sentence.replace(/\{([\w+]+)\}/g, (_, keys: string) => {
        if (keys === 's' && !cook.length) return both(SAY.salt);
        const list = keys.split('+').flatMap((key) => {
          if (key !== 's') return names(at(key));
          cookTold = true;
          return cook.map(both);
        });
        return join([...new Set(list)], lang);
      }) : null;
    });
    if (!kept.some(Boolean)) return;
    const [place, keys] = timer?.split(':') ?? [];
    const minutes = place === 'oven' || place === 'pan' ? most(at(keys!), place) : timer ? Number(timer) : null;
    const tray = place === 'oven' && at(keys!).reduce((sum, i) => sum + i.grams, 0) > TRAY;
    add([...kept, tray ? both(SAY.trays) : null], minutes);
  }

  // The side dishes come before the last step of the main dish.
  const run = (list: Dish['steps']) => list.forEach(({ text, timer }) => {
    const words = /^!(\w+)\s*(.*)$/.exec(text[lang]);
    if (words) macro(words[1]!, words[2]!.split(/\s+/));
    else free(text[lang], timer);
  });
  run(main!.dish.steps.slice(0, -1));
  const mainTold = cookTold;
  for (const side of sides) {
    cook = side.cook;
    run(side.dish.steps);
  }
  cook = main!.cook;
  cookTold = mainTold;
  run(main!.dish.steps.slice(-1));

  // Whatever the dish has no words for, such as something the user added.
  const loose = items.filter((i) => !told.has(i));
  const cooked = loose.filter((i) => FRY[i.food.cls] && i.food.pan !== null);
  const last = steps.splice(cooked.length || loose.length ? steps.length - 1 : steps.length);
  boil(loose.filter((i) => WATER[i.food.cut]));
  fry(cooked.filter((i) => !WATER[i.food.cut]));
  steps.push(...last);
  const rest = loose.filter((i) => !told.has(i));
  const drops = rest.filter((i) => FATS.includes(i.food.id));
  if (drops.length) add([fill(SAY.drizzle, drops)]);
  const beside = loose.filter((i) => !drops.includes(i));
  if (beside.length) add([cut(rest), fill(SAY.aside, beside)]);

  const sweet = main!.dish.kitchens.includes('sweet');
  add([
    cookTold ? null : both(SAY.season).replace('{s}', () => join(cook.map(both), lang)),
    finishTold ? null : both(SAY.finish).replace('{f}', () => join(finish.map(both), lang)),
    both(sweet ? SAY.enjoy : SAY.taste),
  ]);
  return steps;
}

export function writeSteps(parts: Part[], items: Item[], finish: Both[]): Step[] {
  const en = write('en', parts, items, finish);
  const nl = write('nl', parts, items, finish);
  return en.map((step, n) => ({ text: { en: step.text, nl: nl[n]!.text }, ...(step.timer ? { timerMinutes: step.timer } : {}) }));
}

/** An ingredient of a meal for the steps. Unknown foods are served as they are. */
export function itemOf(i: MealIngredient, known: Food | undefined): Item {
  const name = typeof i.name === 'string' ? { en: i.name, nl: i.name } : i.name;
  const base = i.food ? food(i.food) : known;
  const plain = base && base.kind === 'specific' ? base : undefined;
  return {
    slot: i.slot ?? '', name, grams: i.grams,
    food: plain ?? { ...food('capers'), id: `other-${name.en}` },
    short: plain && typeof i.name !== 'string' ? plain.short : name,
  };
}
