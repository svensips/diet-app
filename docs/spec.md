# Diet app: spec and architecture

## Summary and choices

Version 1 turns the ingredients you have and the carbs, fat and protein you want into a few meals you can cook step by step. Claude reads ingredient photos and writes the recipes. The app itself adds up the nutrition and checks every meal against your ranges.

These choices were confirmed on 21 December 2026.

| Topic | Choice |
| --- | --- |
| Device | A web app first, designed for iPhone and added to the home screen. A real iPhone app follows in a later version |
| Users | One person for now. Saved data and settings belong to a user from the start, so more people can be added later |
| Sliders | A switch sets whether the ranges are per serving or for the whole recipe |
| Ingredient amounts | The amount you add is the total that goes into the recipe |
| Use of your ingredients | Every meal uses every wanted ingredient, in the amount you set |
| Other ingredients | Claude may add ingredients you did not list. With no ingredients added, it picks popular meals that fit the ranges |
| Language | Dutch and English, chosen in Settings |

## Screens and behaviour

A bottom menu has three tabs, with Settings next to **Recipes** and **Saved**. The Recipes tab holds three sections, from top to bottom: Ingredients, Sliders and Meals. Tapping a section’s title minimizes or maximizes it.

| Section | Minimized | Maximized |
| --- | --- | --- |
| Ingredients | The first line of ingredients | All ingredients, wrapping onto new lines like text |
| Sliders | The three chosen ranges and the calories | Three adjustable sliders and the calories |
| Meals | The top result | All results |

The **Create meals** button sits between Sliders and Meals. It stays in view above the menu while the sliders are on screen, and becomes a Stop button while Claude is writing.

The app looks like a native iPhone app: system font and colours, large titles, grouped cards, a floating tab bar and sheets that slide up.

### Adding an ingredient by hand

1. Type a name and choose wanted or unwanted.
2. For a wanted ingredient, enter the amount in grams.
3. Claude looks up its nutrition and marks it as specific or generic. One tap changes that mark if it is wrong.

### Adding an ingredient by photo

1. Take a photo or pick one from the phone.
2. A pop-up shows the photo, the recognised name and an amount slider.
3. The slider runs from 0 on the left to the package weight on the right. Claude reads that weight from the label, or guesses it and marks it as a guess. The slider starts at that full weight, and follows it when you correct the weight before moving the slider.
4. A line under the slider says where the weight comes from (see below). Loose pieces have a counter, so a wrong count is one tap to fix.
5. The nutrition per 100 g is shown as read from the label or as usual values, and can be changed.
6. You can change the weight on the right, the name, and the amount to use.
7. A second and third photo can be added, for example of the label. Claude then reads all of them together. When there is a package but no readable label, the app asks for one.
8. The ingredient is added only when you confirm. A 1 kg ham can go in as 150 g.

The app's own model looks at the first photo, on the phone. When it is sure it sees a loose fruit, vegetable or egg, the pop-up opens without using Claude: with usual nutrition, and the usual weight of one piece or of a normal amount. **Let Claude look** has Claude read the same photo again, for example to estimate the weight. Claude reads the photo straight away when the model is not sure, when the food normally comes in a package, when there is a second photo, or when the model has not finished downloading after 6 seconds.

Claude takes the weight from the first of these that works:

| Source | How |
| --- | --- |
| Kitchen scale | Reads the display |
| Package | Reads the net or drained weight |
| Pieces | Counts them. The app multiplies by the usual weight of one |
| Estimate | Judges the size, next to a bank card, fork, plate or hand when there is one |

If the calories on a label do not belong to the carbs, fat and protein that were read, the app asks you to check them.

### Telling ingredients apart

Colour shows the type, and a short word repeats it for anyone who cannot rely on colour.

| Type | Colour | Example label | Effect on meals |
| --- | --- | --- | --- |
| Wanted, specific | Green | cottage cheese 200 g | Every meal uses this product |
| Wanted, generic | Blue | any fish 150 g | Every meal uses some kind of fish |
| Unwanted, specific | Red | no coriander | No meal uses it |
| Unwanted, generic | Orange | no nuts | No meal uses anything in that group |

Unwanted ingredients have no amount and do not move the sliders. They are a preference, not an allergy safeguard, because Claude can miss a hidden ingredient.

### Meals and cooking

- Create meals returns the number of meals chosen in Settings, three by default. They appear one by one, as soon as each is ready. Until then the app counts the seconds and shows the name of each meal that is being written. The top result is the one Claude recommends most.
- Each meal is a box with its name, calories, carbs, fat and protein, its scores for complexity and spiciness, its ingredients with amounts, and a small save button.
- Tapping a box opens the recipe on a page of its own, with the nutrition, the ingredients, the herbs and seasoning with a kitchen measure, and the steps. The steps are written the first time a meal is opened or saved, and appear one by one. The back button returns to the same place in the list.
- The recipe shows one active step at a time. Completing a step moves you to the next, and a step with a waiting time has a timer.
- Your place in a recipe is kept if you leave and come back.
- If you change ingredients or sliders afterwards, the old meals stay but are marked as out of date.

