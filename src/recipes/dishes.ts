/**
 * The base dishes, written for this app. One block per dish:
 *
 *   # id | English title | Dutch title | minutes | equipment | kitchen | least-most spiciness
 *   P set or food:grams ...     a slot: every choice makes another version of the dish
 *   = food:grams food:grams?    what always goes in, per serving. A question mark: left out of simple meals
 *   s spice:amount ...          seasonings that cook along
 *   f herb:amount ...           seasonings for the end
 *   - !macro names              a standard step, see steps.ts
 *   - English || Dutch @12      a written step with an optional timer. @oven:P or @pan:P takes the time of that food
 *
 * {P} and {onion} become "130 g chicken breast" the first time and "chicken" after that. {a+b} is a list, {s} the seasonings
 * that cook along. A sentence is left out when nothing in one of its lists is used.
 */
export const SETS: Record<string, string> = {
  stir: 'chicken:130 turkey:130 beefstrips:125 porkfillet:125 prawns:140 tofu:140 tempeh:110 seitan:110',
  curry: 'chicken:130 thigh:130 prawns:140 tofu:140 chickpeas:130 cod:150 lentils:140',
  mince: 'beefmince:125 turkeymince:130 porkmince:110 plantmince:115',
  fish: 'salmon:130 cod:160 trout:140 pollock:160 tilapia:150',
  tray: 'chicken:140 thigh:140 smokedsausage:90 halloumi:80 tofu:140 chickpeas:140 porkfillet:130',
  bowl: 'chicken:120 turkey:120 beefstrips:120 salmon:120 prawns:130 tofu:130 tempeh:110 egg:110 edamame:120 tuna:110',
  cold: 'smokedchicken:110 tuna:110 smokedsalmon:90 mackerel:80 ham:100 egg:110 chickpeas:130 halloumi:70',
  stew: 'stewbeef:140 porkshoulder:140 lamb:140',
  asia: 'broccoli:130 paksoi:150 sugarsnaps:100 pepper:120 greenbeans:120 chinesecabbage:140 shiitake:100',
  med: 'courgette:150 aubergine:150 pepper:140 cauliflower:150 fennel:130 broccoli:140',
  green: 'spinach:120 broccoli:140 greenbeans:130 peas:100 kale:80 asparagus:130 leek:120',
  root: 'carrot:140 pumpkin:170 cauliflower:160 sprouts:150 beetroot:140 fennel:140',
  rices: 'basmati:65 brownrice:65 quinoa:65',
  grains: 'couscous:60 bulgur:60 quinoa:60',
  pastas: 'pasta:75 wholepasta:75',
  spuds: 'potatoes:260 sweetpotato:230',
  berries: 'blueberries:100 strawberries:120 raspberries:100 banana:110 mango:110 apple:120 pear:120',
  creamy: 'yoghurt:220 greekyoghurt:200 quark:220 skyr:220 soyyoghurt:220',
  crunch: 'almonds:15 walnuts:15 pumpkinseeds:15 cashews:15',
};

