import type { Equipment } from '../domain/types';

type Both = { en: string; nl: string };

export interface Template {
  id: string;
  base: Both;
  minutes: number;
  equipment: Equipment[];
  /** Foods whose amount the planner adjusts to reach the ranges. */
  carb: string;
  protein: string;
  fat: string;
  /** Fixed grams per serving. */
  extras: Record<string, number>;
  /** "{rice}" becomes "120 g rice". A step is left out unless all its foods, and `needs`, are used. */
  steps: { text: Both; timer?: number; needs?: string }[];
}

const step = (en: string, nl: string, timer?: number, needs?: string) => ({ text: { en, nl }, timer, needs });

export const TEMPLATES: Template[] = [
  {
    id: 'ricebowl', base: { en: 'Rice bowl', nl: 'Rijstkom' }, minutes: 30, equipment: ['hob'],
    carb: 'rice', protein: 'chicken', fat: 'oil', extras: { broccoli: 150, pepper: 75 },
    steps: [
      step('Cook {rice} as the package says.', 'Kook {rice} zoals op de verpakking staat.', 12),
      step('Cut {chicken} into strips.', 'Snijd {chicken} in reepjes.'),
      step('Cut {broccoli} into small florets and slice {pepper}.', 'Snijd {broccoli} in kleine roosjes en {pepper} in reepjes.'),
      step('Heat {oil} in a large pan.', 'Verhit {oil} in een grote pan.'),
      step('Fry the strips until they are cooked through.', 'Bak de reepjes tot ze gaar zijn.', 8, 'chicken'),
      step('Add the vegetables and stir-fry until just tender.', 'Voeg de groente toe en roerbak tot die beetgaar is.', 5, 'broccoli'),
    ],
  },
  {
    id: 'traybake', base: { en: 'Oven tray', nl: 'Ovenschotel' }, minutes: 45, equipment: ['oven'],
    carb: 'potatoes', protein: 'cod', fat: 'oil', extras: { courgette: 150, tomato: 100 },
    steps: [
      step('Heat the oven to 200 °C.', 'Verwarm de oven voor op 200 °C.'),
      step('Cut {potatoes} into small cubes and spread them on a baking tray.', 'Snijd {potatoes} in kleine blokjes en verdeel ze over een bakplaat.'),
      step('Drizzle with {oil}, season, and put the tray in the oven.', 'Besprenkel met {oil}, breng op smaak en zet de bakplaat in de oven.', 20),
      step('Slice {courgette} and halve {tomato}, then add them to the tray.', 'Snijd {courgette} in plakken, halveer {tomato} en leg alles op de bakplaat.'),
      step('Lay {cod} on top and bake until it flakes easily.', 'Leg {cod} erop en bak tot de vis makkelijk uit elkaar valt.', 14),
    ],
  },
  {
    id: 'noodles', base: { en: 'Peanut noodles', nl: 'Pindanoedels' }, minutes: 25, equipment: ['hob'],
    carb: 'noodles', protein: 'tofu', fat: 'peanutbutter', extras: { carrot: 75, pepper: 75 },
    steps: [
      step('Press {tofu} dry and cut it into cubes.', 'Dep {tofu} droog en snijd in blokjes.'),
      step('Cook {noodles} as the package says and keep a cup of the water.', 'Kook {noodles} zoals op de verpakking staat en bewaar een kop kookvocht.', 5),
      step('Fry the cubes in a non-stick pan until golden.', 'Bak de blokjes goudbruin in een antiaanbakpan.', 8, 'tofu'),
      step('Slice {carrot} and {pepper} thinly and fry them briefly.', 'Snijd {carrot} en {pepper} dun en bak kort mee.', 3),
      step('Stir {peanutbutter} with some cooking water into a sauce.', 'Roer {peanutbutter} met wat kookvocht tot een saus.'),
    ],
  },
  {
    id: 'pasta', base: { en: 'Tomato pasta', nl: 'Tomatenpasta' }, minutes: 20, equipment: ['hob'],
    carb: 'pasta', protein: 'tuna', fat: 'oil', extras: { tomato: 200, onion: 40 },
    steps: [
      step('Cook {pasta} as the package says.', 'Kook {pasta} zoals op de verpakking staat.', 10),
      step('Chop {onion} and fry it gently in {oil}.', 'Snipper {onion} en fruit zachtjes in {oil}.', 4),
      step('Dice {tomato} and simmer it into a sauce.', 'Snijd {tomato} in blokjes en laat inkoken tot een saus.', 8),
      step('Drain {tuna} and stir it through the sauce.', 'Laat {tuna} uitlekken en roer door de saus.'),
    ],
  },
  {
    id: 'curry', base: { en: 'Lentil curry', nl: 'Linzencurry' }, minutes: 35, equipment: ['hob'],
    carb: 'rice', protein: 'tofu', fat: 'oil', extras: { lentils: 30, spinach: 100, onion: 40 },
    steps: [
      step('Cook {rice} as the package says.', 'Kook {rice} zoals op de verpakking staat.', 12),
      step('Chop {onion} and fry it in {oil} with curry powder.', 'Snipper {onion} en bak in {oil} met kerriepoeder.', 4),
      step('Add {lentils} with twice as much water and simmer until soft.', 'Voeg {lentils} toe met twee keer zoveel water en laat gaar koken.', 20),
      step('Cut {tofu} into cubes and warm it in the curry.', 'Snijd {tofu} in blokjes en warm mee in de curry.', 5),
      step('Stir in {spinach} until it wilts.', 'Roer {spinach} erdoor tot die geslonken is.'),
    ],
  },
  {
    id: 'chilli', base: { en: 'Chilli', nl: 'Chili' }, minutes: 35, equipment: ['hob'],
    carb: 'rice', protein: 'beef', fat: 'avocado', extras: { beans: 60, tomato: 150, onion: 40 },
    steps: [
      step('Cook {rice} as the package says.', 'Kook {rice} zoals op de verpakking staat.', 12),
      step('Fry {beef} in a dry pan until browned.', 'Bak {beef} rul in een droge pan.', 7),
      step('Chop {onion} and {tomato} and add them with chilli and cumin.', 'Snijd {onion} en {tomato} fijn en voeg toe met chili en komijn.'),
      step('Rinse {beans}, stir them in and let everything simmer.', 'Spoel {beans} af, roer erdoor en laat alles pruttelen.', 15),
      step('Slice {avocado} for on top.', 'Snijd {avocado} in plakjes voor erop.'),
    ],
  },
  {
    id: 'wrap', base: { en: 'Warm wrap', nl: 'Warme wrap' }, minutes: 15, equipment: ['hob'],
    carb: 'wraps', protein: 'egg', fat: 'feta', extras: { spinach: 60, tomato: 80 },
    steps: [
      step('Beat {egg} and cook it as a flat omelette.', 'Klop {egg} los en bak er een platte omelet van.', 4),
      step('Slice {tomato} and wash {spinach}.', 'Snijd {tomato} in plakjes en was {spinach}.'),
      step('Warm {wraps} in a dry pan.', 'Verwarm {wraps} in een droge pan.', 1),
      step('Fill the wraps and crumble {feta} over them.', 'Beleg de wraps en verkruimel {feta} erover.'),
    ],
  },
  {
    id: 'oats', base: { en: 'Oat bowl', nl: 'Havermoutkom' }, minutes: 5, equipment: [],
    carb: 'oats', protein: 'skyr', fat: 'almonds', extras: { blueberries: 80 },
    steps: [
      step('Put {skyr} in a bowl.', 'Schep {skyr} in een kom.'),
      step('Stir in {oats} and let it soften.', 'Roer {oats} erdoor en laat even wellen.', 3),
      step('Chop {almonds} and scatter them over the bowl.', 'Hak {almonds} grof en strooi ze erover.'),
      step('Top with {blueberries}.', 'Garneer met {blueberries}.'),
    ],
  },
  {
    id: 'salad', base: { en: 'Quinoa salad', nl: 'Quinoasalade' }, minutes: 25, equipment: ['hob'],
    carb: 'quinoa', protein: 'prawns', fat: 'avocado', extras: { tomato: 100, spinach: 50 },
    steps: [
      step('Rinse {quinoa} and cook it as the package says.', 'Spoel {quinoa} af en kook zoals op de verpakking staat.', 15),
      step('Fry {prawns} in a non-stick pan until pink.', 'Bak {prawns} in een antiaanbakpan tot ze roze zijn.', 4),
      step('Cut {tomato} into pieces and wash {spinach}.', 'Snijd {tomato} in stukjes en was {spinach}.'),
      step('Dice {avocado}.', 'Snijd {avocado} in blokjes.'),
    ],
  },
  {
    id: 'toast', base: { en: 'Toasted sandwich', nl: 'Warme boterham' }, minutes: 12, equipment: ['hob'],
    carb: 'bread', protein: 'cottage', fat: 'gouda', extras: { tomato: 80, mushrooms: 80 },
    steps: [
      step('Slice {mushrooms} and fry them until brown.', 'Snijd {mushrooms} in plakjes en bak bruin.', 5),
      step('Toast {bread} in the same pan.', 'Rooster {bread} in dezelfde pan.', 3),
      step('Spread with {cottage}.', 'Besmeer met {cottage}.'),
      step('Slice {tomato} and lay it on top.', 'Snijd {tomato} in plakjes en leg erop.'),
      step('Finish with {gouda} and let it melt with a lid on the pan.', 'Maak af met {gouda} en laat smelten met een deksel op de pan.', 2),
    ],
  },
  {
    id: 'tempeh', base: { en: 'Quinoa bowl', nl: 'Quinoakom' }, minutes: 30, equipment: ['hob'],
    carb: 'quinoa', protein: 'tempeh', fat: 'oil', extras: { broccoli: 120, carrot: 60 },
    steps: [
      step('Rinse {quinoa} and cook it as the package says.', 'Spoel {quinoa} af en kook zoals op de verpakking staat.', 15),
      step('Cut {tempeh} into thin slices.', 'Snijd {tempeh} in dunne plakken.'),
      step('Heat {oil} in a pan and fry the slices until golden.', 'Verhit {oil} in een pan en bak de plakken goudbruin.', 8, 'tempeh'),
      step('Cut {broccoli} and {carrot} small and steam them.', 'Snijd {broccoli} en {carrot} klein en stoom ze.', 6),
    ],
  },
];