### Changing a recipe

Change on the recipe page makes the ingredients editable. You can set another weight, take an ingredient or seasoning out, or add an ingredient, which Claude looks up.

- Calories and nutrients follow every change, and stay in view. They turn red when the recipe leaves the ranges it was made for.
- After Done, new weights are put in the existing steps right away. When something was added or taken out, Claude writes the steps again.
- Cancel drops the changes. After Done there is a short time to undo.
- A changed recipe can be saved. If it was saved already, the saved copy changes too.

### Complexity and spiciness

| Level | Complexity (chef's hats) | Spiciness (chili peppers) |
| --- | --- | --- |
| 0 | | None |
| 1 | Simple: up to 10 ingredients and seasonings | Mild |
| 2 | Varied: 11 to 16 | Medium |
| 3 | Elaborate: 17 or more, with parts made separately | Hot |

- Settings holds the starting values: Varied and Mild. The Sliders section has the same two controls. A change there stays until it is changed again, or until a new starting value is chosen in Settings.
- A level is a target. The score on a meal shows what the meal really is: the app counts complexity, and Claude rates how hot it is.
- A meal one step from the asked level is shown right away with its real score. A meal further off is shown only when there are not enough others. With None, a spicy meal is never shown.
- Every level gets seasoning, and a sauce or dressing where it fits, homemade or from a jar.

### Saved

The Saved tab lists every saved meal with its full recipe, so it opens and cooks the same way without asking Claude again. Tapping the save button again removes the meal, with an undo.

### Settings

| Setting | What it does |
| --- | --- |
| Language | Dutch or English, for the app and new recipes |
| Appearance | Light, dark, or the same as the phone |
| Default servings and range type | The starting point for new meals |
| Number of meals | How many options Create meals returns, from 1 to 5 |
| Complexity and spiciness | The starting levels for new meals |
| Diet | Everything, pescatarian, vegetarian or vegan |
| Allergies | Always avoided, without adding them each time |
| Never use | Your own list of ingredients that no recipe may contain |
| Maximum cooking time | Leaves out longer recipes |
| Kitchen equipment | Recipes use only what you have |
| Recipe writer | Normal uses Claude Sonnet, Fastest uses Claude Haiku. Shows how long the last meals took and which model wrote them |
| Keep screen on while cooking | Stops the phone from locking during a recipe |
| Delete my data | Clears ingredients, saved meals and settings |

Claude can still miss a hidden allergen, so the app says to check labels.

## Nutrition rules

Calories do follow from the three nutrients: carbs and protein give 4 kcal per gram, and fat gives 9. Because each slider is a range, calories are a range too.

| Nutrient | Example range | Calories |
| --- | --- | --- |
| Carbs | 40–45 g | 160–180 kcal |
| Protein | 30–35 g | 120–140 kcal |
| Fat | 15–20 g | 135–180 kcal |
| Total |  | 415–500 kcal |

### Sliders

- Each slider moves in steps of 5 g: 0–5, 5–10, 10–15 and so on. A range starts 5 g wide.
- The scale ends at 150 g for carbs and 100 g for fat and protein. It grows if your ingredients need more.
- Your wanted ingredients set a minimum for each slider. If they contain 23 g of protein, the protein slider cannot start below 20 g.
- The part below that minimum is striped and has a lock. A line under the slider names the lowest amount and the one or two ingredients that cause it, and stands out when you try to go lower.
- Adding an ingredient raises a slider only if it is below the new minimum.
- Removing an ingredient puts the slider back at your own last choice, or at the new minimum if that is higher.

### Wider ranges

Each nutrient can have its own width.

- Hold a knob still, then pull left or right. It splits into two handles, one for each end. The part between them moves the whole range.
- Double tap a wide range to make it 5 g again.
- Without the gesture: tap the amount next to the nutrient, or hold the knob and let go, and pick 5, 10, 20 or 30 g, or Any.
- Pulling the upper handle to the very end means there is no maximum. Any means every amount is fine. Calories then show as a minimum, such as 335+.
- Every amount inside a wide range is equally good.
- If no meal fits, a button widens the ranges just enough for the meal that came closest, and tries again.

### Per serving or whole recipe

The Sliders section has the switch and a servings counter. Take 400 g of chicken with 92 g of protein, for a recipe with two servings:

| Switch | Lowest protein range |
| --- | --- |
| Per serving | 45–50 g |
| Whole recipe | 90–95 g |

Flipping the switch converts your ranges, so the meal you are asking for stays about the same. A range of 5 g stays 5 g wide, and wider ones are converted at both ends. For a whole recipe the slider scales grow with the number of servings.

### Generic ingredients

“Fish” has no single nutrition value: salmon has far more fat than cod. The slider minimum therefore uses the low end for that group, so the app never blocks a range that a lean fish could reach. Each recipe names the actual fish and uses that fish’s values.

### Checking the meals

Claude gives a rough weight and the nutrition of each ingredient. The app tunes the weights of what Claude added, between 0.4 and 2.5 times, and adds everything up. Sauces and other small amounts change less, between 0.7 and 1.4 times, to protect the taste. If nothing fits, it tries once more with wider limits: 0.25 to 3 times, and 0.4 to 2 for the small amounts. Oil, butter, sauces, sugar, cheese and nuts all count. Herbs, spices, garlic, vinegar and lemon juice are listed without nutrition, because it is too small to matter. A meal is shown only if carbs, fat and protein all land inside your ranges. Meals that miss go back to Claude once for correction, and are dropped if they still miss. If none fit, the app says which nutrient was the problem.

The ingredient values themselves are Claude’s estimates unless they come from a photographed nutrition label. The app marks them as estimates.

## Architecture

One TypeScript project holds both the screens and a small server. The server exists mainly to keep the Claude key secret, because a key inside a web page can be copied by anyone who opens it.

| Part | Choice | Why |
| --- | --- | --- |
| App and server | React and TypeScript, built with Vite, plus small server functions | One codebase and one deployment |
| Hosting | Vercel | Its [free plan](https://vercel.com/docs/plans/hobby) allows [5 minutes per request](https://vercel.com/docs/functions/limitations?from=graph), and writing several recipes can be slow |
| Database | Neon Postgres | Its [free plan](https://neon.com/guides/neon-vs-supabase-free-plan) wakes by itself after a quiet period. [Supabase’s free plan](https://supabase.com/docs/guides/platform/free-project-pausing.md) pauses after a week of low activity and needs a manual restart |
| Login | An access code at first, then Neon’s built-in login | Stops strangers from using your Claude credit, and can open up to more users later |
| AI | Claude Opus 5.6 through the Claude API | Reads photos and returns recipes in a fixed structure |
| Photo model | A small image model of our own, run on the phone with ONNX Runtime | Names loose fruit and vegetables without using Claude |

Saved meals live in the database, so they survive a lost phone and appear on other devices. The current ingredients, slider positions and cooking progress stay on the phone.

### Two ways to reach Claude

Version 1 runs as a page inside Claude. Recipes and photo reading use the viewer's own Claude plan, so there is no API key, and saved meals and settings are kept privately with the page. The server, hosting and login described here are the second way, for a real iPhone app or people without Claude.

### Growing into an iPhone app

The later iPhone app can reuse this app instead of starting over. Capacitor packages a web app like this one as an App Store app and gives it the iPhone camera. The screens and nutrition rules stay the same, and the app keeps talking to the same server. An Apple developer account and a Mac or a cloud build service are needed at that point.

### What Claude does

| Request | The app sends | Claude returns |
| --- | --- | --- |
| Look up ingredient | A typed name | Specific or generic, and nutrition per 100 g |
| Read photo | One to three photos, made smaller on the phone first | Name, weight and where it comes from, specific or generic, and nutrition per 100 g and where it comes from |
| Create meals | Wanted and unwanted ingredients, and the three ranges | Meals with ingredients, weights and nutrition |
| Write steps | One meal with its final weights | The cooking steps |

Each reply must match a fixed structure, which is checked before the app uses it. A failed or refused reply shows a clear message with a retry button.

### What happens when you tap Create meals

1. The app sends your ingredients and ranges to the server.
2. The server checks your login and asks Claude for the meals.
3. The server adds up each meal’s nutrition and compares it with your ranges.
4. Meals that miss go back to Claude once.
5. The app shows each meal that fits. Its steps are written when it is opened.

### Cost and privacy

- The Claude API is billed per use through a Claude Console account, separately from a Claude subscription.
- A rough estimate is under $0.25 for each Create meals and about $0.02 for each photo. This assumed about 8,000 output tokens per set of meals at $20 per million tokens. Meals now arrive without their steps, which takes far fewer. The real cost will be measured during the build, and correction rounds add to it.
- A monthly spending limit in the Console caps the bill.
- The app does not store photos on its server. Anthropic keeps requests to this model for 30 days.
- The repository is public, so keys and your email address go in the hosting settings and never in the code.

## Build order

The screens come first with example data, so you can try the feel of the app before any account or key is needed.

1. **Screens with example data:** the three sections, sliders, ingredient labels, meal boxes, cooking steps, and the Saved and Settings tabs.
2. **Nutrition rules:** ranges, calories, slider minimums and meal checks, with automated tests.
3. **Claude connection:** ingredient lookup, photo reading and meal creation.
4. **Login, saved meals and going live.**

Steps 3 and 4 need a Claude API key from you, plus free Vercel and Neon accounts.

### Documentation

The repository will hold a README for running the app, this spec, a short log of technical decisions, and a CLAUDE.md with the rules for future work.

### Not in version 1

- Daily totals, food diary or weight tracking
- Barcode scanning or an official food database
- Shopping lists
- Pictures of the finished meals
- Sharing recipes with other people
