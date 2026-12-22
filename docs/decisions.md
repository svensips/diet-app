# Technical decisions

Newest first. Add an entry when a choice would be hard to guess from the code.

## 2026-12-22: Our own photo model goes first, for loose food only

The owner wanted a model of our own next to Claude. It answers without using Claude, so it is quick and costs no usage. This replaces part of the decision below.

- It only answers for loose fruit, vegetables and eggs. Cheese, bread, meat and the like usually have a label with the exact weight and nutrition, and the model cannot read. It does know those foods, so it can recognise that Claude should look.
- It gives a name, not a weight. In a trial, a model trained on weighed plates was 22% off in weight, but only for plates under one fixed camera. The app uses the usual weight of one piece instead.
- The nutrition comes from a table. Reading it from the photo directly was 27% off for calories and 42% for fat.
- It answers from a chance of 0.6. In the test it was then right 97% of the time, and left 31% of loose food to Claude.
- The first photo downloads about 46 MB. Nothing is downloaded before that, and Claude answers when it takes longer than 6 seconds.

## 2026-12-22: Recipes are in the app, not written by Claude

The app must work without a Claude connection. Recipe websites own their texts and photos, and most forbid copying in bulk, so the dishes are written for this app. That also gives something a copied recipe lacks: limits per ingredient, in two languages, with steps that follow the amounts.

A base dish with places to fill in gives dozens of versions. That is honest variety only up to a point, so a list never shows the same dish twice and the documentation names both numbers. `src/recipes/dishes.ts` explains the notation. A test writes the steps for every version and checks that each ingredient is named once with its amount.

This replaced the example recipes and all prompts for writing meals and steps. They are in the Git history before this date.

## 2026-12-22: The nearest recipe is always shown, with a score

An error that nothing fits helps nobody. The score is worked out again whenever it is shown, so it follows a changed recipe. Meals within 3 points of each other count as equally good, and then variety decides.

## 2026-12-22: Healthiness is counted, not judged

The owner described healthy as lean meat, slow carbs, plenty of vegetables and much protein. Four shares and a deduction for processed meat give the same answer every time and follow the amounts. Saturated fat stands in for "fatty meat", because counting all fat would mark salmon, nuts and olive oil as unhealthy. The level is a minimum, because nobody minds a meal that is healthier than asked.

## 2026-12-22: Nutrition from SR28

The USDA database is free of rights. The Dutch NEVO table may not be changed, and its terms do not say whether it may be in a public repository.

## 2026-12-22: Photos are read by Claude, not by a model of our own

A model of our own would need thousands of photos of weighed food, and a server to run it. A photo also holds no scale: how far away the camera was is unknown, so any model has to guess size. Better evidence helps more than another model. So Claude uses a scale display, a package weight, a count or an object of known size before it guesses, and the app says which one it was.

Photos get Claude Sonnet with medium effort, because judging size takes more thought than looking up a name. The app does what it can check itself: it multiplies pieces, and compares the calories on a label with the other values to catch misread digits.

## 2026-12-21: New weights change the steps without Claude

The app wrote every amount in the steps itself, as "36 g rice", so it can find and replace them. That is instant and costs no usage. Only a different set of ingredients needs new steps. If an amount cannot be found, Claude writes the steps again as well.

Each new meal remembers the ranges it was made for, because the sliders may have moved since.

## 2026-12-21: Less waiting for elaborate and hot meals

At the highest levels, meals took very long. Meals that were not exactly the asked level were held back until the end, and elaborate meals often missed the ranges, which meant a second full round. In a test with six typical elaborate meals and 60 combinations of ranges, only 32% could be made to fit. Now:

- A meal one step off is shown at once.
- The amounts may move further when nothing fits, which raised that 32% to 61%. Many of the remaining combinations are impossible, such as a rice dish with 10 g of carbs.
- For three or more meals there are two requests side by side, each with its own cuisines. More would wait their turn, because the platform runs only a couple at once.
- Normal names Claude Sonnet and Fastest names Claude Haiku, as the user chose. If a plan lacks the model, the platform picks another one, and Settings says so.

## 2026-12-21: Seasonings are listed apart from ingredients

The first recipes were bland. Claude was told to add only what the nutrition needed, and nothing asked for flavour. Herbs and spices now have their own list with kitchen measures, because "0.8 g cumin" helps nobody and counting them would only cost time. Everything with real nutrition or an allergen stays an ingredient in grams.