export const DISHES = `
# thairedcurry | Thai red curry with {P} and {V} | Thaise rode curry met {P} en {V} | 30 | hob | asia | 1-3
P curry
V asia
C rice:65
= onion:50 sunoil:6 redcurry:18 coconutmilk:90 fishsauce:8? sugar:4?
s garlic:1 ginger:1
f lime:.25 thaibasil:.5
- !boil C
- !cut V onion
- !aroma onion
- Stir in {redcurry} and fry until fragrant. || Roer {redcurry} erdoor en bak tot het lekker ruikt. @1
- Pour in {coconutmilk} and 100 ml water per person, and bring to a gentle boil. Stir in {fishsauce+sugar}. || Schenk {coconutmilk} en 100 ml water per persoon erbij en breng zachtjes aan de kook. Roer {fishsauce+sugar} erdoor.
- !poach P
- !into V
- !serve C

# thaigreencurry | Thai green curry with {P} and {V} | Thaise groene curry met {P} en {V} | 30 | hob | asia | 1-3
P curry
V greenbeans:120 courgette:140 broccoli:130 aubergine:140 peas:90
C rice:65 ricenoodles:60
= springonion:30? sunoil:6 greencurry:18 coconutmilk:90 fishsauce:8? sugar:4?
s garlic:1 lemongrass:.5
f lime:.25 coriander:.5
- !boil C
- !cut V springonion
- !aroma springonion
- Stir in {greencurry} and fry until fragrant. || Roer {greencurry} erdoor en bak tot het lekker ruikt. @1
- Pour in {coconutmilk} and 100 ml water per person, and bring to a gentle boil. Stir in {fishsauce+sugar}. || Schenk {coconutmilk} en 100 ml water per persoon erbij en breng zachtjes aan de kook. Roer {fishsauce+sugar} erdoor.
- !into V
- !poach P
- !serve C

# tikkamasala | {P} tikka masala with {V} | Tikka masala met {P} en {V} | 40 | hob | india | 1-3
P chicken:130 thigh:130 paneer:80 chickpeas:130 tofu:140 prawns:140 lamb:130
V cauliflower:130 peas:80 pepper:120 spinach:100 greenbeans:110
C basmati:65 naan:80
= onion:70 sunoil:8 passata:150 tomatopaste:10? cream:35
s garlic:1 ginger:1 garam:1 cumin:.5 paprika:.5
f coriander:.5
- !boil C
- !cut V onion
- !cook P
- Take {P} out of the pan for now. || Haal {P} even uit de pan.
- !aroma onion
- Add {tomatopaste+passata} with a splash of water and simmer. || Voeg {tomatopaste+passata} toe met een scheut water en laat pruttelen. @10
- !into V
- Stir in {cream}, put {P} back and warm through. || Roer {cream} erdoor, doe {P} terug in de pan en warm goed door. @3
- !serve C

# kormadish | Korma with {P} and {V} | Korma met {P} en {V} | 35 | hob | india | 0-2
P curry
V cauliflower:130 peas:80 carrot:110 greenbeans:110 spinach:100
C basmati:65 naan:80
= onion:70 sunoil:6 cashews:15 coconutmilk:70 greekyoghurt:40 raisins:10?
s garlic:1 ginger:1 garam:.75 turmeric:.25 corianderseed:.5
f coriander:.5
- !boil C
- !cut V onion cashews
- !aroma onion
- Pour in {coconutmilk} and 100 ml water per person. Add {cashews+raisins} and bring to a gentle boil. || Schenk {coconutmilk} en 100 ml water per persoon erbij. Voeg {cashews+raisins} toe en breng zachtjes aan de kook.
- !into V
- !poach P
- Take the pan off the heat and stir in {greekyoghurt}. || Haal de pan van het vuur en roer {greekyoghurt} erdoor.
- !serve C

# dal | Red lentil dal with {V} | Dal van rode linzen met {V} | 35 | hob | india | 0-3
V spinach:120 cauliflower:130 pumpkin:140 carrot:120 kale:70
C basmati:50 naan:70 brownrice:50
= redlentils:65 onion:60 sunoil:8 tomato:90 coconutmilk:40?
s garlic:2 ginger:1 cumin:.5 turmeric:.5 mustardseed:.5 stock:1
f lemon:.25 coriander:.5
- !boil C
- !cut redlentils V onion tomato
- !aroma onion
- Add {redlentils+tomato+coconutmilk} and 300 ml water per person. Simmer until the lentils fall apart, stirring now and then. || Voeg {redlentils+tomato+coconutmilk} en 300 ml water per persoon toe. Laat zachtjes koken tot de linzen uit elkaar vallen en roer af en toe. @18
- !into V
- !serve C

# butterchicken | Creamy tomato curry with {P} | Romige tomatencurry met {P} | 35 | hob | india | 0-2
P chicken:140 thigh:140 paneer:80 tofu:140 chickpeas:140
C basmati:65 naan:80 quinoa:60
= onion:60 butter:10 passata:150 cream:40 honey:4? spinach:60?
s garlic:1 ginger:1 garam:1 paprika:1 cumin:.5
f coriander:.5
- !boil C
- !cut onion spinach
- !cook P
- !aroma onion
- Add {passata+honey} and simmer to a thick sauce. || Voeg {passata+honey} toe en laat inkoken tot een dikke saus. @10
- Stir in {cream} and let {spinach} wilt in it. || Roer {cream} erdoor en laat {spinach} erin slinken. @2
- !serve C

# saagcurry | Spinach curry with {P} | Spinaziecurry met {P} | 30 | hob | india | 0-3
P paneer:85 chicken:130 chickpeas:140 lamb:130 tofu:140 potatoes:200 prawns:140
C basmati:60 naan:75
= spinach:200 onion:60 sunoil:8 tomato:80 greekyoghurt:40
s garlic:2 ginger:1 cumin:.5 garam:.75 turmeric:.25
f lemon:.25
- !boil C
- !cut onion tomato spinach
- !cook P
- !aroma onion
- Add {tomato} and let it soften. || Voeg {tomato} toe en laat zacht worden. @4
- Add {spinach} by the handful and let it wilt. || Voeg {spinach} met handen tegelijk toe en laat slinken. @3
- Take the pan off the heat and stir in {greekyoghurt}. || Haal de pan van het vuur en roer {greekyoghurt} erdoor.
- !serve C

# chanamasala | Chana masala with {V} | Chana masala met {V} | 30 | hob | india | 1-3
V spinach:120 cauliflower:130 aubergine:140 pepper:120
C basmati:60 naan:75 quinoa:60
= chickpeas:160 onion:70 sunoil:8 cannedtomato:150 yoghurt:40?
s garlic:2 ginger:1 cumin:.75 corianderseed:.5 turmeric:.25 garam:.5
f lemon:.25 coriander:.5
- !boil C
- !cut chickpeas V onion
- !aroma onion
- !veg V
- Add {cannedtomato+chickpeas} and simmer. || Voeg {cannedtomato+chickpeas} toe en laat pruttelen. @12
- !serve C
- Spoon {yoghurt} on top. || Schep {yoghurt} erop.

# teriyakibowl | Teriyaki {P} with {V} and {C} | Teriyaki met {P}, {V} en {C} | 25 | hob | asia | 0-2
P stir
V asia
C rice:65 eggnoodles:65
= sunoil:8 teriyaki:35 springonion:20? sesame:4?
s garlic:1 ginger:1
- !boil C
- !cut V springonion
- !cook P
- !veg V
- Add {s}, pour in {teriyaki} and let it bubble until everything shines. || Voeg {s} toe, schenk {teriyaki} erbij en laat bubbelen tot alles glanst. @2
- !serve C
- Scatter {springonion+sesame} over it. || Strooi {springonion+sesame} erover.

# blackpepperstir | {P} in black pepper sauce with {V} | {P} in zwarte-pepersaus met {V} | 25 | hob | asia | 0-3
P stir
V pepper:130 onion:110 broccoli:130 sugarsnaps:100
C rice:65
= sunoil:8 soysauce:12 oyster:15 cornstarch:4 springonion:20?
s garlic:2 ginger:1
- !boil C
- !cut V springonion
- Stir {soysauce+oyster+cornstarch} with 60 ml water per person and plenty of coarse black pepper. || Roer {soysauce+oyster+cornstarch} los met 60 ml water per persoon en flink wat grof gemalen zwarte peper.
- !cook P
- !veg V
- Add {s} and then the sauce, and stir until it thickens. || Voeg {s} toe en daarna de saus, en roer tot die dik wordt. @2
- !serve C
- Scatter {springonion} over it. || Strooi {springonion} erover.

# kungpao | Kung pao with {P} and {V} | Kung pao met {P} en {V} | 25 | hob | asia | 1-3
P chicken:130 turkey:130 prawns:140 tofu:140 porkfillet:125 tempeh:110
V pepper:130 celery:100 courgette:130 broccoli:120
C rice:65
= sunoil:8 peanuts:18 soysauce:12 honey:8 cornstarch:3 springonion:30
s garlic:2 ginger:1
f ricevinegar:.5
- !boil C
- !cut V springonion
- Stir {soysauce+honey+cornstarch} with 50 ml water per person. || Roer {soysauce+honey+cornstarch} los met 50 ml water per persoon.
- !cook P
- !veg V springonion
- Add {s+peanuts}, then the sauce, and stir until it thickens. || Voeg {s+peanuts} toe, daarna de saus, en roer tot die dik wordt. @2
- !serve C

# sweetsour | Sweet and sour {P} with pineapple and {V} | Zoetzure {P} met ananas en {V} | 30 | hob | asia | 0-2
P chicken:130 porkfillet:125 prawns:140 tofu:140 turkey:130 cod:150
V pepper:120 carrot:90 onion:90 sugarsnaps:90
C rice:65
= sunoil:8 pineapple:80 ketchup:25 soysauce:8 cornstarch:4
s garlic:1 ginger:1 ricevinegar:1
- !boil C
- !cut V pineapple
- Stir {ketchup+soysauce+cornstarch} with 60 ml water per person. || Roer {ketchup+soysauce+cornstarch} los met 60 ml water per persoon.
- !cook P
- !veg V
- Add {pineapple}, {s} and the sauce, and let it thicken. || Voeg {pineapple}, {s} en de saus toe en laat indikken. @3
- !serve C

# padthai | Pad thai with {P} | Pad thai met {P} | 30 | hob | asia | 0-3
P prawns:130 chicken:120 tofu:130 turkey:120 tempeh:100
V beansprouts:90 carrot:80 sugarsnaps:80 whitecabbage:90
C ricenoodles:65
= sunoil:8 egg:55? peanuts:12 fishsauce:10 sugar:6 springonion:25
s garlic:1
f lime:.5 coriander:.5
- !boil C
- !cut V springonion
- Stir {fishsauce+sugar} with 2 tbsp water per person. || Roer {fishsauce+sugar} los met 2 el water per persoon.
- !cook P
- Push everything aside, crack {egg} into the pan and scramble until set. || Schuif alles opzij, breek {egg} in de pan en roer tot het gestold is. @2
- !veg V springonion
- Add {C}, {s} and the sauce, and toss for a minute or two. || Voeg {C}, {s} en de saus toe en schep een paar minuten om. @2
- Scatter {peanuts} over it. || Strooi {peanuts} erover.

# peanutnoodles | Peanut noodles with {P} and {V} | Pindanoedels met {P} en {V} | 25 | hob | asia | 0-3
P stir
V pepper:110 carrot:100 broccoli:120 sugarsnaps:90 whitecabbage:120
C eggnoodles:65
= sunoil:5 peanutbutter:25 soysauce:12 honey:5 springonion:20?
s garlic:1 ginger:1
f lime:.25 coriander:.5
- !boil C
- !cut V springonion
- Stir {peanutbutter+soysauce+honey} with {s} and 60 ml hot water per person into a smooth sauce. || Roer {peanutbutter+soysauce+honey} met {s} en 60 ml heet water per persoon tot een gladde saus.
- !cook P
- !veg V
- Add {C} and the sauce, and toss until everything is coated. || Voeg {C} en de saus toe en schep om tot alles bedekt is. @2
- Scatter {springonion} over it. || Strooi {springonion} erover.

# friedrice | Fried rice with {P} and {V} | Gebakken rijst met {P} en {V} | 30 | hob | asia | 0-3
P chicken:110 prawns:120 ham:80 tofu:120 porkfillet:110 edamame:100 bacon:40
V peas:80 carrot:90 leek:90 broccoli:100 whitecabbage:100
C rice:70 brownrice:70
= sunoil:9 egg:55? soysauce:14 springonion:20?
s garlic:1 ginger:1
- !boil C
- Spread {C} on a plate to cool. Cold rice fries best. || Spreid {C} uit op een bord om af te koelen. Koude rijst bakt het best. @10
- !cut V springonion
- !cook P
- !veg V
- Push everything aside, crack {egg} into the pan and scramble until set. || Schuif alles opzij, breek {egg} in de pan en roer tot het gestold is. @2
- Add {C}, {s+soysauce}, and fry over high heat. || Voeg {C}, {s+soysauce} toe en bak op hoog vuur. @4
- Scatter {springonion} over it. || Strooi {springonion} erover.

# nasigoreng | Nasi goreng with {P} | Nasi goreng met {P} | 35 | hob | asia | 1-3
P chicken:120 ham:80 porkfillet:115 tempeh:100 tofu:130 prawns:120
C rice:70 brownrice:70
= sunoil:9 onion:50 whitecabbage:80 leek:60 sweetsoy:18 egg:55
s garlic:2 ginger:1 corianderseed:.5 cumin:.25
- !boil C
- Spread {C} on a plate to cool. Cold rice fries best. || Spreid {C} uit op een bord om af te koelen. Koude rijst bakt het best. @10
- !cut onion whitecabbage leek
- !cook P
- !aroma onion
- !veg whitecabbage leek
- Add {C} and {sweetsoy}, and fry over high heat. || Voeg {C} en {sweetsoy} toe en bak op hoog vuur. @4
- Fry {egg} in a second pan and serve on top. || Bak {egg} in een tweede pan en leg op de nasi. @3

# bamigoreng | Bami goreng with {P} and {V} | Bami goreng met {P} en {V} | 30 | hob | asia | 0-3
P chicken:120 ham:80 porkfillet:115 tempeh:100 tofu:130 prawns:120
V whitecabbage:120 leek:110 beansprouts:90 paksoi:130 carrot:100
C eggnoodles:70
= sunoil:9 onion:50 sweetsoy:18 soysauce:6? egg:55?
s garlic:2 ginger:1 corianderseed:.5
- !boil C
- !cut onion V
- !cook P
- !aroma onion
- !veg V
- Push everything aside, crack {egg} into the pan and scramble until set. || Schuif alles opzij, breek {egg} in de pan en roer tot het gestold is. @2
- Add {C} and {sweetsoy+soysauce}, and toss over high heat. || Voeg {C} en {sweetsoy+soysauce} toe en schep om op hoog vuur. @3

# satay | {P} with peanut sauce and {V} | {P} met satésaus en {V} | 30 | hob | asia | 0-3
P chicken:140 thigh:140 porkfillet:135 tofu:150 tempeh:120 beefstrips:130
V greenbeans:130 whitecabbage:130 beansprouts:100 broccoli:130 cucumber:120
C rice:65
= sunoil:7 peanutbutter:25 sweetsoy:12 coconutmilk:35 onion:30
s garlic:1 ginger:.5
f lime:.25
- !boil C
- !cut V onion
- !cook P
- Take {P} out of the pan. || Haal {P} uit de pan.
- !aroma onion
- Stir in {peanutbutter+sweetsoy+coconutmilk} and a splash of water, and warm gently into a sauce. || Roer {peanutbutter+sweetsoy+coconutmilk} en een scheut water erdoor en warm zachtjes tot een saus. @3
- !boilveg V
- !serve C
- Spoon the sauce over {P}. || Schep de saus over {P}.

# misoNoodleSoup | Miso noodle soup with {P} and {V} | Misonoedelsoep met {P} en {V} | 25 | hob | asia | 0-3
P chicken:110 salmon:110 tofu:130 egg:110 prawns:120 edamame:100 porkfillet:110
V paksoi:130 shiitake:90 spinach:90 broccoli:110 beansprouts:80
C eggnoodles:55 ricenoodles:55 glassnoodles:50
= miso:22 soysauce:8 sesameoil:5 springonion:20
s garlic:1 ginger:1 stock:1
- !boil C
- !cut V springonion
- !cook P
- Bring 350 ml water per person to the boil with {s}. || Breng 350 ml water per persoon aan de kook met {s}. @5
- !into V
- Take the pan off the heat and stir in {miso+soysauce}. Miso loses its flavour when it boils. || Haal de pan van het vuur en roer {miso+soysauce} erdoor. Miso verliest smaak als die kookt.
- Divide {C} over bowls, add {P} and ladle the soup over it. Finish with {springonion+sesameoil}. || Verdeel {C} over kommen, leg {P} erop en schep de soep erover. Maak af met {springonion+sesameoil}.

# laksa | Laksa with {P} and {V} | Laksa met {P} en {V} | 30 | hob | asia | 1-3
P prawns:130 chicken:120 tofu:130 cod:140 salmon:110
V beansprouts:80 paksoi:130 greenbeans:100 spinach:90
C ricenoodles:60 eggnoodles:60
= sunoil:5 redcurry:20 coconutmilk:90 fishsauce:8
s garlic:1 ginger:1 turmeric:.25 stock:1
f lime:.5 coriander:.5
- !boil C
- !cut V
- Fry {redcurry} with {s} in {sunoil} until fragrant. || Bak {redcurry} met {s} in {sunoil} tot het lekker ruikt. @1
- Add {coconutmilk+fishsauce} and 250 ml water per person, and bring to a gentle boil. || Voeg {coconutmilk+fishsauce} en 250 ml water per persoon toe en breng zachtjes aan de kook.
- !into V
- !poach P
- Divide {C} over bowls and ladle the soup over it. || Verdeel {C} over kommen en schep de soep erover.

# tomkha | Coconut soup with {P} and {V} | Kokossoep met {P} en {V} | 25 | hob | asia | 0-3
P chicken:120 prawns:130 tofu:130 cod:140
V mushrooms:110 shiitake:90 cherrytomato:110 paksoi:120
C rice:45 ricenoodles:45
= coconutmilk:110 fishsauce:12 sugar:4
s ginger:2 lemongrass:1 garlic:1 stock:1
f lime:.5 coriander:.5
- !boil C
- !cut V
- Bring {coconutmilk} and 250 ml water per person to a gentle boil with {s}. || Breng {coconutmilk} en 250 ml water per persoon zachtjes aan de kook met {s}. @5
- !poach P
- !into V
- Season with {fishsauce+sugar}. || Breng op smaak met {fishsauce+sugar}.
- !serve C

# bibimbap | Bibimbap with {P} and {V} | Bibimbap met {P} en {V} | 35 | hob | asia | 0-3
P beefstrips:120 beefmince:115 chicken:120 tofu:130 tempeh:105 porkfillet:115
V spinach:110 shiitake:90 courgette:120 beansprouts:90
C rice:70
= sunoil:6 carrot:60 cucumber:60? soysauce:14 honey:5 sesameoil:4 egg:55 sesame:3?
s garlic:1 ginger:.5
f ricevinegar:.5
- !boil C
- !cut V carrot cucumber
- Stir {soysauce+honey+sesameoil} with {s}. || Roer {soysauce+honey+sesameoil} met {s}.
- !cook P
- Pour the sauce over {P} and let it glaze. || Schenk de saus over {P} en laat glaceren. @1
- !veg V carrot
- Fry {egg} in a second pan. || Bak {egg} in een tweede pan. @3
- Divide {C} over bowls, arrange everything on top side by side and finish with {sesame}. || Verdeel {C} over kommen, leg alles er in vakken op en maak af met {sesame}.

# bulgogi | Bulgogi-style {P} with {V} | Bulgogi met {P} en {V} | 30 | hob | asia | 0-3
P beefstrips:130 porkfillet:130 chicken:130 seitan:110 tofu:140
V paksoi:140 mushrooms:120 greenbeans:120 carrot:110
C rice:65 glassnoodles:55
= sesameoil:8 soysauce:15 honey:8 pear:40? springonion:25 sesame:3?
s garlic:2 ginger:1
- !boil C
- !cut V pear springonion
- Mix {soysauce+honey} with {s} and mashed {pear}, and marinate {P} in it. || Meng {soysauce+honey} met {s} en geprakte {pear} en marineer {P} hierin. @10
- !cook P
- !veg V springonion
- !serve C
- Scatter {sesame} over it. || Strooi {sesame} erover.

# pokebowl | Poke bowl with {P} and {F} | Pokébowl met {P} en {F} | 25 | hob | asia | 0-2
P smokedsalmon:100 tuna:110 prawns:130 tofu:130 edamame:110 smokedchicken:110 salmon:120
F mango:70 pineapple:70 avocado:60 orange:80
C rice:70 brownrice:70
= cucumber:80 carrot:50 radish:30? soysauce:12 sesameoil:5 sesame:4? mayo:8?
s ricevinegar:1 ginger:.5
- !boil C
- Stir half of the seasoning through {C}: {s}. || Roer dit door {C}: {s}.
- !cut F cucumber carrot radish
- !cook P
- Divide {C} over bowls and arrange {P+F+cucumber+carrot+radish} on top. || Verdeel {C} over kommen en leg {P+F+cucumber+carrot+radish} erop.
- Drizzle with {soysauce+sesameoil+mayo} and scatter {sesame} over it. || Besprenkel met {soysauce+sesameoil+mayo} en strooi {sesame} erover.

# summerrollbowl | Vietnamese noodle bowl with {P} | Vietnamese noedelkom met {P} | 25 | hob | asia | 0-3
P stir
C ricenoodles:60 glassnoodles:55
= sunoil:6 cucumber:90 carrot:70 lettuce:40 fishsauce:10 honey:6 peanuts:12
s garlic:1 ginger:.5
f lime:.5 mint:.5 coriander:.5
- !boil C
- Rinse {C} under cold water. || Spoel {C} koud af.
- !cut cucumber carrot
- Stir {fishsauce+honey} with {s} and 2 tbsp water per person into a dressing. || Roer {fishsauce+honey} met {s} en 2 el water per persoon tot een dressing.
- !cook P
- Divide {C+lettuce+cucumber+carrot} over bowls, add {P}, pour the dressing over it and scatter {peanuts} on top. || Verdeel {C+lettuce+cucumber+carrot} over kommen, leg {P} erop, schenk de dressing erover en strooi {peanuts} erop.

# larb | Larb with {P} | Larb met {P} | 25 | hob | asia | 1-3
P mince
C rice:65 glassnoodles:50
= sunoil:5 redonion:40 lettuce:60 cucumber:80? fishsauce:10 sugar:4?
s garlic:1 lemongrass:.5
f lime:.5 mint:.5 coriander:.5
- !boil C
- !cut redonion cucumber
- !cook P
- Add {redonion}, {s+fishsauce+sugar}, and fry briefly. || Voeg {redonion}, {s+fishsauce+sugar} toe en bak kort mee. @2
- Spoon {P} into leaves of {lettuce} and serve with {cucumber+C}. || Schep {P} in blaadjes {lettuce} en serveer met {cucumber+C}.

# hoisinwrap | Hoisin wraps with {P} | Hoisinwraps met {P} | 25 | hob | asia | 0-2
P chicken:120 porkfillet:120 tofu:130 beefstrips:115 seitan:105 turkey:120
V cucumber:80 carrot:70 redcabbage:70 pepper:70
C wraps:90
= sunoil:6 hoisin:25 springonion:20 sesame:3?
s fivespice:.25 garlic:1
- !cut V springonion
- !cook P
- Add {s} and half of {hoisin}, and let it glaze. || Voeg {s} en de helft van {hoisin} toe en laat glaceren. @1
- !boil C
- Spread the rest of the sauce over {C}. Fill with {P+V+springonion+sesame} and roll up. || Bestrijk {C} met de rest van de saus. Beleg met {P+V+springonion+sesame} en rol op.

# misosalmon | Miso {P} from the oven with {V} | {P} met miso uit de oven en {V} | 30 | oven hob | asia | 0-2
P salmon:130 cod:160 trout:140 tofu:150 pollock:160
V paksoi:150 broccoli:140 greenbeans:130 sugarsnaps:110
C rice:65 quinoa:60
= miso:20 honey:7 sesameoil:7 sesame:3?
s ginger:1 garlic:1
- !oven 200
- !boil C
- Stir {miso+honey+sesameoil} with {s} into a glaze. || Roer {miso+honey+sesameoil} met {s} tot een glazuur.
- !cut P V
- Brush {P} with the glaze and bake on a lined tray until done. || Bestrijk {P} met het glazuur en bak op een bakplaat met bakpapier gaar in de oven. @oven:P
- !boilveg V
- !serve C
- Scatter {sesame} over it. || Strooi {sesame} erover.

# japcurry | Japanese-style curry with {P} | Japanse curry met {P} | 45 | hob | asia | 0-2
P chicken:130 thigh:130 porkfillet:125 tofu:140 beefstrips:120
C rice:65
= sunoil:8 onion:80 carrot:90 potatoes:100 flour:8 soysauce:8 apple:40?
s garlic:1 ginger:1 currypowder:2 stock:1
- !boil C
- !cut onion carrot potatoes apple
- !cook P
- !aroma onion
- Stir in {flour} and cook for a minute. || Roer {flour} erdoor en bak een minuut mee. @1
- Add 300 ml water per person, {soysauce+carrot+potatoes+apple} and simmer until tender. || Voeg 300 ml water per persoon en {soysauce+carrot+potatoes+apple} toe en laat zachtjes koken tot alles gaar is. @20
- !serve C

# bolognese | Pasta bolognese with {P} | Pasta bolognese met {P} | 45 | hob | italy | 0-2
P beefmince:125 turkeymince:130 plantmince:115 porkmince:110 lentils:140
V carrot:70 courgette:110 mushrooms:100 celery:60
C pastas
= oil:8 onion:60 cannedtomato:170 tomatopaste:12 parmesan:12?
s garlic:1 italian:1 bay:.5
f basil:.5
- !cut V onion
- !aroma onion
- !cook P
- !veg V
- Add {tomatopaste+cannedtomato} and simmer. Longer is even better. || Voeg {tomatopaste+cannedtomato} toe en laat pruttelen. Langer is nog lekkerder. @20
- !boil C
- Toss {C} with the sauce and scatter {parmesan} over it. || Schep {C} door de saus en strooi {parmesan} erover.

# arrabbiata | Pasta arrabbiata with {P} | Pasta arrabbiata met {P} | 25 | hob | italy | 1-3
P chicken:120 prawns:130 tuna:100 whitebeans:120 chorizo:35 halloumi:70
C pastas
= oil:9 onion:40 cannedtomato:180 olives:15? parmesan:10?
s garlic:2 chiliflakes:.25 oregano:.5
f parsley:.5
- !boil C
- !cut onion
- !cook P
- !aroma onion
- Add {cannedtomato+olives} and let it thicken. || Voeg {cannedtomato+olives} toe en laat inkoken. @10
- Toss {C} with the sauce and scatter {parmesan} over it. || Schep {C} door de saus en strooi {parmesan} erover.

# pestopasta | Pesto pasta with {P} and {V} | Pestopasta met {P} en {V} | 20 | hob | italy | 0-1
P chicken:120 smokedchicken:100 salmon:110 prawns:120 mozzarella:60 whitebeans:120
V cherrytomato:120 broccoli:130 spinach:100 courgette:130 greenbeans:110 asparagus:110
C pastas gnocchi:180
= oil:4 pesto:25 pinenuts:7? rocket:20?
f lemonzest:.25
- !boil C
- !cut V
- !cook P
- !veg V
- Turn off the heat and toss {C} with {pesto} and a splash of the cooking water. || Zet het vuur uit en schep {C} om met {pesto} en een scheutje kookvocht.
- Top with {rocket+pinenuts}. || Maak af met {rocket+pinenuts}.

# creamysalmonpasta | Creamy pasta with {P} and {V} | Romige pasta met {P} en {V} | 25 | hob | italy | 0-1
P salmon:115 smokedsalmon:80 chicken:120 ham:80 prawns:125 bacon:40
V green
C pastas
= oil:5 onion:40 cremefraiche:40 parmesan:10?
s garlic:1
f dill:.5 lemon:.25
- !boil C
- !cut V onion
- !cook P
- !aroma onion
- !veg V
- Stir in {cremefraiche} and a splash of the cooking water. || Roer {cremefraiche} en een scheutje kookvocht erdoor. @2
- Toss {C} with the sauce and scatter {parmesan} over it. || Schep {C} door de saus en strooi {parmesan} erover.

# carbonara | Carbonara with {P} and {V} | Carbonara met {P} en {V} | 20 | hob | italy | 0-0
P bacon:45 ham:80 smokedchicken:90 smokedsalmon:80
V peas:80 spinach:80 leek:90 mushrooms:100
C pastas
= egg:80 parmesan:22 oil:3
s garlic:1
- !boil C
- !cut V
- Beat {egg} with {parmesan} and plenty of black pepper. || Klop {egg} los met {parmesan} en flink wat zwarte peper.
- !cook P
- !veg V
- Add {s} and fry for half a minute. || Bak {s} een halve minuut mee.
- Take the pan off the heat. Stir in {C}, the egg mixture and a splash of hot cooking water until creamy. || Haal de pan van het vuur. Roer {C}, het eimengsel en een scheutje heet kookvocht erdoor tot het romig is.

# mushroompasta | Mushroom pasta with {P} | Champignonpasta met {P} | 25 | hob | italy | 0-1
P chicken:120 bacon:40 whitebeans:120 ham:80 turkey:120 tempeh:90
C pastas gnocchi:180
= oil:7 mushrooms:180 onion:40 creamcheese:35 spinach:50? walnuts:8?
s garlic:1 thyme:.5
f parsley:.5
- !boil C
- !cut mushrooms onion spinach
- !cook P
- !aroma onion
- !veg mushrooms
- Stir in {creamcheese} and a splash of the cooking water, and let {spinach} wilt. || Roer {creamcheese} en een scheutje kookvocht erdoor en laat {spinach} slinken. @2
- Toss with {C} and top with {walnuts}. || Schep {C} erdoor en maak af met {walnuts}.

# ragustew | Slow-cooked ragù with {P} | Langzaam gegaarde ragù met {P} | 160 | hob | italy | 0-2
P stew
C pastas polenta:55 gnocchi:180
= oil:8 onion:70 carrot:70 celery:50 cannedtomato:170 tomatopaste:12 parmesan:10?
s garlic:2 rosemary:.5 bay:1 stock:1 winevinegar:.5
f parsley:.5
- !cut onion carrot celery
- !cook P
- !aroma onion
- !veg carrot celery
- Add {tomatopaste+cannedtomato} and enough water to just cover {P}. Simmer with the lid on until it falls apart. || Voeg {tomatopaste+cannedtomato} toe en water tot {P} net onder staat. Laat met deksel sudderen tot het uit elkaar valt. @120
- Pull {P} apart with two forks and stir it through the sauce. || Trek {P} met twee vorken uit elkaar en roer door de saus.
- !boil C
- !serve C
- Scatter {parmesan} over it. || Strooi {parmesan} erover.

# risottodish | Risotto with {P} and {V} | Risotto met {P} en {V} | 40 | hob | italy | 0-0
P chicken:115 prawns:125 smokedsalmon:75 bacon:35 salmon:110 mushrooms:150 goatcheese:35
V asparagus:120 peas:90 leek:100 courgette:120 pumpkin:140 spinach:90
= risotto:70 oil:5 onion:40 butter:6 parmesan:15
s garlic:1 stock:1.5
f lemonzest:.25 parsley:.5
- !cut V onion
- !cook P
- !aroma onion
- Stir in {risotto} until the grains shine. || Roer {risotto} erdoor tot de korrels glanzen. @2
- Add 350 ml hot water per person, one ladle at a time. Wait until each ladle is absorbed and keep stirring. || Voeg 350 ml heet water per persoon toe, soeplepel voor soeplepel. Wacht tot elke lepel is opgenomen en blijf roeren. @18
- !boilveg V
- Stir in {V}, {butter} and {parmesan}, and let it rest for a minute. || Roer {V}, {butter} en {parmesan} erdoor en laat een minuut rusten. @1

# caprese | Baked {C} with tomato, mozzarella and {P} | {C} uit de oven met tomaat, mozzarella en {P} | 35 | oven hob | italy | 0-2
P chicken:120 beefmince:110 whitebeans:120 ham:75 tuna:100 plantmince:105 spinach:120
C gnocchi:190 pasta:75
= oil:6 cherrytomato:120 passata:130 mozzarella:40
s garlic:1 oregano:.5
f basil:.5
- !oven 210
- !boil C
- !cut cherrytomato mozzarella
- !cook P
- Add {s+cherrytomato+passata}, and simmer briefly. || Voeg {s+cherrytomato+passata} toe en laat kort pruttelen. @5
- Mix with {C} in an oven dish, scatter {mozzarella} on top and bake until golden. || Meng met {C} in een ovenschaal, verdeel {mozzarella} erover en bak goudbruin. @12

# lasagne | Lasagne-style bake with {P} and {V} | Pastaschotel lasagnestijl met {P} en {V} | 55 | oven hob | italy | 0-1
P mince
V courgette:130 aubergine:130 spinach:130 mushrooms:120
C pastas
= oil:6 onion:50 passata:170 ricotta:50 parmesan:10?
s garlic:1 italian:1 nutmeg:1
- !oven 200
- !boil C
- !cut V onion
- !aroma onion
- !cook P
- !veg V
- Add {passata} and simmer. || Voeg {passata} toe en laat pruttelen. @8
- Layer the sauce, {C} and {ricotta} in an oven dish. Top with {parmesan} and bake. || Maak in een ovenschaal laagjes van de saus, {C} en {ricotta}. Strooi {parmesan} erover en bak. @25

# pizza | Homemade pizza with {P} and {V} | Zelfgemaakte pizza met {P} en {V} | 30 | oven | italy | 0-3
P ham:60 chorizo:30 tuna:80 smokedchicken:80 goatcheese:35 smokedsalmon:70
V mushrooms:70 courgette:80 pepper:80 cherrytomato:80 redonion:50 spinach:60
C pizzabase:150
= passata:60 mozzarella:50 rocket:15? oil:4
s oregano:.5 garlic:1
f basil:.5
- !oven 230
- !cut P V mozzarella
- Roll out {C} on a lined tray. || Rol {C} uit op een bakplaat met bakpapier.
- Stir {passata} with {s} and spread it over the dough. || Roer {passata} met {s} en verdeel over het deeg.
- Top with {P+V+mozzarella}, drizzle with {oil} and bake until the edges are brown. || Beleg met {P+V+mozzarella}, besprenkel met {oil} en bak tot de randen bruin zijn. @13
- Scatter {rocket} over it. || Strooi {rocket} erover.

# minestrone | Minestrone with {P} | Minestrone met {P} | 40 | hob | italy | 0-1
P whitebeans:130 chickpeas:130 chicken:110 bacon:35 lentils:130
V green
C pasta:35 potatoes:130
= oil:7 onion:50 carrot:60 celery:40 cannedtomato:130 parmesan:10?
s garlic:1 italian:1 stock:1.5 bay:.5
f basil:.5
- !cut P V onion carrot celery C
- !aroma onion
- Add {carrot+celery} and fry gently. || Voeg {carrot+celery} toe en bak zachtjes mee. @5
- Add {cannedtomato}, {C}, {P} and 350 ml water per person. Simmer until everything is cooked through. || Voeg {cannedtomato}, {C}, {P} en 350 ml water per persoon toe. Laat koken tot alles gaar is. @15
- !into V
- Scatter {parmesan} over it. || Strooi {parmesan} erover.

# chiliconcarne | Chili with {P} and {B} | Chili met {P} en {B} | 40 | hob | mexico | 1-3
P beefmince:120 turkeymince:125 plantmince:110 porkmince:105 chicken:120 lentils:120
B kidney:90 blackbeans:90
C rice:50 sweetpotato:180 wraps:60
= oil:7 onion:60 pepper:80 cannedtomato:150 sweetcorn:40? tomatopaste:10? greekyoghurt:25?
s garlic:2 cumin:1 smokedpaprika:1 oregano:.5
f lime:.25 coriander:.5
- !cut B sweetcorn onion pepper
- !aroma onion
- !cook P
- !veg pepper
- Add {tomatopaste+cannedtomato+B+sweetcorn} and simmer. || Voeg {tomatopaste+cannedtomato+B+sweetcorn} toe en laat pruttelen. @20
- !boil C
- !serve C
- Spoon {greekyoghurt} on top. || Schep {greekyoghurt} erop.

# tacos | Tacos with {P} and {S} | Taco’s met {P} en {S} | 25 | hob | mexico | 0-3
P beefmince:115 chicken:120 cod:140 prawns:130 plantmince:105 blackbeans:130 turkeymince:120 porkfillet:115
S mango:60 avocado:50 sweetcorn:50 pineapple:60
C corntortilla:90 wraps:80
= oil:6 redcabbage:60 redonion:25 salsa:40 greekyoghurt:25?
s cumin:.5 smokedpaprika:.75 garlic:1 oregano:.25
f lime:.5 coriander:.5
- !cut S redcabbage redonion
- !cook P
- Stir {s} through {P} and fry briefly. || Schep {s} door {P} en bak kort mee. @1
- !boil C
- Fill {C} with {P+S+redcabbage+redonion}. Top with {salsa+greekyoghurt}. || Vul {C} met {P+S+redcabbage+redonion}. Maak af met {salsa+greekyoghurt}.

# burritobowl | Burrito bowl with {P} | Burritobowl met {P} | 30 | hob | mexico | 0-3
P chicken:120 beefmince:115 turkeymince:120 prawns:130 tofu:130 plantmince:105 beefstrips:115 egg:110
B blackbeans:80 kidney:80
C rice:60 brownrice:60 quinoa:60
= oil:6 sweetcorn:40 cherrytomato:80 avocado:40 redonion:25? salsa:30?
s cumin:.5 smokedpaprika:.75 garlic:1
f lime:.5 coriander:.5
- !boil C
- !cut B sweetcorn cherrytomato avocado redonion
- !cook P
- Add {s+B}, and warm through. || Voeg {s+B} toe en warm door. @3
- Divide {C} over bowls and arrange {P+B+sweetcorn+cherrytomato+avocado+redonion} on top. Spoon {salsa} over it. || Verdeel {C} over kommen en leg {P+B+sweetcorn+cherrytomato+avocado+redonion} erop. Schep {salsa} erover.

# fajitas | Fajitas with {P} | Fajita’s met {P} | 25 | hob | mexico | 0-3
P chicken:130 beefstrips:125 prawns:140 tofu:140 porkfillet:125 halloumi:75 seitan:110 turkey:130
C wraps:95 corntortilla:95
= oil:7 pepper:120 onion:80 avocado:35? cremefraiche:15? salsa:30
s cumin:.75 smokedpaprika:1 oregano:.5 garlic:1
f lime:.25 coriander:.5
- !cut pepper onion avocado
- !cook P
- Add {s} and stir. || Voeg {s} toe en schep om. @1
- !veg pepper onion
- !boil C
- Fill {C} with {P+pepper+onion+avocado}. Top with {salsa+cremefraiche}. || Vul {C} met {P+pepper+onion+avocado}. Maak af met {salsa+cremefraiche}.

# quesadilla | Quesadillas with {P} and {V} | Quesadilla’s met {P} en {V} | 20 | hob | mexico | 0-3
P chicken:90 smokedchicken:80 blackbeans:100 ham:60 beefmince:85 kidney:100 tuna:80
V pepper:80 sweetcorn:60 spinach:70 mushrooms:80
C wraps:95
= oil:4 gouda:30 springonion:15? salsa:30 greekyoghurt:20?
s cumin:.5 smokedpaprika:.5
- !cut V springonion
- !cook P
- !veg V
- Stir in {s}. || Roer {s} erdoor.
- Cover half of {C} with {P+V+springonion+gouda} and fold closed. || Beleg de helft van {C} met {P+V+springonion+gouda} en vouw dicht.
- Toast in a dry pan until crisp on both sides and the cheese has melted. || Rooster in een droge koekenpan tot beide kanten krokant zijn en de kaas gesmolten is. @6
- Serve with {salsa+greekyoghurt}. || Serveer met {salsa+greekyoghurt}.

# enchiladas | Enchiladas with {P} | Enchilada’s met {P} | 45 | oven hob | mexico | 1-3
P chicken:120 beefmince:115 turkeymince:120 plantmince:105 blackbeans:140 kidney:140
V pepper:100 sweetcorn:60 spinach:90 courgette:110
C wraps:95 corntortilla:95
= oil:5 onion:50 passata:140 gouda:28
s garlic:1 cumin:.75 smokedpaprika:.75 oregano:.5
f coriander:.5
- !oven 200
- !cut V onion
- !cook P
- !aroma onion
- !veg V
- Stir a third of {passata} through it. || Roer een derde van {passata} erdoor.
- Fill {C}, roll them up and lay them side by side in an oven dish. || Vul {C}, rol op en leg ze naast elkaar in een ovenschaal.
- Pour the rest of the sauce over them, scatter {gouda} on top and bake. || Schenk de rest van de saus erover, strooi {gouda} erop en bak. @18

# stuffedsweetpotato | Loaded sweet potato with {P} | Gevulde zoete aardappel met {P} | 55 | oven hob | mexico | 0-3
P blackbeans:130 beefmince:100 chicken:110 tuna:90 chickpeas:120 cottage:130 turkeymince:110
= sweetpotato:270 oil:6 pepper:70 redonion:25 greekyoghurt:35? avocado:35?
s cumin:.5 smokedpaprika:.5 garlic:1
f lime:.25 coriander:.5
- !oven 200
- Scrub {sweetpotato}, prick with a fork and bake whole until soft. || Boen {sweetpotato} schoon, prik in met een vork en bak heel in de oven zacht. @45
- !cut pepper redonion avocado
- !cook P
- !veg pepper redonion
- Stir in {s} and fry briefly. || Roer {s} erdoor en bak kort mee. @1
- Cut the potatoes open, fill them with {P} and top with {avocado+greekyoghurt}. || Snijd de aardappels open, vul met {P} en maak af met {avocado+greekyoghurt}.

# huevos | Huevos rancheros with {B} | Huevos rancheros met {B} | 20 | hob | mexico | 1-3
B blackbeans:110 kidney:110 chickpeas:110
C corntortilla:75 wraps:65 bread:80
= egg:110 oil:7 onion:40 cannedtomato:150 feta:20? avocado:40?
s cumin:.5 smokedpaprika:.5 garlic:1
f coriander:.5
- !cut B onion avocado feta
- !aroma onion
- Add {cannedtomato+B} and simmer. || Voeg {cannedtomato+B} toe en laat pruttelen. @8
- Make hollows in the sauce, crack {egg} into them and cook with the lid on until the whites are set. || Maak kuiltjes in de saus, breek {egg} erin en gaar met deksel tot het eiwit gestold is. @5
- !boil C
- !serve C
- Top with {feta+avocado}. || Maak af met {feta+avocado}.

# traybake | Tray bake with {P}, {V} and {C} | Bakplaatgerecht met {P}, {V} en {C} | 50 | oven | europe | 0-2
P tray
V med
C spuds
= oil:12 redonion:50 feta:20?
s garlic:1 smokedpaprika:.75 oregano:.5
f lemon:.25 parsley:.5
- !oven 200
- !cut P V redonion C feta
- Mix {C} with half of {oil+s} on a baking tray, and roast for the first part. || Meng {C} met de helft van {oil+s} op een bakplaat en rooster alvast voor. @15
- Add {P+V+redonion} and the rest of the oil, toss and roast until everything is done. || Voeg {P+V+redonion} en de rest van de olie toe, schep om en rooster tot alles gaar is. @oven:P+V
- Crumble {feta} over it. || Verdeel {feta} erover.

# lemonherbfish | Oven-baked {P} with lemon, {V} and {C} | {P} uit de oven met citroen, {V} en {C} | 45 | oven | europe | 0-1
P fish
V green
C spuds
= oil:11 cherrytomato:80? capers:6?
s garlic:1 thyme:.5 lemonzest:.5
f lemon:.25 dill:.5
- !oven 200
- !cut C cherrytomato P
- Toss {C} with most of {oil} on a baking tray and roast. || Schep {C} om met het grootste deel van {oil} op een bakplaat en rooster. @20
- Rub {P} with the rest of the oil and {s}. Lay it between the vegetables with {cherrytomato+capers}, and bake until it flakes easily. || Wrijf {P} in met de rest van de olie en {s}. Leg op de bakplaat met {cherrytomato+capers} en bak tot de vis makkelijk uit elkaar valt. @oven:P
- !boilveg V

# honeymustard | Honey mustard {P} with {V} and {C} | {P} met honing-mosterdsaus, {V} en {C} | 45 | oven hob | europe | 0-1
P chicken:140 thigh:140 porkfillet:135 salmon:130 tofu:150 turkey:140 seitan:115
V root
C potatoes:250
= oil:9 honey:9 mustard:14
s garlic:1 thyme:.5
f parsley:.5
- !oven 200
- !cut V P
- Mix {oil+honey+mustard} with {s} into a dressing. || Meng {oil+honey+mustard} met {s} tot een dressing.
- Toss {V} with half of the dressing on a baking tray and roast. || Schep {V} om met de helft van de dressing op een bakplaat en rooster. @10
- Coat {P} with the rest, add it to the tray and roast until done. || Bestrijk {P} met de rest, leg erbij en rooster tot alles gaar is. @oven:P
- !boil C
- !serve C

# greektray | Greek tray bake with {P} and {C} | Griekse ovenschotel met {P} en {C} | 55 | oven | greece | 0-1
P chicken:140 thigh:140 cod:160 chickpeas:140 lamb:130 halloumi:75 prawns:150
C potatoes:250 pita:70
= oil:11 courgette:120 cherrytomato:120 redonion:50 olives:18 feta:28
s garlic:2 oregano:1
f lemon:.5 parsley:.5
- !oven 200
- !cut courgette cherrytomato redonion P feta
- !boil C
- Toss {courgette+cherrytomato+redonion+P} with {oil+s} on a baking tray and roast until done. || Meng {courgette+cherrytomato+redonion+P} met {oil+s} op een bakplaat en rooster gaar. @22
- Scatter {olives+feta} over it and warm for a moment longer. || Verdeel {olives+feta} erover en warm nog even mee. @3
- !serve C

# souvlaki | Souvlaki-style {P} with tzatziki | Souvlaki van {P} met tzatziki | 30 | hob | greece | 0-1
P chicken:140 thigh:140 porkfillet:135 lamb:130 halloumi:80 tofu:150 beefstrips:130
C pita:85 potatoes:240 couscous:60
= oil:9 greekyoghurt:80 cucumber:90 tomato:90 redonion:25 lettuce:25?
s oregano:1 garlic:2 paprika:.5
f lemon:.5 mint:.5
- !boil C
- !cut cucumber tomato redonion
- Stir half of {cucumber} and a pinch of salt through {greekyoghurt} for the tzatziki. || Roer de helft van {cucumber} en een snufje zout door {greekyoghurt} voor de tzatziki.
- !cook P
- Add {s} for the last minute. || Bak {s} de laatste minuut mee. @1
- Serve {P} with {C}, the tzatziki and {tomato+redonion+lettuce}. || Serveer {P} met {C}, de tzatziki en {tomato+redonion+lettuce}.

# moussakapan | Moussaka from the pan with {P} | Moussaka uit de pan met {P} | 50 | hob | greece | 0-1
P beefmince:120 lamb:130 plantmince:110 lentils:140 turkeymince:125
C potatoes:220
= oil:12 aubergine:170 onion:60 cannedtomato:150 greekyoghurt:50 feta:20?
s garlic:2 cinnamon:.25 oregano:1 allspice:.25
f parsley:.5
- !boil C
- !cut aubergine onion feta
- !aroma onion
- !cook P
- !veg aubergine
- Add {cannedtomato} and simmer until thick. || Voeg {cannedtomato} toe en laat pruttelen tot het dik is. @15
- !serve C
- Top with {greekyoghurt+feta}. || Schep {greekyoghurt+feta} erop.

# stuffedpeppers | Stuffed peppers with {P} and {C} | Gevulde paprika met {P} en {C} | 50 | oven hob | greece | 0-2
P beefmince:110 turkeymince:115 plantmince:100 feta:50 lentils:130 lamb:115 tuna:90
C rice:45 couscous:45 quinoa:45 bulgur:45
= pepper:220 oil:8 onion:50 tomatopaste:15 spinach:50? pinenuts:7?
s garlic:1 oregano:.5 cinnamon:.25
f parsley:.5
- !oven 200
- !boil C
- Halve {pepper}, take out the seeds and lay the halves in an oven dish. || Halveer {pepper}, haal de zaadjes eruit en leg de helften in een ovenschaal.
- !cut onion spinach
- !cook P
- !aroma onion
- Stir in {tomatopaste+spinach+pinenuts} and {C}. || Roer {tomatopaste+spinach+pinenuts} en {C} erdoor.
- Fill {pepper} with the mixture, add a splash of water to the dish and bake. || Vul {pepper} met het mengsel, doe een scheut water in de schaal en bak. @28

# greeksalad | Greek salad with {P} | Griekse salade met {P} | 15 | | greece | 0-0
P smokedchicken:110 tuna:110 chickpeas:140 mackerel:80 whitebeans:140 smokedsalmon:90
C pita:65 bread:75 ciabatta:70
= tomato:130 cucumber:120 redonion:25 olives:20 feta:35 evoo:9
s oregano:.5 winevinegar:.5 garlic:.5
f parsley:.5
- !cut P tomato cucumber redonion feta
- Stir {evoo} with {s} into a dressing. || Roer {evoo} met {s} tot een dressing.
- Toss {tomato+cucumber+redonion+olives+P} with the dressing and scatter {feta} on top. || Schep {tomato+cucumber+redonion+olives+P} om met de dressing en strooi {feta} erover.
- Serve with {C}. || Serveer met {C}.

# shakshuka | Shakshuka with {V} and {X} | Shakshuka met {V} en {X} | 30 | hob | mideast | 0-3
V pepper:130 spinach:120 aubergine:140 courgette:130 kale:70
X feta:30 chickpeas:80 goatcheese:25 chorizo:25 cottage:80
C bread:80 pita:75 ciabatta:75
= egg:120 oil:8 onion:60 cannedtomato:200
s garlic:2 cumin:.75 paprika:1
f parsley:.5
- !cut V X onion
- !aroma onion
- !veg V
- Add {cannedtomato} and let it thicken. || Voeg {cannedtomato} toe en laat inkoken. @10
- Make hollows in the sauce, crack {egg} into them and add {X}. Cook with the lid on until the whites are set. || Maak kuiltjes in de saus, breek {egg} erin en voeg {X} toe. Gaar met deksel tot het eiwit gestold is. @6
- !boil C
- Serve with {C}. || Serveer met {C}.

# moroccanstew | Moroccan stew with {P}, {V} and {C} | Marokkaanse stoof met {P}, {V} en {C} | 45 | hob | mideast | 0-2
P chicken:130 thigh:130 chickpeas:140 lamb:130 cod:150 lentils:140
V carrot:120 pumpkin:140 courgette:130 cauliflower:130 aubergine:140
C grains
= oil:9 onion:70 cannedtomato:130 raisins:14 almonds:10?
s garlic:1 ginger:.5 raselhanout:1.5 cinnamon:.25 stock:.5
f lemon:.25 coriander:.5
- !cut V onion almonds
- !cook P
- !aroma onion
- !veg V
- Add {cannedtomato+raisins} and 100 ml water per person, and simmer with the lid on. || Voeg {cannedtomato+raisins} en 100 ml water per persoon toe en laat met deksel pruttelen. @15
- !boil C
- !serve C
- Scatter {almonds} over it. || Strooi {almonds} erover.

# lambtagine | Slow tagine with {P} and {D} | Langzame tajine met {P} en {D} | 150 | hob | mideast | 0-2
P stew
D dates:25 raisins:20 orange:80
C couscous:60 bulgur:60 bread:80
= oil:8 onion:90 carrot:110 chickpeas:60? almonds:12?
s garlic:2 ginger:1 raselhanout:1.5 cinnamon:.5 stock:1
f coriander:.5
- !cut onion carrot chickpeas D almonds
- !cook P
- !aroma onion
- Add enough water to just cover {P} and simmer with the lid on. || Voeg water toe tot {P} net onder staat en laat met deksel sudderen. @90
- Add {carrot+chickpeas+D} and simmer without the lid. || Voeg {carrot+chickpeas+D} toe en laat zonder deksel verder sudderen. @30
- !boil C
- !serve C
- Scatter {almonds} over it. || Strooi {almonds} erover.

# koftebowl | {P} kofte with {C} and yoghurt sauce | Köfte van {P} met {C} en yoghurtsaus | 35 | hob | mideast | 0-2
P mince
C bulgur:60 pita:80 couscous:60 basmati:60
= oil:8 onion:35 breadcrumbs:10 greekyoghurt:70 cucumber:90 tomato:90
s garlic:1 cumin:.75 paprika:.5 cinnamon:.25
f lemon:.25 mint:.5 parsley:.5
- !boil C
- !cut cucumber tomato
- Grate {onion} and knead with {P}, {breadcrumbs}, {s} and a pinch of salt. Shape small oval sausages. || Rasp {onion} en kneed met {P}, {breadcrumbs}, {s} en een snufje zout. Vorm kleine ovale rolletjes.
- Fry in {oil} until brown all round and cooked through. || Bak in {oil} rondom bruin en gaar. @10
- Season {greekyoghurt} with a pinch of salt. Serve with {cucumber+tomato+C}. || Breng {greekyoghurt} op smaak met een snufje zout. Serveer met {cucumber+tomato+C}.

# shawarma | Shawarma-style {P} with {C} | Shoarma van {P} met {C} | 30 | hob | mideast | 0-3
P chicken:135 thigh:135 porkfillet:130 lamb:130 tofu:145 seitan:110 chickpeas:140 turkey:135
C pita:85 basmati:65 couscous:60 potatoes:240
= oil:9 greekyoghurt:50 tahini:8? cucumber:80 tomato:80 redcabbage:60 
s garlic:2 cumin:.75 corianderseed:.5 paprika:.75 turmeric:.25
f lemon:.25 parsley:.5
- !boil C
- !cut cucumber tomato redcabbage
- !cook P
- Stir {s} through {P} and fry until fragrant. || Schep {s} door {P} en bak tot het lekker ruikt. @1
- Stir {greekyoghurt+tahini} into a sauce with a splash of water. || Roer {greekyoghurt+tahini} met een scheutje water tot een saus.
- Serve {P} with {C+cucumber+tomato+redcabbage} and the sauce. || Serveer {P} met {C+cucumber+tomato+redcabbage} en de saus.

# falafelbowl | Mezze bowl with {P} and {C} | Mezzebowl met {P} en {C} | 25 | hob | mideast | 0-1
P chickpeas:140 halloumi:75 chicken:120 egg:110 lentils:140 feta:50 tofu:130
C couscous:55 bulgur:55 pita:70 quinoa:55
= oil:7 hummus:45 cucumber:80 cherrytomato:90 olives:12? rocket:20?
s zaatar:.75 garlic:1 cumin:.5
f lemon:.25 mint:.5
- !boil C
- !cut cucumber cherrytomato
- !cook P
- Stir {s} through {P}. || Schep {s} door {P}.
- Spread {hummus} in the bowls and arrange {C+P+cucumber+cherrytomato+olives+rocket} on top. || Strijk {hummus} uit in de kommen en leg {C+P+cucumber+cherrytomato+olives+rocket} erop.

# tabbouleh | Tabbouleh with {P} | Tabouleh met {P} | 20 | hob | mideast | 0-1
P cold
C bulgur:60 couscous:60 quinoa:60
= evoo:11 tomato:120 cucumber:100 springonion:20 pumpkinseeds:7?
s allspice:.25 garlic:.5
f lemon:.5 parsley:2 mint:1
- !boil C
- Let {C} cool. || Laat {C} afkoelen. @5
- !cut tomato cucumber springonion
- !cook P
- Toss {C} with {evoo}, {s}, {tomato+cucumber+springonion}. Lay {P+pumpkinseeds} on top. || Schep {C} om met {evoo}, {s+tomato+cucumber+springonion}. Leg {P+pumpkinseeds} erop.

# imam | Roasted aubergine with {P} and tahini | Geroosterde aubergine met {P} en tahin | 45 | oven hob | mideast | 0-2
P beefmince:110 lamb:120 chickpeas:130 lentils:130 plantmince:100 turkeymince:115
C pita:65 couscous:50 bulgur:50
= aubergine:260 oil:11 onion:40 tahini:14 greekyoghurt:50 pinenuts:7?
s garlic:1 cumin:.5 sumac:.5
f lemon:.25 parsley:.5
- !oven 210
- Halve {aubergine} lengthways, score the flesh and brush with half of {oil}. Roast until soft. || Halveer {aubergine} in de lengte, kerf het vruchtvlees in en bestrijk met de helft van {oil}. Rooster zacht. @30
- !cut onion
- !cook P
- !aroma onion
- !boil C
- Stir {tahini+greekyoghurt} into a sauce. || Roer {tahini+greekyoghurt} tot een saus.
- Spoon {P} over {aubergine}, add the sauce and {pinenuts}, and serve with {C}. || Schep {P} op {aubergine}, verdeel de saus en {pinenuts} erover en serveer met {C}.

# stamppot | Dutch mash with {V} and {P} | Stamppot {V} met {P} | 35 | hob | dutch | 0-0
P smokedsausage:85 bacon:40 beefmince:110 chicken:120 plantmince:100 seitan:100 egg:110
V kale:130 carrot:170 spinach:150 sprouts:170 leek:150 rocket:60
C potatoes:270
= milk:35 butter:9 onion:60 mustard:7?
s nutmeg:1
- !cut C V onion
- !cookmash C V
- !cook P
- !aroma onion
- Drain and mash {C} and {V} with {milk+butter+mustard}. || Giet af en stamp {C} en {V} met {milk+butter+mustard}.
- Serve with {P+onion}. || Serveer met {P+onion}.

# hachee | Hachee of {P} with {V} | Hachee van {P} met {V} | 170 | hob | dutch | 0-0
P stew
V redcabbage:150 sprouts:150 greenbeans:140 carrot:140
C potatoes:250
= butter:10 onion:180 flour:6 
s bay:1 allspice:.25 winevinegar:1 stock:1 mustardseed:.25
- !cut onion V
- !cook P
- !aroma onion
- Stir in {flour}, then add enough water to just cover {P}. Simmer with the lid on until it falls apart. || Roer {flour} erdoor en voeg water toe tot {P} net onder staat. Laat met deksel sudderen tot het uit elkaar valt. @140
- !boil C
- !boilveg V
- !serve C

# meatballs | Meatballs of {P} with {V} and {C} | Gehaktballen van {P} met {V} en {C} | 45 | hob | dutch | 0-0
P mince
V greenbeans:150 sprouts:150 cauliflower:160 carrot:150 broccoli:150 peas:110
C potatoes:250
= butter:9 onion:35 breadcrumbs:12 egg:20? mustard:8
s nutmeg:1 paprika:.5 stock:.5
f parsley:.5
- !cut V
- Chop {onion} finely and knead with {P}, {breadcrumbs+egg+mustard+s}. Roll into balls. || Snipper {onion} en kneed met {P}, {breadcrumbs+egg+mustard+s}. Draai er ballen van.
- Brown the balls all round in {butter}. || Bak de ballen rondom bruin in {butter}. @8
- Add 100 ml water per person and cook gently with the lid on until done. || Voeg 100 ml water per persoon toe en laat met deksel zachtjes gaar worden. @20
- !boil C
- !boilveg V
- !serve C

# aardappelsteak | {P} with mushroom sauce, {V} and {C} | {P} met champignonsaus, {V} en {C} | 40 | hob | europe | 0-0
P beefstrips:140 chicken:140 porkfillet:140 turkey:140 seitan:115 tempeh:115
V greenbeans:140 broccoli:150 asparagus:140 sprouts:140 peas:100
C spuds
= oil:7 mushrooms:120 onion:35 cremefraiche:30 mustard:6
s garlic:1 thyme:.5
f parsley:.5
- !boil C
- !cut V mushrooms onion
- !cook P
- Take {P} out of the pan. || Haal {P} uit de pan.
- !aroma onion
- !veg mushrooms
- Stir in {cremefraiche+mustard} and a splash of water, and let it thicken. || Roer {cremefraiche+mustard} en een scheut water erdoor en laat indikken. @3
- !boilveg V
- Serve {P} with the sauce, {C} and {V}. || Serveer {P} met de saus, {C} en {V}.

# stroganoff | Stroganoff with {P} and {C} | Stroganoff met {P} en {C} | 30 | hob | europe | 0-2
P beefstrips:130 chicken:130 porkfillet:130 seitan:110 tofu:140 turkey:130
C rice:65 pasta:75 potatoes:240
= oil:8 onion:60 mushrooms:130 pepper:80? cremefraiche:35 tomatopaste:10 mustard:6
s garlic:1 paprika:1.5 stock:.5
f parsley:.5
- !boil C
- !cut onion mushrooms pepper
- !cook P
- Take {P} out of the pan. || Haal {P} uit de pan.
- !aroma onion
- !veg mushrooms pepper
- Stir in {tomatopaste+mustard+cremefraiche} and 60 ml water per person. Put {P} back and warm through. || Roer {tomatopaste+mustard+cremefraiche} en 60 ml water per persoon erdoor. Doe {P} terug en warm door. @3
- !serve C

# goulash | Goulash of {P} | Goulash van {P} | 140 | hob | europe | 0-3
P stew
C potatoes:240 pasta:70 rice:60 bread:85
= oil:8 onion:110 pepper:130 cannedtomato:120 tomatopaste:12 cremefraiche:15?
s garlic:2 paprika:2 smokedpaprika:.5 thyme:.5 stock:1
f parsley:.5
- !cut onion pepper
- !cook P
- !aroma onion
- Add {tomatopaste+cannedtomato} and enough water to just cover {P}. Simmer with the lid on. || Voeg {tomatopaste+cannedtomato} toe en water tot {P} net onder staat. Laat met deksel sudderen. @90
- Add {pepper} and simmer until {P} is tender. || Voeg {pepper} toe en laat verder sudderen tot {P} mals is. @25
- !boil C
- !serve C
- Finish with {cremefraiche}. || Maak af met {cremefraiche}.

# beefstew | Stew of {P} with root vegetables and {C} | Stoofpot van {P} met wortelgroente en {C} | 150 | hob | europe | 0-0
P stew
V mushrooms:120 leek:110 celery:80 fennel:110
C potatoes:230 bread:85
= oil:8 onion:70 carrot:120 tomatopaste:12 flour:6
s garlic:1 thyme:.75 bay:1 stock:1 winevinegar:.5
f parsley:.5
- !cut onion carrot V
- !cook P
- !aroma onion
- Stir in {flour+tomatopaste}, then add enough water to just cover {P}. Simmer with the lid on. || Roer {flour+tomatopaste} erdoor en voeg water toe tot {P} net onder staat. Laat met deksel sudderen. @90
- Add {carrot+V} and simmer until everything is tender. || Voeg {carrot+V} toe en laat sudderen tot alles mals is. @30
- !boil C
- !serve C

# schnitzel | Crispy {P} with {V} and {C} | Krokante {P} met {V} en {C} | 40 | hob | europe | 0-1
P chicken:140 porkfillet:135 turkey:140 cod:160 tofu:150 pollock:160
V peas:100 greenbeans:140 cauliflower:150 carrot:140 asparagus:140
C potatoes:250
= oil:14 flour:8 egg:30 breadcrumbs:22
s paprika:.5
f lemon:.25 parsley:.5
- !boil C
- Slice {P} thinly or press it flat, and season with {s}. || Snijd {P} in dunne plakken of druk plat en bestrooi met {s}.
- Coat {P} in {flour}, then in beaten {egg}, then in {breadcrumbs}. || Haal {P} door {flour}, dan door losgeklopt {egg} en dan door {breadcrumbs}.
- Fry in {oil} until golden and cooked through. || Bak in {oil} goudbruin en gaar. @pan:P
- !cut V
- !boilveg V
- !serve C

# fishpie | Fish pie with {P} and {V} | Visovenschotel met {P} en {V} | 55 | oven hob | europe | 0-0
P cod:160 salmon:120 pollock:160 trout:130 prawns:150
V peas:100 leek:130 spinach:130 broccoli:130
C potatoes:270
= butter:9 milk:80 flour:8 mustard:5 gouda:18?
s nutmeg:1 stock:.5
f dill:.5
- !oven 200
- !boil C
- !cut V P
- Melt half of {butter}, stir in {flour} and add {milk} bit by bit until you have a smooth sauce. Season with {mustard+s}. || Smelt de helft van {butter}, roer {flour} erdoor en voeg beetje bij beetje {milk} toe tot een gladde saus. Breng op smaak met {mustard+s}. @5
- Cut {P} into chunks and lay in an oven dish with {V}. Pour the sauce over it. || Verdeel {P} in stukken en leg met {V} in een ovenschaal. Schenk de saus erover.
- Mash {C} with the rest of the butter, spread over the fish and top with {gouda}. Bake until golden. || Stamp {C} met de rest van de boter, verdeel over de vis en strooi {gouda} erop. Bak goudbruin. @25

# shepherdspie | Shepherd’s pie with {P} and {V} | Ovenschotel met puree, {P} en {V} | 60 | oven hob | europe | 0-1
P mince
V carrot:110 peas:90 mushrooms:120 leek:110 greenbeans:110
C spuds
= oil:6 onion:60 tomatopaste:15 butter:6 milk:30 gouda:15?
s garlic:1 thyme:.5 stock:.75 smokedpaprika:.5
- !oven 200
- !boil C
- !cut V onion
- !aroma onion
- !cook P
- !veg V
- Stir in {tomatopaste} and 80 ml water per person, and let it thicken. || Roer {tomatopaste} en 80 ml water per persoon erdoor en laat indikken. @6
- Mash {C} with {butter+milk}. || Stamp {C} met {butter+milk}.
- Spoon the meat sauce into an oven dish, cover with the mash and top with {gouda}. Bake until golden. || Schep de saus in een ovenschaal, bedek met de puree en strooi {gouda} erop. Bak goudbruin. @25

# paella | Paella with {P} and {X} | Paella met {P} en {X} | 45 | hob | spain | 0-2
P chicken:110 prawns:130 mussels:130 chickpeas:120 cod:140 thigh:110
X chorizo:30 peas:70 greenbeans:80 whitebeans:70
= risotto:70 oil:8 onion:50 pepper:90 cannedtomato:80
s garlic:2 smokedpaprika:1 turmeric:.25 stock:1.5
f lemon:.25 parsley:.5
- !cut X onion pepper
- !cook P
- !aroma onion
- !veg X pepper
- Stir in {risotto+cannedtomato} and fry briefly. || Roer {risotto+cannedtomato} erdoor en bak kort mee. @2
- Add 230 ml hot water per person, do not stir, and let the rice cook gently. || Voeg 230 ml heet water per persoon toe, roer niet meer en laat de rijst zachtjes garen. @18
- Lay {P} on top, cover and leave to rest. || Leg {P} erop, dek af en laat rusten. @5

# tortilla | Spanish omelette with {X} | Spaanse tortilla met {X} | 40 | hob | spain | 0-1
X chorizo:25 pepper:100 spinach:100 ham:50 peas:80 goatcheese:25 smokedsalmon:60
C potatoes:200 sweetpotato:180
= egg:140 oil:13 onion:70 lettuce:40? 
s smokedpaprika:.25 garlic:.5
f parsley:.5
- !cut onion X
- Peel {C} and slice thinly. Fry gently with {onion} in {oil} until soft, with the lid on. || Schil {C} en snijd in dunne plakjes. Bak met {onion} zachtjes in {oil} tot het zacht is, met deksel. @18
- Add {X} and fry briefly. || Voeg {X} toe en bak kort mee. @3
- Beat {egg} with {s}, pour it into the pan and cook over low heat until almost set. || Klop {egg} los met {s}, schenk in de pan en laat op laag vuur bijna stollen. @8
- Turn with the help of a plate and cook the other side. Serve with {lettuce}. || Keer om met behulp van een bord en bak de andere kant. Serveer met {lettuce}. @3

# whitebeanstew | White bean stew with {P} and {V} | Wittebonenstoof met {P} en {V} | 35 | hob | spain | 0-2
P chorizo:35 chicken:110 cod:140 smokedsausage:70 prawns:130 seitan:95 tuna:90
V spinach:110 kale:80 pepper:120 fennel:120
C bread:70 potatoes:170 ciabatta:65
= whitebeans:130 oil:7 onion:60 cannedtomato:140
s garlic:2 smokedpaprika:1 rosemary:.5 stock:.5
f parsley:.5
- !cut whitebeans V onion
- !cook P
- !aroma onion
- !veg V
- Add {cannedtomato+whitebeans} and simmer. || Voeg {cannedtomato+whitebeans} toe en laat pruttelen. @12
- !boil C
- !serve C

# buddhabowl | Buddha bowl with {P}, {V} and {C} | Buddhabowl met {P}, {V} en {C} | 40 | oven hob | world | 0-2
P chickpeas:130 tofu:140 tempeh:110 egg:110 edamame:110 chicken:120 salmon:115 halloumi:70
V pumpkin:160 cauliflower:150 broccoli:140 beetroot:130 carrot:140
C quinoa:60 brownrice:60 bulgur:60
= oil:8 tahini:16 spinach:40? pumpkinseeds:7? maple:4
s cumin:.5 smokedpaprika:.5 garlic:1
f lemon:.5
- !oven 200
- !boil C
- !cut V
- Toss {V} with half of {oil+s} on a baking tray and roast. || Schep {V} om met de helft van {oil+s} op een bakplaat en rooster. @oven:V
- !cook P
- Stir {tahini+maple} with a few spoons of water into a dressing. || Roer {tahini+maple} met een paar eetlepels water tot een dressing.
- Divide {C+spinach+V+P} over bowls, drizzle with the dressing and top with {pumpkinseeds}. || Verdeel {C+spinach+V+P} over kommen, besprenkel met de dressing en maak af met {pumpkinseeds}.

# grainsalad | {C} salad with {P} and {V} | Salade van {C} met {P} en {V} | 30 | hob | europe | 0-1
P cold
V med
C grains brownrice:60
= evoo:10 rocket:25 redonion:20? sundried:12? walnuts:8?
s balsamic:.75 garlic:.5
f basil:.5
- !boil C
- !cut V redonion sundried
- !griddle V
- !cook P
- Stir {evoo} with {s} into a dressing. || Roer {evoo} met {s} tot een dressing.
- Toss {C+V+rocket+redonion+sundried} with the dressing. Lay {P+walnuts} on top. || Schep {C+V+rocket+redonion+sundried} om met de dressing. Leg {P+walnuts} erop.

# nicoise | Salad niçoise with {P} | Salade niçoise met {P} | 30 | hob | europe | 0-0
P tuna:110 salmon:115 mackerel:75 smokedchicken:105 whitebeans:130 prawns:125
C potatoes:200
= egg:55 greenbeans:100 cherrytomato:80 lettuce:40 olives:15 evoo:9 mustard:5 redonion:20?
s winevinegar:.75 garlic:.5
f parsley:.5
- !boil C
- !boilveg greenbeans
- !cut cherrytomato redonion P
- Boil {egg} for 8 minutes, peel and halve. || Kook {egg} in 8 minuten hard, pel en halveer. @8
- !cook P
- Stir {evoo+mustard} with {s} into a dressing. || Roer {evoo+mustard} met {s} tot een dressing.
- Arrange {lettuce+C+greenbeans+cherrytomato+redonion+olives+P} and the egg on plates, and drizzle with the dressing. || Verdeel {lettuce+C+greenbeans+cherrytomato+redonion+olives+P} en het ei over borden en besprenkel met de dressing.

# caesar | Caesar salad with {P} | Caesarsalade met {P} | 20 | hob | europe | 0-0
P chicken:130 smokedchicken:110 prawns:130 turkey:130 tempeh:100 egg:110 salmon:115
C ciabatta:55 bread:60
= oil:5 lettuce:110 cherrytomato:70? greekyoghurt:35 mayo:12 parmesan:14 mustard:4
s garlic:.5
f lemon:.25
- Cut {C} into cubes and toast in half of {oil} until crisp. || Snijd {C} in blokjes en bak krokant in de helft van {oil}. @4
- !cut cherrytomato
- !cook P
- Stir {greekyoghurt+mayo+mustard} with {s} and half of {parmesan} into a dressing. || Roer {greekyoghurt+mayo+mustard} met {s} en de helft van {parmesan} tot een dressing.
- Toss {lettuce+cherrytomato} with the dressing. Top with {P}, the croutons and the rest of the cheese. || Schep {lettuce+cherrytomato} om met de dressing. Maak af met {P}, de croutons en de rest van de kaas.

# potatosalad | Potato salad with {P} and {V} | Aardappelsalade met {P} en {V} | 30 | hob | europe | 0-0
P mackerel:75 egg:110 smokedchicken:110 ham:90 smokedsalmon:90 smokedsausage:70 whitebeans:120
V greenbeans:120 radish:60 cucumber:100 beetroot:110 celery:70 asparagus:110
C potatoes:260
= greekyoghurt:45 mayo:12 mustard:7 redonion:20 lettuce:30? capers:6?
s winevinegar:.5
f chives:.5 dill:.5
- !boil C
- !boilveg V
- !cut redonion
- !cook P
- Stir {greekyoghurt+mayo+mustard} with {s} into a dressing. || Roer {greekyoghurt+mayo+mustard} met {s} tot een dressing.
- Toss {C+V+redonion+capers} with the dressing. Serve on {lettuce} with {P}. || Schep {C+V+redonion+capers} om met de dressing. Serveer op {lettuce} met {P}.

# beetgoat | Beetroot salad with {P} and {F} | Bietensalade met {P} en {F} | 15 | hob | europe | 0-0
P goatcheese:45 smokedsalmon:90 mackerel:75 lentils:140 feta:45 smokedchicken:105 egg:110
F apple:80 orange:90 pear:80
C bread:70 quinoa:50 ciabatta:65
= beetroot:150 rocket:35 walnuts:12 evoo:8 honey:4?
s balsamic:.75
- !boil C
- !cut beetroot F walnuts P
- !cook P
- Stir {evoo+honey} with {s} into a dressing. || Roer {evoo+honey} met {s} tot een dressing.
- Toss {rocket+beetroot+F} with the dressing. Top with {P+walnuts} and serve with {C}. || Schep {rocket+beetroot+F} om met de dressing. Leg {P+walnuts} erop en serveer met {C}.

# asiansalad | Crunchy Asian salad with {P} | Knapperige Aziatische salade met {P} | 25 | hob | asia | 0-3
P stir
C ricenoodles:45 glassnoodles:40 rice:50
= sunoil:5 whitecabbage:90 carrot:60 redcabbage:50 cashews:12 soysauce:10 sesameoil:5 honey:5
s ginger:1 garlic:.5 ricevinegar:1
f lime:.25 coriander:.5
- !boil C
- Rinse {C} under cold water. || Spoel {C} koud af.
- !cut whitecabbage redcabbage carrot cashews
- !cook P
- Stir {soysauce+sesameoil+honey} with {s} into a dressing. || Roer {soysauce+sesameoil+honey} met {s} tot een dressing.
- Toss {C+whitecabbage+redcabbage+carrot} with the dressing. Top with {P+cashews}. || Schep {C+whitecabbage+redcabbage+carrot} om met de dressing. Leg {P+cashews} erop.

# burger | {P} burger with {V} | Burger van {P} met {V} | 35 | hob | america | 0-2
P mince
V sweetpotato:200 potatoes:220 sweetcorn:100 whitecabbage:120
C buns:65
= oil:9 onion:30 tomato:50 lettuce:20 gouda:20? mayo:8 ketchup:12 
s smokedpaprika:.5 garlic:.5
- !boilveg V
- !cut onion tomato
- Knead {P} with {s}, salt and pepper, and shape flat burgers. || Kneed {P} met {s}, zout en peper en vorm platte burgers.
- Fry in {oil} until brown and cooked through. Let {gouda} melt on top at the end. || Bak in {oil} bruin en gaar. Laat {gouda} er op het eind op smelten. @9
- !boil C
- Build the burger with {mayo+ketchup+lettuce+tomato+onion}. Serve with {V}. || Bouw de burger op met {mayo+ketchup+lettuce+tomato+onion}. Serveer met {V}.

# bbqpulled | Barbecue {P} on a bun with slaw | Broodje barbecue-{P} met koolsla | 30 | hob | america | 0-3
P chicken:135 thigh:130 porkfillet:130 seitan:110 chickpeas:130 tempeh:110
C buns:75 sweetpotato:220 corntortilla:85
= oil:6 onion:50 bbq:32 whitecabbage:90 carrot:40 greekyoghurt:25 mayo:9 
s smokedpaprika:.75 garlic:1 cumin:.25
f winevinegar:.5
- !cut whitecabbage carrot onion
- Mix {whitecabbage+carrot} with {greekyoghurt+mayo} and a pinch of salt for the slaw. || Meng {whitecabbage+carrot} met {greekyoghurt+mayo} en een snufje zout tot koolsla.
- !cook P
- !aroma onion
- Stir in {bbq} and a splash of water, and let it get sticky. || Roer {bbq} en een scheut water erdoor en laat plakkerig worden. @4
- !boil C
- Serve {P} with {C} and the slaw. || Serveer {P} met {C} en de koolsla.

# jambalaya | Jambalaya with {P} and {X} | Jambalaya met {P} en {X} | 40 | hob | america | 1-3
P chicken:115 prawns:130 smokedsausage:70 kidney:120 turkey:115 tofu:125
X chorizo:28 sweetcorn:60 greenbeans:80 kidney:70
= rice:70 oil:7 onion:50 pepper:90 celery:50 cannedtomato:130
s garlic:2 smokedpaprika:1 thyme:.5 oregano:.5 cayenne:.25 stock:1
f parsley:.5
- !cut X onion pepper celery
- !cook P
- !aroma onion
- !veg X pepper celery
- Add {rice+cannedtomato} and 180 ml water per person. Put the lid on and cook over low heat until the rice is done. || Voeg {rice+cannedtomato} en 180 ml water per persoon toe. Doe het deksel erop en laat op laag vuur koken tot de rijst gaar is. @18
- Put {P} back and warm through. || Doe {P} terug in de pan en warm door. @2

# macncheese | Mac and cheese with {V} and {P} | Macaroni met kaassaus, {V} en {P} | 35 | hob | america | 0-1
P ham:70 bacon:35 smokedchicken:80 tuna:80 whitebeans:90 chicken:100
V broccoli:130 cauliflower:140 peas:90 spinach:110 leek:110
C pastas
= butter:7 flour:8 milk:140 gouda:32 mustard:4
s nutmeg:1 paprika:.25
- !boil C
- !boilveg V
- !cook P
- Melt {butter}, stir in {flour} and add {milk} bit by bit until you have a smooth sauce. || Smelt {butter}, roer {flour} erdoor en voeg beetje bij beetje {milk} toe tot een gladde saus. @5
- Let {gouda} melt in it and season with {mustard+s}. || Laat {gouda} erin smelten en breng op smaak met {mustard+s}. @1
- Toss {C}, {V} and {P} with the sauce. || Schep {C}, {V} en {P} door de saus.

# pumpkinsoup | {V} soup with {P} | Soep van {V} met {P} | 35 | hob blender | europe | 0-2
V pumpkin:280 carrot:230 cauliflower:260 broccoli:260 beetroot:230
P chickpeas:80 bacon:30 goatcheese:25 smokedchicken:70 lentils:90 feta:25 whitebeans:90
C bread:75 ciabatta:70
= oil:7 onion:60 potatoes:60? cremefraiche:20
s garlic:1 ginger:.5 cumin:.25 stock:1.5
f parsley:.5
- !cut V onion potatoes P
- !aroma onion
- Add {V+potatoes} and 300 ml water per person, and cook until soft. || Voeg {V+potatoes} en 300 ml water per persoon toe en kook zacht. @18
- Blend until smooth and stir in {cremefraiche}. || Pureer glad en roer {cremefraiche} erdoor.
- !cook P
- !boil C
- Ladle into bowls, top with {P} and serve with {C}. || Schep in kommen, leg {P} erop en serveer met {C}.

# tomatosoup | Tomato soup with {P} and {C} | Tomatensoep met {P} en {C} | 30 | hob | europe | 0-2
P beefmince:80 chicken:100 whitebeans:120 lentils:120 mozzarella:45 plantmince:80 redlentils:45
C bread:75 pasta:35 ciabatta:70
= oil:7 onion:60 carrot:60 cannedtomato:250 cream:18?
s garlic:1 italian:.75 stock:1.5
f basil:.5
- !cut P onion carrot
- !cook P
- !aroma onion
- Add {carrot+cannedtomato} and 250 ml water per person, and simmer until {carrot} is soft. || Voeg {carrot+cannedtomato} en 250 ml water per persoon toe en laat koken tot {carrot} zacht is. @18
- Stir in {cream}. || Roer {cream} erdoor.
- !boil C
- Serve with {C}. || Serveer met {C}.

# lentilsoup | Lentil soup with {V} and {P} | Linzensoep met {V} en {P} | 40 | hob | mideast | 0-2
V spinach:100 carrot:110 kale:70 pumpkin:140 celery:80
P chicken:80 smokedsausage:55 feta:25 bacon:30 chickpeas:60 lamb:80
C bread:55 pita:50 naan:50
= redlentils:55 oil:7 onion:60 tomatopaste:12
s garlic:1 cumin:.75 paprika:.5 stock:1.5
f lemon:.25 mint:.5
- !cut redlentils V onion P
- !cook P
- !aroma onion
- Add {tomatopaste+redlentils} and 400 ml water per person, and simmer until the lentils fall apart. || Voeg {tomatopaste+redlentils} en 400 ml water per persoon toe en laat koken tot de linzen uit elkaar vallen. @18
- !into V
- !boil C
- Serve the soup with {P+C}. || Serveer de soep met {P+C}.

# chickensoup | Hearty {C} soup with {P} and {V} | Maaltijdsoep met {C}, {P} en {V} | 30 | hob | europe | 0-1
P chicken:120 thigh:120 turkey:120 tofu:130 egg:110 chickpeas:120
V leek:120 carrot:110 peas:90 spinach:90 celery:80
C eggnoodles:45 rice:40 pasta:45
= oil:5 onion:50 
s garlic:1 ginger:.5 bay:.5 stock:2 thyme:.25
f parsley:.5 lemon:.25
- !cut V onion
- !aroma onion
- Add 400 ml water per person and bring to the boil. || Voeg 400 ml water per persoon toe en breng aan de kook.
- !poach P
- !into V
- !boil C
- Divide {C} over bowls and ladle the soup over it. || Verdeel {C} over kommen en schep de soep erover.

# omelette | Omelette with {V} and {P} | Omelet met {V} en {P} | 15 | hob | europe | 0-2
V spinach:80 mushrooms:100 pepper:90 courgette:100 cherrytomato:90 asparagus:90 leek:80
P feta:25 ham:50 smokedsalmon:50 gouda:20 goatcheese:25 cottage:90 bacon:25 smokedchicken:60
C bread:75 ciabatta:65
= egg:140 oil:6 springonion:15?
s 
f chives:.5
- !cut V springonion P
- !cook P
- !veg V springonion
- Beat {egg} with a splash of water, pour it into the pan and cook over low heat until just set. || Klop {egg} los met een scheutje water, schenk in de pan en laat op laag vuur net stollen. @4
- Add {P} and fold the omelette over. || Voeg {P} toe en vouw de omelet dubbel.
- !boil C
- Serve with {C}. || Serveer met {C}.

# frittata | Oven frittata with {V} and {P} | Frittata uit de oven met {V} en {P} | 40 | oven hob | italy | 0-1
V broccoli:110 courgette:120 spinach:100 pepper:110 peas:80 asparagus:100
P feta:28 ham:55 smokedsalmon:55 goatcheese:28 chorizo:22 mozzarella:35
C potatoes:150 sweetpotato:140 bread:70
= egg:140 milk:35 oil:6 redonion:35
s oregano:.5 garlic:.5
f basil:.5
- !oven 190
- !boil C
- !cut V redonion P
- !cook P
- !veg V redonion
- Beat {egg} with {milk+s}. || Klop {egg} los met {milk+s}.
- Spread {V+P} over a greased oven dish, pour the egg over it and bake until set. || Verdeel {V+P} over een ingevette ovenschaal, schenk het ei erover en bak tot het gestold is. @20
- Serve with {C}. || Serveer met {C}.

# quichefilo | Filo quiche with {V} and {P} | Filoquiche met {V} en {P} | 50 | oven hob | europe | 0-0
V spinach:120 leek:120 broccoli:120 mushrooms:120 courgette:120
P goatcheese:35 smokedsalmon:65 bacon:30 feta:35 ham:65 smokedchicken:75
C filo:50
= egg:110 cottage:80 oil:7 onion:40
s nutmeg:1 thyme:.25
- !oven 190
- !cut V onion P
- !cook P
- !veg V onion
- Line a baking tin with {C}, brushing each sheet with a little of {oil}. || Bekleed een bakvorm met {C} en bestrijk elk vel met wat van {oil}.
- Beat {egg} with {cottage+s}. Mix with {V+P} and pour it into the tin. || Klop {egg} los met {cottage+s}. Meng met {V+P} en schenk in de vorm.
- Bake until set and golden. || Bak tot de vulling gestold en goudbruin is. @30

# wraplunch | Wrap with {P} and {V} | Wrap met {P} en {V} | 15 | hob | world | 0-1
P cold
V cucumber:70 tomato:70 pepper:60 carrot:60 rocket:25 beetroot:70
C wraps:85
= creamcheese:22 lettuce:20 avocado:35?
f lemon:.25
- !cut V avocado
- !cook P
- !boil C
- Spread {creamcheese} over {C}. Add {lettuce+P+V+avocado} and roll up tightly. || Bestrijk {C} met {creamcheese}. Beleg met {lettuce+P+V+avocado} en rol stevig op.

# sandwich | Toasted sandwich with {P} and {X} | Geroosterd brood met {P} en {X} | 10 | hob | world | 0-1
P smokedchicken:80 tuna:85 smokedsalmon:70 egg:110 ham:70 mackerel:60 halloumi:55 cottage:120
X avocado:50 hummus:40 creamcheese:20 pesto:14
C bread:90 ciabatta:85 pita:80
= tomato:70 rocket:15 cucumber:40?
f lemon:.25
- !cut X tomato cucumber
- !cook P
- !boil C
- Spread {X} over {C}. Top with {tomato+cucumber+rocket+P}. || Verdeel {X} over {C}. Beleg met {tomato+cucumber+rocket+P}.

# tunamelt | Open melt with {P} | Tosti uit de oven met {P} | 20 | oven | america | 0-1
P tuna:100 smokedchicken:90 ham:80 mackerel:70 kidney:110 egg:80
V tomato:80 sweetcorn:50 redonion:30 pepper:60
C bread:95 ciabatta:90
= gouda:28 mayo:9 greekyoghurt:20 
s paprika:.25
f chives:.5
- !oven 210
- !cut P V
- Mix {P} with {mayo+greekyoghurt+V+s}. || Meng {P} met {mayo+greekyoghurt+V+s}.
- Spread over {C}, top with {gouda} and bake until the cheese bubbles. || Verdeel over {C}, strooi {gouda} erop en bak tot de kaas bubbelt. @10

# overnightoats | Overnight oats with {F} and {N} | Overnight oats met {F} en {N} | 10 | | sweet | 0-0
F berries
N crunch peanutbutter:15
D yoghurt:120 skyr:120 greekyoghurt:110 soyyoghurt:120
= oats:50 milk:120 chia:8? honey:5? whey:12?
s cinnamon:.25 vanilla:.25
- Stir {oats+chia+whey} with {milk}, {D+s}. || Roer {oats+chia+whey} door {milk}, {D+s}.
- Leave in the fridge overnight, or for at least two hours. || Zet een nacht in de koelkast, of minstens twee uur.
- !cut F N
- Top with {F+N+honey}. || Maak af met {F+N+honey}.

# porridge | Porridge with {F} and {N} | Havermoutpap met {F} en {N} | 10 | hob | sweet | 0-0
F berries
N crunch peanutbutter:15
M milk:250 soymilk:250
= oats:55 honey:5? whey:15? raisins:10?
s cinnamon:.5
- Bring {M} to a gentle boil with {oats+raisins+s}, and stir until creamy. || Breng {M} zachtjes aan de kook met {oats+raisins+s} en roer tot het romig is. @6
- Take the pan off the heat and stir in {whey}. || Haal de pan van het vuur en roer {whey} erdoor.
- !cut F N
- Top with {F+N+honey}. || Maak af met {F+N+honey}.

# yoghurtbowl | {D} with {F}, {N} and granola | {D} met {F}, {N} en granola | 5 | | sweet | 0-0
D creamy
F berries
N crunch
= granola:35 honey:5?
s cinnamon:.25
- !cut F N
- Spoon {D} into a bowl. Top with {F+granola+N+honey+s}. || Schep {D} in een kom. Verdeel {F+granola+N+honey+s} erover.

# pancakes | Oat pancakes with {F} and {D} | Havermoutpannenkoekjes met {F} en {D} | 20 | hob | sweet | 0-0
F berries
D quark:120 skyr:120 greekyoghurt:100 soyyoghurt:120
= oats:50 egg:80 milk:50 butter:6 maple:8? whey:12?
s cinnamon:.25 bakingpowder:.5
- Blend or mash {oats+egg+milk+whey} with {s} into a batter and leave to rest. || Mix of prak {oats+egg+milk+whey} met {s} tot een beslag en laat rusten. @5
- !cut F
- Fry small pancakes in {butter}, two minutes on each side. || Bak kleine pannenkoekjes in {butter}, twee minuten per kant. @8
- Top with {D+F+maple}. || Maak af met {D+F+maple}.

# frenchtoast | French toast with {F} and {D} | Wentelteefjes met {F} en {D} | 15 | hob | sweet | 0-0
F berries
D quark:120 skyr:120 greekyoghurt:100 ricotta:60
= bread:90 egg:80 milk:60 butter:7 honey:6?
s cinnamon:.5 vanilla:.25
- Beat {egg} with {milk+s}, and soak {bread} in it. || Klop {egg} los met {milk+s} en week {bread} hierin. @3
- Fry in {butter} until golden on both sides. || Bak in {butter} aan beide kanten goudbruin. @6
- !cut F
- Top with {D+F+honey}. || Maak af met {D+F+honey}.

# smoothiebowl | Smoothie bowl with {F} and {N} | Smoothiebowl met {F} en {N} | 10 | blender | sweet | 0-0
F blueberries:120 strawberries:130 raspberries:120 mango:130 pineapple:130
D skyr:170 yoghurt:170 greekyoghurt:150 soyyoghurt:170
N almonds:12 pumpkinseeds:12 cashews:12 peanutbutter:14
= banana:70 oats:20 whey:15? chia:6?
- !cut F banana N
- Blend {D+F+banana+whey} until thick and smooth. || Mix {D+F+banana+whey} dik en glad.
- Pour into a bowl and top with {oats+N+chia}. || Schenk in een kom en maak af met {oats+N+chia}.

# bakedoats | Baked oats with {F} and {N} | Gebakken havermout met {F} en {N} | 35 | oven | sweet | 0-0
F blueberries:90 banana:100 apple:110 pear:110 raspberries:90 strawberries:100
N crunch
M milk:120 soymilk:120
= oats:55 egg:50 quark:80 honey:7? cocoa:5?
s cinnamon:.5 bakingpowder:.5
- !oven 180
- !cut F N
- Mix {oats+M+egg+cocoa+s} in a bowl. Fold in {F} and spoon into an oven dish. || Meng {oats+M+egg+cocoa+s} in een kom. Schep {F} erdoor en doe in een ovenschaal.
- Scatter {N} on top and bake until set. || Strooi {N} erover en bak tot het gestold is. @25
- Serve with {quark+honey}. || Serveer met {quark+honey}.

# cottagebowl | Cottage cheese with {F} and {N} | Hüttenkäse met {F} en {N} | 5 | | sweet | 0-0
F berries
N crunch
C granola:30 oats:30
= cottage:200 honey:5?
s cinnamon:.25
- !cut F N
- Spoon {cottage} into a bowl. Top with {F+C+N+honey+s}. || Schep {cottage} in een kom. Verdeel {F+C+N+honey+s} erover.

# scrambled | Scrambled eggs with {P} and {V} on toast | Roerei met {P} en {V} op toast | 15 | hob | europe | 0-1
P smokedsalmon:60 ham:55 cottage:90 feta:25 smokedchicken:60 bacon:25 tofu:80
V spinach:80 mushrooms:90 cherrytomato:90 asparagus:90 pepper:80
C bread:85 ciabatta:75
= egg:120 butter:7
f chives:.5
- !cut V P
- !cook P
- !veg V
- Beat {egg}, pour it into the pan and stir over low heat until creamy. || Klop {egg} los, schenk in de pan en roer op laag vuur tot het romig is. @3
- !boil C
- Spoon the egg and {P+V} onto {C}. || Schep het ei en {P+V} op {C}.
`;

