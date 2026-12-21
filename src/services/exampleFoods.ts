import { perMacro } from '../domain/nutrition';
import type { Kind, Macros } from '../domain/types';

export interface Food {
  id: string;
  name: { en: string; nl: string };
  kind: Kind;
  /** Approximate values per 100 g as bought. */
  per100: Macros;
  tags: string[];
  /** Most grams per serving the example planner will add by itself. */
  max: number;
}

// id | English | Dutch | carbs fat protein | max per serving | tags
const TABLE = `
chicken|chicken breast|kipfilet|0 2.6 23|350|meat
beef|lean beef mince|mager rundergehakt|0 8 21|300|meat
ham|cooked ham|gekookte ham|1 4 20|250|meat
cod|cod|kabeljauw|0 0.7 18|350|fish
salmon|salmon|zalm|0 13 20|250|fish
tuna|canned tuna|tonijn uit blik|0 1 25|250|fish
prawns|prawns|garnalen|0 0.5 20|300|shellfish
tofu|tofu|tofu|2 8 14|350|soy
tempeh|tempeh|tempeh|8 11 20|250|soy
egg|eggs|eieren|1 10 12.5|240|egg
cottage|cottage cheese|hüttenkäse|3.5 4.5 11|400|milk cheese
yoghurt|low-fat yoghurt|magere yoghurt|4 0.2 5|400|milk
skyr|skyr|skyr|4 0.2 11|450|milk
gouda|Gouda cheese|Goudse kaas|0 31 24|70|milk cheese
feta|feta|feta|1 22 15|90|milk cheese
lentils|dried lentils|gedroogde linzen|50 1.5 25|120|legume
chickpeas|canned chickpeas|kikkererwten uit blik|16 2.5 7|250|legume
beans|canned kidney beans|kidneybonen uit blik|14 0.6 8|250|legume
rice|uncooked rice|ongekookte rijst|78 0.7 7|180|
pasta|uncooked pasta|ongekookte pasta|71 1.5 12.5|200|gluten
noodles|uncooked noodles|ongekookte noedels|70 2 12|180|gluten
quinoa|uncooked quinoa|ongekookte quinoa|58 6 14|180|
potatoes|potatoes|aardappelen|17 0.1 2|800|
oats|oats|havermout|58 7 13|200|gluten
bread|wholegrain bread|volkorenbrood|40 3 10|300|gluten
wraps|tortilla wraps|tortillawraps|50 7 8|250|gluten
oil|olive oil|olijfolie|0 100 0|45|
peanutbutter|peanut butter|pindakaas|13 50 25|80|peanut
almonds|almonds|amandelen|9 50 21|80|nuts
walnuts|walnuts|walnoten|7 65 15|60|nuts
avocado|avocado|avocado|2 15 2|250|
broccoli|broccoli|broccoli|4 0.4 3|300|vegetable
pepper|bell pepper|paprika|5 0.3 1|300|vegetable
tomato|tomatoes|tomaten|2.7 0.2 0.9|300|vegetable
spinach|spinach|spinazie|1.4 0.4 2.9|300|vegetable
carrot|carrots|wortels|7 0.2 0.8|300|vegetable
courgette|courgette|courgette|2 0.3 1.2|300|vegetable
onion|onion|ui|8 0.1 1|200|vegetable
mushrooms|mushrooms|champignons|2 0.3 3|300|vegetable
coriander|coriander|koriander|1 0.5 2|20|herb
blueberries|blueberries|blauwe bessen|12 0.3 0.7|200|fruit
banana|banana|banaan|20 0.3 1.1|250|fruit
`;

export const FOODS: Food[] = TABLE.trim().split('\n').map((line) => {
  const [id, en, nl, values, max, tags] = line.split('|') as [string, string, string, string, string, string];
  const [carbs, fat, protein] = values.split(' ').map(Number) as [number, number, number];
  return {
    id, name: { en, nl }, kind: 'specific', per100: { carbs, fat, protein },
    tags: tags.split(' ').filter(Boolean), max: Number(max),
  };
});

export const food = (id: string): Food => {
  const found = FOODS.find((f) => f.id === id);
  if (!found) throw new Error(`Unknown example food: ${id}`);
  return found;
};

const GROUPS: [string, string, string][] = [
  ['fish', 'fish', 'vis'],
  ['meat', 'meat', 'vlees'],
  ['cheese', 'cheese', 'kaas'],
  ['nuts', 'nuts', 'noten'],
  ['legume', 'beans and pulses', 'peulvruchten'],
  ['vegetable', 'vegetables', 'groente'],
  ['fruit', 'fruit', 'fruit'],
];

/** A group takes the lowest value of its members, so it never blocks a range too early. */
export const GENERICS: Food[] = GROUPS.map(([tag, en, nl]) => {
  const members = FOODS.filter((f) => f.tags.includes(tag));
  return {
    id: tag, name: { en, nl }, kind: 'generic', tags: [tag], max: 400,
    per100: perMacro((m) => Math.min(...members.map((f) => f.per100[m]))),
  };
});

const clean = (s: string) => s.trim().toLocaleLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** Exact name first, then a name that contains the typed words ("chicken" finds "chicken breast"). */
export function findFood(name: string): Food | undefined {
  const q = clean(name);
  if (q.length < 2) return undefined;
  const all = [...GENERICS, ...FOODS];
  const names = (f: Food) => [clean(f.name.en), clean(f.name.nl)];
  return all.find((f) => names(f).includes(q))
    ?? all.find((f) => names(f).some((n) => n.split(' ').includes(q)))
    ?? (q.length > 2 ? all.find((f) => names(f).some((n) => n.includes(q))) : undefined);
}
