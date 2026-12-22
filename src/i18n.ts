import { high, isAny, low } from './domain/nutrition';
import type { Lang, Range, Text } from './domain/types';
import { PlannerError } from './services/planner';

const en = {
  recipes: 'Recipes', saved: 'Saved', settings: 'Settings',
  ingredients: 'Ingredients', sliders: 'Nutrition', meals: 'Meals',
  carbs: 'Carbs', fat: 'Fat', protein: 'Protein',
  addIngredient: 'Ingredient', photo: 'Photo',
  noIngredients: 'Add what you have at home, or go straight to Create meals for popular ideas.',
  wanted: 'Want', unwanted: "Don't want", specific: 'Specific', generic: 'Generic',
  any: 'any', no: 'no',
  name: 'Name', amount: 'Amount', amountNote: 'The total that goes into the recipe.', grams: 'grams', packageWeight: 'Package weight',
  add: 'Add', save: 'Save', cancel: 'Cancel', remove: 'Remove', close: 'Close',
  editIngredient: 'Edit ingredient',
  genericHint: 'Every meal uses some kind of this.', specificHint: 'Every meal uses exactly this.',
  genericNo: 'No meal uses anything in this group.', specificNo: 'No meal uses this.',
  reading: 'Reading your photo…', photoFailed: 'That photo could not be opened. Try another one.',
  weightFromLabel: 'Weight read from the package.', weightFromScale: 'Weight read from the scale.',
  weightFromCount: '{n} × {x} g, the usual weight of one.', pieces: 'Pieces',
  weightFromEstimate: 'Estimated weight.', weightFromReference: 'Estimated weight, using the size of: {x}.',
  weightTip: 'More precise: put it on a kitchen scale, or lay a bank card next to it.',
  per100: 'Per 100 g', nutritionFromLabel: 'Read from the label.', nutritionTypical: 'Usual values for this food.',
  labelDoubtful: 'Read from the label, but the calories do not match. Please check these.', impossible: 'Together these cannot be more than 100 g.',
  weightUsual: 'A usual amount. Change it to what you have.', byModel: 'Recognised on your phone.', byModelOrClaude: 'Recognised on your phone. Claude can also estimate the weight, or read a label.', askClaude: 'Let Claude look',
  labelPhoto: 'Add a photo of the label', morePhoto: 'Add another photo',
  useAmount: 'How much do you want to use?',
  per: 'Ranges are for', perServing: 'One serving', perRecipe: 'Whole recipe',
  servings: 'Servings', servingOne: 'serving', servingMany: 'servings', fewer: 'Fewer', more: 'More',
  floorNote: 'Not below {x} g, because of {names}', and: 'and',
  viewRecipe: 'View recipe', change: 'Change', ready: 'Done', less: 'Less', over: 'above {x} g', under: 'below {x} g', outside: 'outside your ranges',
  editNote: 'The steps change along with what you change.', mealChanged: 'Recipe changed.',
  complexity: 'Complexity', complexity1: 'Simple', complexity2: 'Varied', complexity3: 'Elaborate',
  spice: 'Spiciness', spice0: 'None', spice1: 'Mild', spice2: 'Medium', spice3: 'Hot',
  health: 'Healthiness', health0: 'Any', health1: 'Fair', health2: 'Healthy', health3: 'Extra',
  healthNote: 'Healthiness counts vegetables, slow carbs, protein and little saturated fat. Meals have at least the level you choose, where possible.',
  match: '{x}% match', nearest: 'No recipe fits exactly. These come closest.',
  seasonings: 'Herbs and seasoning', levelsNote: 'You can change these for new meals in the nutrition section.',
  widthTip: 'Hold a knob and pull to make its range wider, or tap the amount.',
  width: 'Range width', anyAmount: 'Any', orMore: '{x} g or more', lowest: 'lowest', highest: 'highest',
  widen: 'Allow {x} and try again',
  create: 'Create meals', kcal: 'kcal',
  noMeals: 'Your meals appear here, picked from {x} recipes in the app.',
  stale: 'You changed something. Create meals again to update these.',
  
  conflictFail: '{x} clashes with something you avoid. Remove it, or change what you avoid.',
  filterFail: 'No meal fits your settings. Check diet, equipment and cooking time.',
  lookingUp: 'Looking it up…',
  notFood: 'That ingredient is not known. Try another name.',
  writing: 'Finding meals that fit…', 
  
  offline: 'The server could not be reached. Check your connection and try again.',
  unauthorized: 'That access code is not right. Check it under Settings.',
  notConfigured: 'The server is not set up yet. It needs a Claude API key and an access code.',
  busyError: 'Claude is busy, or the credit has run out. Try again in a moment.',
  refused: 'Claude would not answer that. Try different ingredients.',
  failed: 'Something went wrong. Try again.',
  notAllowed: 'Claude is not allowed here yet. Reload the page, try again and allow Claude when asked.',
  usageLimit: 'You have reached the usage limit of your Claude plan. Try again later.',
  signedOut: 'You are signed out of Claude. Sign in and try again.',
  noPhotos: 'This photo could not be read here. Add the ingredient by name.',
  account: 'Recipes are in the app itself. Reading photos and looking up unusual ingredients use your own Claude account and count toward its limits.',
  accountData: 'Saved meals and settings are kept with this page in your Claude account. Ingredients and slider positions stay on this device.',
  notKept: 'This could not be saved to your account. It is only on this device for now.',
  connection: 'Claude', connected: 'Connected. Claude reads your photos and looks up unusual ingredients.',
  notConnected: 'Recipes work without Claude. Enter your access code to read photos and look up unusual ingredients.',
  accessCode: 'Access code', connect: 'Connect', connecting: 'Checking…', disconnect: 'Disconnect',
  perServingShort: 'per serving', perRecipeShort: 'whole recipe',
  min: 'min', yours: 'yours',
  saveMeal: 'Save meal', unsaveMeal: 'Remove from saved', mealRemoved: 'Meal removed.', undo: 'Undo',
  steps: 'Recipe', stepOf: 'Step {a} of {b}', done: 'Next step', finish: 'Finish', back: 'Back one step',
  finished: 'Enjoy your meal!', restart: 'Start again', startTimer: 'Start {x} min timer', stopTimer: 'Stop timer', timeUp: 'Time is up',
  estimate: 'Nutrition values are estimates.',
  noSaved: 'No saved meals yet. Tap the bookmark on a meal to keep it here.',
  general: 'General', language: 'Language', appearance: 'Appearance', system: 'Phone', light: 'Light', dark: 'Dark',
  newMeals: 'New meals', mealCount: 'Number of meals', defaultServings: 'Usual servings', maxTime: 'Longest cooking time', noLimit: 'No limit',
  defaultBasis: 'Usual ranges',
  food: 'What you eat', diet: 'Diet', everything: 'Everything', pescatarian: 'Pescatarian', vegetarian: 'Vegetarian', vegan: 'Vegan',
  allergies: 'Allergies', allergyNote: 'Always check the label. A recipe can miss a hidden allergen.',
  neverUse: 'Never use', neverUseHint: 'Ingredient',
  kitchen: 'Kitchen', equipment: 'Equipment', keepAwake: 'Keep the screen on while cooking',
  data: 'Your data', dataNote: 'Everything is stored only on this device for now.', deleteAll: 'Delete my data', deleteSure: 'Tap again to delete everything',
  gluten: 'Gluten', milk: 'Milk', egg: 'Egg', nuts: 'Nuts', peanut: 'Peanut', soy: 'Soy', fish: 'Fish', shellfish: 'Shellfish', sesame: 'Sesame',
  hob: 'Hob', oven: 'Oven', microwave: 'Microwave', airfryer: 'Air fryer', blender: 'Blender',
};

