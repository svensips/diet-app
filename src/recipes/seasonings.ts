import type { Lang } from '../domain/types';

/** id | English | Dutch | unit | groups and allergens */
const TABLE = `
garlic|garlic|knoflook|clove|
ginger|fresh ginger|verse gember|cm|
cumin|ground cumin|gemalen komijn|tsp|
corianderseed|ground coriander|gemalen korianderzaad|tsp|
turmeric|turmeric|kurkuma|tsp|
garam|garam masala|garam masala|tsp|
currypowder|curry powder|kerriepoeder|tsp|
paprika|sweet paprika|paprikapoeder|tsp|
smokedpaprika|smoked paprika|gerookt paprikapoeder|tsp|
cinnamon|cinnamon|kaneel|tsp|
nutmeg|nutmeg|nootmuskaat|pinch|
oregano|dried oregano|gedroogde oregano|tsp|
thyme|dried thyme|gedroogde tijm|tsp|
rosemary|dried rosemary|gedroogde rozemarijn|tsp|
italian|Italian herbs|Italiaanse kruiden|tsp|
bay|bay leaf|laurierblad|piece|
allspice|allspice|piment|tsp|
sumac|sumac|sumak|tsp|
zaatar|za’atar|za’atar|tsp|sesame
raselhanout|ras el hanout|ras el hanout|tsp|
fivespice|five-spice powder|vijfkruidenpoeder|tsp|
mustardseed|mustard seeds|mosterdzaad|tsp|
chiliflakes|chilli flakes|chilivlokken|tsp|
redchilli|red chilli, sliced|rode chilipeper in ringetjes|piece|
cayenne|cayenne pepper|cayennepeper|tsp|
stock|vegetable stock powder|groentebouillonpoeder|tsp|
ricevinegar|rice vinegar|rijstazijn|tbsp|
winevinegar|red wine vinegar|rodewijnazijn|tbsp|
balsamic|balsamic vinegar|balsamicoazijn|tbsp|
lime|juice of {n} lime|sap van {n} limoen|piece|
lemon|juice of {n} lemon|sap van {n} citroen|piece|
lemonzest|grated lemon zest|geraspte citroenschil|tsp|
coriander|fresh coriander|verse koriander|handful|
parsley|fresh parsley|verse peterselie|handful|
basil|fresh basil|verse basilicum|handful|
mint|fresh mint|verse munt|handful|
dill|fresh dill|verse dille|handful|
chives|chives|bieslook|handful|
thaibasil|Thai basil|Thaise basilicum|handful|
lemongrass|lemongrass stalk, bruised|stengel citroengras, gekneusd|piece|
vanilla|vanilla extract|vanille-extract|tsp|
bakingpowder|baking powder|bakpoeder|tsp|
horseradish|grated horseradish|geraspte mierikswortel|tsp|
`;

export type Unit = 'clove' | 'cm' | 'tsp' | 'tbsp' | 'pinch' | 'handful' | 'piece';

export interface Seasoning {
  id: string;
  name: Record<Lang, string>;
  unit: Unit;
  tags: string[];
}

export const SEASONINGS: Seasoning[] = TABLE.trim().split('\n').map((line) => {
  const [id, en, nl, unit, tags] = line.split('|') as [string, string, string, Unit, string];
  return { id, name: { en, nl }, unit, tags: tags.split(' ').filter(Boolean) };
});
const BY_ID = new Map(SEASONINGS.map((s) => [s.id, s]));

export const seasoning = (id: string): Seasoning => {
  const found = BY_ID.get(id);
  if (!found) throw new Error(`Unknown seasoning: ${id}`);
  return found;
};

const UNITS: Record<Unit, Record<Lang, [one: string, more: string]>> = {
  clove: { en: ['clove', 'cloves'], nl: ['teentje', 'teentjes'] },
  cm: { en: ['cm', 'cm'], nl: ['cm', 'cm'] },
  tsp: { en: ['tsp', 'tsp'], nl: ['tl', 'tl'] },
  tbsp: { en: ['tbsp', 'tbsp'], nl: ['el', 'el'] },
  pinch: { en: ['pinch', 'pinches'], nl: ['snufje', 'snufjes'] },
  handful: { en: ['handful', 'handfuls'], nl: ['handje', 'handjes'] },
  piece: { en: ['', ''], nl: ['', ''] },
};
const PARTS: Record<number, string> = { 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' };
const WHOLE_ONLY: Unit[] = ['clove', 'pinch'];

/** "1½ tsp ground cumin" for this many servings, in amounts a kitchen can measure. */
export function measure(id: string, perServing: number, servings: number): Record<Lang, string> {
  const { name, unit } = seasoning(id);
  const raw = perServing * servings;
  const step = WHOLE_ONLY.includes(unit) ? 1 : raw >= 3 ? 1 : raw >= 1 ? 0.5 : 0.25;
  const n = Math.max(step, Math.round(raw / step) * step);
  const amount = `${Math.floor(n) || ''}${PARTS[n % 1]}`;
  const say = (lang: Lang) => name[lang].includes('{n}') ? name[lang].replace('{n}', amount) : [amount, UNITS[unit][lang][n > 1 ? 1 : 0], name[lang]].filter(Boolean).join(' ');
  return { en: say('en'), nl: say('nl') };
}