/** Small dishes that go with a main one, for elaborate meals. The kitchen says which mains they suit. */
export const SIDES = `
# cucumbersalad | sesame cucumber salad | komkommersalade met sesam | 5 | | asia | 0-0
= cucumber:120 radish:40 sesameoil:4 sugar:3 sesame:4
s ricevinegar:1 ginger:.5
- !cut cucumber radish
- For the side salad, toss {cucumber+radish} with {sesameoil+sugar+s}. Scatter {sesame} on top. || Schep voor de salade {cucumber+radish} om met {sesameoil+sugar+s}. Strooi {sesame} erover.

# quickpickle | quick pickled carrot and mango | snel ingelegde wortel met mango | 5 | | asia | 0-0
= carrot:70 mango:70 redonion:20 sugar:3 cashews:8
s ricevinegar:2 lime:.25
- !cut carrot mango redonion cashews
- For the side, mix {carrot+mango+redonion} with {sugar+s}, and leave to stand. Scatter {cashews} on top. || Meng voor erbij {carrot+mango+redonion} met {sugar+s} en laat intrekken. Strooi {cashews} erover. @10

# raita | cucumber raita | komkommerraita | 5 | | india | 0-0
= yoghurt:80 cucumber:60 tomato:50 redonion:20
s cumin:.25 mint:.5 lemon:.25
- !cut cucumber tomato redonion
- For the raita, stir {yoghurt+cucumber+tomato+redonion} with {s} and a pinch of salt. || Roer voor de raita {yoghurt+cucumber+tomato+redonion} met {s} en een snufje zout.

# kachumber | chickpea and mango salad | salade van kikkererwten en mango | 5 | | india | 0-0
= chickpeas:50 mango:60 cucumber:60 redonion:20
s lime:.25 mint:.5 cumin:.25
- !cut chickpeas mango cucumber redonion
- For the side salad, toss {chickpeas+mango+cucumber+redonion} with {s}. || Schep voor de salade {chickpeas+mango+cucumber+redonion} om met {s}.

# guacamole | guacamole and corn salsa | guacamole en maissalsa | 10 | | mexico america | 0-0
= avocado:50 cherrytomato:60 sweetcorn:40 redonion:20
s lime:.5 coriander:.5 garlic:.5
- !cut cherrytomato sweetcorn redonion
- For the side, mash {avocado} and stir in {cherrytomato+sweetcorn+redonion} with {s}. || Prak voor erbij {avocado} en roer {cherrytomato+sweetcorn+redonion} met {s} erdoor.

# slaw | crisp slaw | frisse koolsla | 10 | | mexico america dutch europe | 0-0
= whitecabbage:70 carrot:40 apple:40 greekyoghurt:30 mustard:4
s winevinegar:.5 dill:.5
- !cut whitecabbage carrot apple
- For the slaw, stir {greekyoghurt+mustard} with {s} and toss with {whitecabbage+carrot+apple}. || Roer voor de koolsla {greekyoghurt+mustard} met {s} en schep om met {whitecabbage+carrot+apple}.

# greensalad | green salad with walnuts | groene salade met walnoten | 5 | | italy europe dutch spain world | 0-0
= lettuce:40 cucumber:50 radish:25 walnuts:8 evoo:4 mustard:3
s winevinegar:.5 chives:.5
- !cut cucumber radish walnuts
- For the side salad, stir {evoo+mustard} with {s}. Toss with {lettuce+cucumber+radish+walnuts}. || Roer voor de salade {evoo+mustard} met {s}. Schep om met {lettuce+cucumber+radish+walnuts}.

# tomatosalad | tomato salad with olives | tomatensalade met olijven | 5 | | italy greece spain mideast world | 0-0
= tomato:100 redonion:20 olives:12 evoo:4 capers:5
s balsamic:.5 basil:.5
- !cut tomato redonion
- For the side salad, toss {tomato+redonion+olives+capers} with {evoo+s}. || Schep voor de salade {tomato+redonion+olives+capers} om met {evoo+s}.

# yoghurtdip | herby yoghurt with cucumber and seeds | kruidenyoghurt met komkommer en pitten | 5 | | greece mideast | 0-0
= greekyoghurt:60 cucumber:60 pumpkinseeds:8 evoo:3 raisins:8
s dill:.5 mint:.5 sumac:.25
- !cut cucumber
- For the dip, stir {greekyoghurt+cucumber+raisins} with {s}. Finish with {evoo+pumpkinseeds}. || Roer voor de dip {greekyoghurt+cucumber+raisins} met {s}. Maak af met {evoo+pumpkinseeds}.
`;
