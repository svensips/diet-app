import type { FoodInfo } from '../services/planner';
import { food } from '../recipes/foods';
import { infoOf } from '../recipes/planner';

export interface PhotoFood {
  info: FoodInfo;
  /** A usual edible weight: of one piece when `piece` is true, otherwise of a normal amount. */
  grams: number;
  piece: boolean;
}

/*
 * The loose foods the app reads without Claude, by the name of their class in the photo model.
 * The model also knows food that is mostly sold in a package, such as cheese, bread and meat. That is left out here on
 * purpose: its weight and nutrition are on the label, which only Claude can read.
 * id | usual grams of the edible part, "x" when that is one piece | the same food in the recipes
 * id | usual grams | English | Dutch | carbs without fibre, fat, protein per 100 g, for food the recipes do not have
 */
const TABLE = `
apple|x150|apple
banana|x120|banana
orange|x140|orange
lemon|x60|lemon|citroen|6.5 0.3 1.1
lime|x45|lime|limoen|7.7 0.2 0.7
grapefruit|x230|grapefruit|grapefruit|9 0.1 0.8
grape|150|grapes|druiven|17 0.2 0.7
strawberry|250|strawberries
blueberry|125|blueberries
raspberry|125|raspberries
blackberry|125|blackberries|bramen|4.3 0.5 1.4
cherry|150|cherries|kersen|14 0.2 1.1
plum|x65|plum|pruim|10 0.3 0.7
apricot|x40|apricot|abrikoos|9 0.4 1.4
peach|x140|peach|perzik|8 0.3 0.9
pear|x160|pear
pineapple|x900|pineapple
mango|x250|mango
melon|x700|melon|meloen|7.3 0.2 0.8
watermelon|300|watermelon|watermeloen|7.2 0.2 0.6
kiwi|x75|kiwi|kiwi|11.7 0.5 1.1
pomegranate|x170|pomegranate|granaatappel|14.7 1.2 1.7
papaya|x400|papaya|papaja|9 0.3 0.5
fig|x50|fig|vijg|16 0.3 0.8
coconut|x400|coconut|kokosnoot|6 33 3.3
avocado|x150|avocado
tomato|x100|tomato
cucumber|x350|cucumber
zucchini|x250|courgette
eggplant|x300|aubergine
bell_pepper|x150|bell pepper|paprika|3.5 0.2 0.9
chili|x15|chilli pepper|chilipeper|7.3 0.4 1.9
carrot|x80|carrot
potato|x120|potatoes
sweet_potato|x200|sweetpotato
onion|x100|onion
garlic|x40|garlic|knoflook|31 0.5 6.4
spring_onion|x15|springonion
broccoli|x400|broccoli
cauliflower|x600|cauliflower
cabbage|x800|cabbage|kool|3.3 0.1 1.3
brussels_sprouts|300|sprouts
spinach|200|spinach
lettuce|x200|lettuce|sla|1.6 0.2 1.4
asparagus|250|asparagus|asperges|1.8 0.1 2.2
green_beans|250|greenbeans
peas|150|peas
corn|x120|corn on the cob|maïskolf|16.7 1.4 3.3
beetroot|x120|beetroot|rode biet|6.8 0.2 1.6
radish|100|radish
pumpkin|x1000|pumpkin|pompoen|6 0.1 1
artichoke|x120|artichoke|artisjok|5.1 0.2 3.3
mushroom|250|mushrooms
egg|x50|egg
`;

export const PHOTO_FOODS: Record<string, PhotoFood> = Object.fromEntries(TABLE.trim().split('\n').map((line) => {
  const [id, weight, name, nl, values] = line.split('|') as [string, string, string, string?, string?];
  const [carbs, fat, protein] = (values ?? '').split(' ').map(Number) as [number, number, number];
  return [id, {
    info: nl ? { name: { en: name, nl }, kind: 'specific', per100: { carbs, fat, protein } } : infoOf(food(name)),
    grams: Number(weight.replace('x', '')), piece: weight.startsWith('x'),
  } satisfies PhotoFood];
}));