## 2026-12-21: The app counts complexity, Claude rates spiciness

A score that repeats the request says nothing. Complexity is the number of ingredients and seasonings, which the app can count. How hot a dish is depends on the kind and amount of chilli, so Claude judges that. Meals far from the asked level are kept in reserve instead of sent back, because a correction round would double the wait.

## 2026-12-21: Ranges have two ends

A range is stored as `from` and `to` in steps of 5 g, and `to` is null when there is no maximum. Null survives JSON, and `Infinity` does not. The app still reads the single number that older versions stored.

The browser's own range input has one knob, so `RangeSlider` handles touch itself. It only moves relative to where the finger started, which keeps a scroll that begins on a slider from changing it. The hold gesture is invisible, so tapping the amount does the same.

## 2026-12-21: Meals first, steps when opened

Creating meals was slow because Claude calculated the amounts, wrote every recipe in full, and showed nothing until all were done. Now:

- Claude guesses the amounts and the app makes them fit, so Claude does not calculate. It also gets low effort, which means less thinking before the first word.
- Meals come without steps, in a compact form of one JSON object per meal, and each is shown when it is complete. Claude writes one spare and is stopped when there are enough.
- Steps are written when a meal is opened, or saved, so saved meals can always be cooked without Claude.

More background knowledge in the prompt would not help: the wait is for what Claude writes, not for what it reads. The "Fastest" setting names a smaller model. It is a choice because recipe quality can drop.

The API server uses the same prompts but still answers in one piece.

## 2026-12-21: The app looks like a native iPhone app

The styles copy iOS on purpose: system font and colours, grouped cards, segmented controls, sheets and a floating tab bar. There is no web font. New screens should reuse these parts instead of adding a style of their own.

## 2026-12-21: The app runs as a Claude artifact first

An API key costs extra on top of a Claude subscription. A page opened inside Claude can ask Claude on the viewer's own plan and keep private data, so version 1 needs no key, hosting or login. The limits: it opens inside Claude, it uses the plan's normal usage, and the platform picks the model. The API server stays for an App Store app and for people without Claude.

The instructions and meal checks in `src/planning` are the same for both, through one `Ask` function.

## 2026-12-21: An access code protects the server until there is a login

Anyone who finds the app's address could otherwise spend the owner's Claude credit. The server compares a code from the request with one in its settings and refuses everything when either the key or the code is missing. Accounts will replace it.

## 2026-12-21: The app fine-tunes Claude's amounts

A 5 g range is easy to miss by a little. The app changes the amounts of ingredients that Claude added, between 0.4 and 2.5 times, until the meal fits. The user's own ingredients never change. Steps refer to ingredients as `{1}` and the app fills in the final amount, so text and list always agree. Meals that still miss go back to Claude once.

## 2026-12-21: Typed names are looked up once, on Add

Looking up while typing would send a paid request for every letter.

## 2026-12-21: Server imports end in `.js`

The host runs the server files as plain Node modules, which need full file names. Files in `src/domain` and `src/services/planner.ts` follow the same rule because the server uses them.

## 2026-12-21: Example planner behind the `Planner` interface

The screens talk to a `Planner`. The first one uses built-in foods and recipes and solves for amounts that hit the ranges, so the whole app can be tried without an account, a key or a network. The Claude planner implements the same interface through the server.

The app checks every meal's nutrition itself, whichever planner made it.

## 2026-12-21: React with Vite, not Next.js

The first version is a web app on the iPhone home screen and a later version should be an App Store app. A Vite build is plain files, which Capacitor can package for iOS without rewriting the screens. Server functions stay separate and serve both.

## 2026-12-21: Ingredient amounts are for the whole recipe

The slider switch changes only how the ranges are read, per serving or for the whole recipe. If it also changed the meaning of the amounts, flipping it would silently alter how much food goes in.

## 2026-12-21: A slider keeps the user's own choice

Ingredients raise a slider by showing the higher of the user's choice and the floor. The choice itself is stored unchanged, so removing an ingredient brings it back.

## 2026-12-21: Generic ingredients use the lowest values in their group

"Fish" covers both cod and salmon. Using the low end for the slider floor means no range is blocked that some fish could reach.

## 2026-12-21: Data is stored on the device for now

Storage keys include a user id, so data can move to accounts and a database without changing its shape.
