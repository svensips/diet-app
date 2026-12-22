import { perMacro } from '../domain/nutrition.js';
import type { Macros, Text } from '../domain/types.js';

export interface PhotoFood {
  name: Exclude<Text, string>;
  per100: Macros;
  /** A usual edible weight: of one piece when `piece` is true, otherwise of a normal amount. */
  grams: number;
  piece: boolean;
}

/*
 * The loose foods the app reads without Claude, by the name of their class in the photo model.
 * The model also knows food that is mostly sold in a package, such as cheese, bread and meat. That is left out here on
 * purpose: its weight and nutrition are on the label, which only Claude can read.
 * id | English | Dutch | carbs fat protein per 100 g | usual grams, "x" when that is one piece
 * Carbs are without fibre and weights are of the edible part.
 */
const TABLE = `
apple|apple|appel|11.5 0.2 0.3|x150
banana|banana|banaan|20 0.3 1.1|x120
orange|orange|sinaasappel|9.4 0.1 0.9|x140
lemon|lemon|citroen|6.5 0.3 1.1|x60
lime|lime|limoen|7.7 0.2 0.7|x45
grapefruit|grapefruit|grapefruit|9 0.1 0.8|x230
grape|grapes|druiven|17 0.2 0.7|150
strawberry|strawberries|aardbeien|5.7 0.3 0.7|250
blueberry|blueberries|blauwe bessen|12 0.3 0.7|125
raspberry|raspberries|frambozen|5.4 0.7 1.2|125
blackberry|blackberries|bramen|4.3 0.5 1.4|125
cherry|cherries|kersen|14 0.2 1.1|150
plum|plum|pruim|10 0.3 0.7|x65
apricot|apricot|abrikoos|9 0.4 1.4|x40
peach|peach|perzik|8 0.3 0.9|x140
pear|pear|peer|12 0.1 0.4|x160
pineapple|pineapple|ananas|11.7 0.1 0.5|x900
mango|mango|mango|13.4 0.4 0.8|x250
melon|melon|meloen|7.3 0.2 0.8|x700
watermelon|watermelon|watermeloen|7.2 0.2 0.6|300
kiwi|kiwi|kiwi|11.7 0.5 1.1|x75
pomegranate|pomegranate|granaatappel|14.7 1.2 1.7|x170
papaya|papaya|papaja|9 0.3 0.5|x400
fig|fig|vijg|16 0.3 0.8|x50
coconut|coconut|kokosnoot|6 33 3.3|x400
avocado|avocado|avocado|1.8 15 2|x150
tomato|tomato|tomaat|2.7 0.2 0.9|x100
cucumber|cucumber|komkommer|2 0.1 0.7|x350
zucchini|courgette|courgette|2.1 0.3 1.2|x250
eggplant|aubergine|aubergine|2.9 0.2 1|x300
bell_pepper|bell pepper|paprika|3.5 0.2 0.9|x150
chili|chilli pepper|chilipeper|7.3 0.4 1.9|x15
carrot|carrot|wortel|6.8 0.2 0.9|x80
potato|potato|aardappel|15.3 0.1 2|x120
sweet_potato|sweet potato|zoete aardappel|17 0.1 1.6|x200
onion|onion|ui|7.6 0.1 1.1|x100
garlic|garlic|knoflook|31 0.5 6.4|x40
spring_onion|spring onion|bosui|4.7 0.2 1.8|x15
broccoli|broccoli|broccoli|4 0.4 2.8|x400
cauliflower|cauliflower|bloemkool|3 0.3 1.9|x600
cabbage|cabbage|kool|3.3 0.1 1.3|x800
brussels_sprouts|Brussels sprouts|spruitjes|5.2 0.3 3.4|300
spinach|spinach|spinazie|1.4 0.4 2.9|200
lettuce|lettuce|sla|1.6 0.2 1.4|x200
asparagus|asparagus|asperges|1.8 0.1 2.2|250
green_beans|green beans|sperziebonen|4.3 0.2 1.8|250
peas|peas|doperwten|8.7 0.4 5.4|150
corn|corn on the cob|maïskolf|16.7 1.4 3.3|x120
beetroot|beetroot|rode biet|6.8 0.2 1.6|x120
radish|radishes|radijs|1.8 0.1 0.7|100
pumpkin|pumpkin|pompoen|6 0.1 1|x1000
artichoke|artichoke|artisjok|5.1 0.2 3.3|x120
mushroom|mushrooms|champignons|2.3 0.3 3.1|250
egg|egg|ei|0.7 9.5 12.6|x50
`;

export const PHOTO_FOODS: Record<string, PhotoFood> = Object.fromEntries(TABLE.trim().split('\n').map((line) => {
  const [id, en, nl, values, weight] = line.split('|') as [string, string, string, string, string];
  const [carbs, fat, protein] = values.split(' ').map(Number) as [number, number, number];
  const macros = { carbs, fat, protein };
  return [id, {
    name: { en, nl }, per100: perMacro((m) => macros[m]),
    grams: Number(weight.replace('x', '')), piece: weight.startsWith('x'),
  } satisfies PhotoFood];
}));