export type Key = keyof typeof en;

const nl: Record<Key, string> = {
  recipes: 'Recepten', saved: 'Bewaard', settings: 'Instellingen',
  ingredients: 'Ingrediënten', sliders: 'Voeding', meals: 'Maaltijden',
  carbs: 'Koolhydraten', fat: 'Vet', protein: 'Eiwit',
  addIngredient: 'Ingrediënt', photo: 'Foto',
  noIngredients: 'Voeg toe wat je in huis hebt, of tik meteen op Maak maaltijden voor populaire ideeën.',
  wanted: 'Wel', unwanted: 'Niet', specific: 'Specifiek', generic: 'Algemeen',
  any: 'soort', no: 'geen',
  name: 'Naam', amount: 'Hoeveelheid', amountNote: 'Het totaal dat in het recept gaat.', grams: 'gram', packageWeight: 'Gewicht verpakking',
  add: 'Voeg toe', save: 'Opslaan', cancel: 'Annuleren', remove: 'Verwijderen', close: 'Sluiten',
  editIngredient: 'Aanpassen',
  genericHint: 'Elke maaltijd bevat een soort hiervan.', specificHint: 'Elke maaltijd bevat precies dit.',
  genericNo: 'Geen enkele maaltijd bevat iets uit deze groep.', specificNo: 'Geen enkele maaltijd bevat dit.',
  reading: 'Je foto wordt gelezen…', photoFailed: 'Die foto kan niet worden geopend. Probeer een andere.',
  weightFromLabel: 'Gewicht gelezen van de verpakking.', weightFromScale: 'Gewicht gelezen van de weegschaal.',
  weightFromCount: '{n} × {x} g, wat er meestal één weegt.', pieces: 'Stuks',
  weightFromEstimate: 'Geschat gewicht.', weightFromReference: 'Geschat gewicht, met als maat: {x}.',
  weightTip: 'Nauwkeuriger: leg het op een keukenweegschaal, of leg er een bankpas naast.',
  per100: 'Per 100 g', nutritionFromLabel: 'Gelezen van het etiket.', nutritionTypical: 'Gebruikelijke waarden voor dit product.',
  labelDoubtful: 'Gelezen van het etiket, maar de calorieën kloppen er niet mee. Controleer ze even.', impossible: 'Samen kan dit niet meer dan 100 g zijn.',
  weightUsual: 'Een gebruikelijke hoeveelheid. Pas aan wat je hebt.', byModel: 'Herkend op je telefoon.', byModelOrClaude: 'Herkend op je telefoon. Claude kan ook het gewicht schatten of een etiket lezen.', askClaude: 'Laat Claude kijken',
  labelPhoto: 'Voeg foto van het etiket toe', morePhoto: 'Voeg nog een foto toe',
  useAmount: 'Hoeveel wil je gebruiken?',
  per: 'Waarden zijn voor', perServing: 'Eén portie', perRecipe: 'Hele recept',
  servings: 'Porties', servingOne: 'portie', servingMany: 'porties', fewer: 'Minder', more: 'Meer',
  floorNote: 'Niet lager dan {x} g, door {names}', and: 'en',
  viewRecipe: 'Bekijk recept', change: 'Aanpassen', ready: 'Klaar', less: 'Minder', over: 'boven {x} g', under: 'onder {x} g', outside: 'buiten je waarden',
  editNote: 'De stappen veranderen mee met wat je aanpast.', mealChanged: 'Recept aangepast.',
  complexity: 'Complexiteit', complexity1: 'Simpel', complexity2: 'Gevarieerd', complexity3: 'Uitgebreid',
  spice: 'Pittigheid', spice0: 'Geen', spice1: 'Mild', spice2: 'Pittig', spice3: 'Heet',
  health: 'Gezondheid', health0: 'Alles', health1: 'Redelijk', health2: 'Gezond', health3: 'Extra',
  healthNote: 'Gezondheid telt groente, langzame koolhydraten, eiwit en weinig verzadigd vet. Maaltijden hebben minstens het niveau dat je kiest, als dat kan.',
  match: '{x}% match', nearest: 'Geen recept past precies. Deze komen het dichtst in de buurt.',
  seasonings: 'Kruiden en smaakmakers', levelsNote: 'Voor nieuwe maaltijden kun je dit aanpassen bij Voeding.',
  widthTip: 'Houd een knop vast en trek om het bereik breder te maken, of tik op de hoeveelheid.',
  width: 'Breedte van het bereik', anyAmount: 'Alles', orMore: '{x} g of meer', lowest: 'laagste', highest: 'hoogste',
  widen: 'Sta {x} toe en probeer opnieuw',
  create: 'Maak maaltijden', kcal: 'kcal',
  noMeals: 'Hier komen je maaltijden, gekozen uit {x} recepten in de app.',
  stale: 'Je hebt iets veranderd. Maak opnieuw maaltijden om deze bij te werken.',
  
  conflictFail: '{x} botst met iets wat je vermijdt. Verwijder het, of pas aan wat je vermijdt.',
  filterFail: 'Er past geen maaltijd bij je instellingen. Controleer dieet, apparatuur en kooktijd.',
  lookingUp: 'Opzoeken…',
  notFood: 'Dat ingrediënt is niet bekend. Probeer een andere naam.',
  writing: 'Passende maaltijden zoeken…', 
  
  offline: 'De server is niet bereikbaar. Controleer je verbinding en probeer het opnieuw.',
  unauthorized: 'Die toegangscode klopt niet. Controleer hem bij Instellingen.',
  notConfigured: 'De server is nog niet ingesteld. Er is een Claude API-sleutel en een toegangscode nodig.',
  busyError: 'Claude is druk, of het tegoed is op. Probeer het zo nog eens.',
  refused: 'Claude wilde dit niet beantwoorden. Probeer andere ingrediënten.',
  failed: 'Er ging iets mis. Probeer het opnieuw.',
  notAllowed: 'Claude heeft hier nog geen toestemming. Herlaad de pagina, probeer opnieuw en sta Claude toe als daarom wordt gevraagd.',
  usageLimit: 'Je hebt de gebruikslimiet van je Claude-abonnement bereikt. Probeer het later opnieuw.',
  signedOut: 'Je bent uitgelogd bij Claude. Log in en probeer het opnieuw.',
  noPhotos: 'Deze foto kan hier niet worden gelezen. Voeg het ingrediënt op naam toe.',
  account: 'Recepten staan in de app zelf. Fotoherkenning en het opzoeken van ongewone ingrediënten gebruiken je eigen Claude-account en tellen mee voor de limieten daarvan.',
  accountData: 'Bewaarde maaltijden en instellingen staan bij deze pagina in je Claude-account. Ingrediënten en schuifstanden blijven op dit apparaat.',
  notKept: 'Dit kon niet in je account worden bewaard. Het staat voorlopig alleen op dit apparaat.',
  connection: 'Claude', connected: 'Verbonden. Claude leest je foto’s en zoekt ongewone ingrediënten op.',
  notConnected: 'Recepten werken zonder Claude. Vul je toegangscode in om foto’s te lezen en ongewone ingrediënten op te zoeken.',
  accessCode: 'Toegangscode', connect: 'Verbinden', connecting: 'Controleren…', disconnect: 'Verbinding verbreken',
  perServingShort: 'per portie', perRecipeShort: 'hele recept',
  min: 'min', yours: 'van jou',
  saveMeal: 'Maaltijd bewaren', unsaveMeal: 'Uit bewaard halen', mealRemoved: 'Maaltijd verwijderd.', undo: 'Ongedaan maken',
  steps: 'Recept', stepOf: 'Stap {a} van {b}', done: 'Volgende stap', finish: 'Afronden', back: 'Stap terug',
  finished: 'Eet smakelijk!', restart: 'Opnieuw beginnen', startTimer: 'Start timer van {x} min', stopTimer: 'Stop timer', timeUp: 'De tijd is om',
  estimate: 'Voedingswaarden zijn schattingen.',
  noSaved: 'Nog geen bewaarde maaltijden. Tik op de bladwijzer bij een maaltijd om die hier te bewaren.',
  general: 'Algemeen', language: 'Taal', appearance: 'Weergave', system: 'Telefoon', light: 'Licht', dark: 'Donker',
  newMeals: 'Nieuwe maaltijden', mealCount: 'Aantal maaltijden', defaultServings: 'Gebruikelijke porties', maxTime: 'Langste kooktijd', noLimit: 'Geen limiet',
  defaultBasis: 'Gebruikelijke waarden',
  food: 'Wat je eet', diet: 'Dieet', everything: 'Alles', pescatarian: 'Pescotarisch', vegetarian: 'Vegetarisch', vegan: 'Veganistisch',
  allergies: 'Allergieën', allergyNote: 'Controleer altijd het etiket. Een recept kan een verborgen allergeen missen.',
  neverUse: 'Nooit gebruiken', neverUseHint: 'Ingrediënt',
  kitchen: 'Keuken', equipment: 'Apparatuur', keepAwake: 'Scherm aan houden tijdens het koken',
  data: 'Je gegevens', dataNote: 'Alles staat voorlopig alleen op dit apparaat.', deleteAll: 'Mijn gegevens verwijderen', deleteSure: 'Tik nog eens om alles te verwijderen',
  gluten: 'Gluten', milk: 'Melk', egg: 'Ei', nuts: 'Noten', peanut: 'Pinda', soy: 'Soja', fish: 'Vis', shellfish: 'Schaaldieren', sesame: 'Sesam',
  hob: 'Kookplaat', oven: 'Oven', microwave: 'Magnetron', airfryer: 'Airfryer', blender: 'Blender',
};

const TEXT: Record<Lang, Record<Key, string>> = { en, nl };

export type Translate = (key: Key, values?: Record<string, string | number>) => string;

export const translator = (lang: Lang): Translate => (key, values = {}) =>
  TEXT[lang][key].replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''));

/** A range as people read it, such as "45–60 g". */
export function rangeText(range: Range, t: Translate): string {
  if (isAny(range)) return t('anyAmount');
  return range.to === null ? t('orMore', { x: low(range) }) : `${low(range)}–${high(range)} g`;
}

export const inLang = (text: Text, lang: Lang): string => (typeof text === 'string' ? text : text[lang]);

/** The text that explains why Claude, or our server, gave no answer. */
export function failureKey(error: unknown): Key {
  const code = error instanceof PlannerError ? error.code : 'failed';
  switch (code) {
    case 'not_food': return 'notFood';
    case 'not_configured': return 'notConfigured';
    case 'busy': return 'busyError';
    case 'not_allowed': return 'notAllowed';
    case 'usage_limit': return 'usageLimit';
    case 'signed_out': return 'signedOut';
    case 'no_photos': return 'noPhotos';
    case 'bad_request': return 'failed';
    default: return code;
  }
}
