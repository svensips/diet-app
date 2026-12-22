/**
 * Every food the recipes can use. One line each:
 * id | English | Dutch | carbs without fibre, fat, protein per 100 g | groups and allergens | class | cut | minutes in a pan | minutes in the oven | source
 * "chicken breast~chicken" is the full name and the short one used in titles.
 * The source is the number in the USDA National Nutrient Database SR28, which is in the public domain.
 * A dash means a typical value from product labels.
 */
export const FOOD_TABLE = `
chicken|chicken breast~chicken|kipfilet~kip|0 2.6 22.5|meat poultry|meat|dice|8|20|05062
thigh|chicken thighs, boneless~chicken thighs|kippendijfilet~kippendij|0 8 19|meat poultry|meat|dice|12|25|-
turkey|turkey breast~turkey|kalkoenfilet~kalkoen|0.1 1.5 23.7|meat poultry|meat|dice|8|20|05219
beefstrips|beef steak strips~beef|biefstukreepjes~biefstuk|0 4.6 21.9|meat beef|meat|-|4|10|23625
stewbeef|stewing beef~beef|runderstoofvlees~rundvlees|0 7 21|meat beef|stew|dice|8|-|23074
porkfillet|pork tenderloin~pork|varkenshaas~varkenshaas|0 2.2 20.9|meat pork|meat|slice|7|18|10060
porkshoulder|pork shoulder~pork|varkensschouder~varkensvlees|0.2 11.1 17.2|meat pork|stew|dice|10|-|10953
lamb|lamb leg, diced~lamb|lamsbout in blokjes~lam|0 6.1 20.6|meat|stew|-|8|-|17308
beefmince|lean beef mince~beef mince|mager rundergehakt~rundergehakt|0 10 20|meat beef mince|mince|-|8|-|23562
porkmince|pork mince~pork mince|varkensgehakt~varkensgehakt|0.4 16 18|meat pork mince|mince|-|8|-|10972
turkeymince|turkey mince~turkey mince|kalkoengehakt~kalkoengehakt|0 8.3 18.7|meat poultry mince|mince|-|8|-|05665
plantmince|plant-based mince~plant-based mince|vegetarisch gehakt~vegetarisch gehakt|6 5 17|soy gluten mince|mince|-|6|-|-
ham|cooked ham~ham|gekookte ham~ham|1 4 19|meat pork|cured|strip|2|5|-
bacon|bacon strips~bacon|spekreepjes~spek|1 35 14|meat pork|cured|-|6|12|-
chorizo|chorizo~chorizo|chorizo~chorizo|1.9 38.3 24.1|meat pork|cured|slice|4|10|07019
smokedsausage|smoked sausage~smoked sausage|rookworst~rookworst|1.9 27.6 13.3|meat pork|cured|slice|4|15|07077
smokedchicken|smoked chicken~smoked chicken|gerookte kipfilet~gerookte kip|1 2.5 23|meat poultry|cured|strip|2|5|-
cod|cod fillet~cod|kabeljauwfilet~kabeljauw|0 0.7 17.8|fish|white|pat|7|14|15015
pollock|pollock fillet~pollock|koolvisfilet~koolvis|0 1 19.4|fish|white|pat|6|13|15065
tilapia|tilapia fillet~tilapia|tilapiafilet~tilapia|0 1.7 20.1|fish|white|pat|6|13|15261
salmon|salmon fillet~salmon|zalmfilet~zalm|0 13.4 20.4|fish|oily|pat|8|14|15236
trout|trout fillet~trout|forelfilet~forel|0 6.2 19.9|fish|oily|pat|7|13|15240
smokedsalmon|smoked salmon~smoked salmon|gerookte zalm~gerookte zalm|0 4.3 18.3|fish|tinned|strip|1|-|15077
mackerel|smoked mackerel~smoked mackerel|gerookte makreel~makreel|0 25 19|fish|tinned|flake|2|-|-
tuna|canned tuna (drained weight)~tuna|tonijn uit blik (uitlekgewicht)~tonijn|0 0.8 25.5|fish|tinned|flake|2|-|15184
prawns|peeled prawns~prawns|gepelde garnalen~garnalen|0 0.5 20.1|shellfish|shell|pat|4|8|15270
mussels|mussel meat~mussels|mosselvlees~mosselen|3.7 2.2 11.9|shellfish|shell|-|4|-|15164
tofu|firm tofu~tofu|stevige tofu~tofu|0.5 8.7 17.3|soy|plant|dice|9|22|16426
tempeh|tempeh~tempeh|tempeh~tempeh|7.6 10.8 20.3|soy|plant|slice|8|18|16114
seitan|seitan~seitan|seitan~seitan|6 2 24|gluten soy|plant|strip|6|14|-
halloumi|halloumi~halloumi|halloumi~halloumi|2 25 22|milk cheese|plant|slice|5|12|-
paneer|paneer~paneer|paneer~paneer|3 23 19|milk cheese|plant|dice|6|15|-
egg|eggs~egg|eieren~ei|0.7 9.5 12.6|egg|egg|-|5|-|01123
chickpeas|canned chickpeas (drained weight)~chickpeas|kikkererwten uit blik (uitlekgewicht)~kikkererwten|16.1 2.8 7|legume|legume|drain|6|25|16358
kidney|canned kidney beans (drained weight)~kidney beans|kidneybonen uit blik (uitlekgewicht)~kidneybonen|14.8 0.9 8.1|legume|legume|drain|5|20|16335
blackbeans|canned black beans (drained weight)~black beans|zwarte bonen uit blik (uitlekgewicht)~zwarte bonen|15 0.5 8.9|legume|legume|drain|5|20|16315
whitebeans|canned white beans (drained weight)~white beans|witte bonen uit blik (uitlekgewicht)~witte bonen|15.4 0.6 9|legume|legume|drain|5|20|16346
lentils|canned lentils (drained weight)~lentils|linzen uit blik (uitlekgewicht)~linzen|12.2 0.4 9|legume|legume|drain|5|20|16070
redlentils|dried red lentils~red lentils|gedroogde rode linzen~rode linzen|52.3 2.2 23.9|legume|legume|rinse|18|-|16144
edamame|shelled edamame~edamame|sojaboontjes (edamame)~edamame|3.7 5.2 11.9|soy legume|legume|-|4|-|11212
rice|uncooked white rice~rice|ongekookte witte rijst~rijst|78.7 0.7 7.1||carb|boil|12|-|20444
basmati|uncooked basmati rice~basmati rice|ongekookte basmatirijst~basmatirijst|78 0.8 8||carb|boil|11|-|-
brownrice|uncooked brown rice~brown rice|ongekookte zilvervliesrijst~zilvervliesrijst|72.7 3.2 7.5||carb|boil|25|-|20036
risotto|uncooked risotto rice~risotto|ongekookte risottorijst~risotto|79.2 0.5 6.5||carb|-|18|-|20452
pasta|uncooked pasta~pasta|ongekookte pasta~pasta|71.5 1.5 13|gluten|carb|boil|10|-|20420
wholepasta|uncooked wholewheat pasta~wholewheat pasta|ongekookte volkorenpasta~volkorenpasta|64.2 2.9 13.9|gluten|carb|boil|11|-|20124
eggnoodles|uncooked egg noodles~egg noodles|ongekookte eiermie~mie|68 4.4 14.2|gluten egg|carb|boil|5|-|20409
ricenoodles|uncooked rice noodles~rice noodles|ongekookte rijstnoedels~rijstnoedels|78.6 0.6 6||carb|soak|6|-|20133
glassnoodles|uncooked glass noodles~glass noodles|ongekookte glasnoedels~glasnoedels|85.6 0.1 0.2||carb|soak|5|-|16082
quinoa|uncooked quinoa~quinoa|ongekookte quinoa~quinoa|57.2 6.1 14.1||carb|boil|14|-|20035
couscous|uncooked couscous~couscous|ongekookte couscous~couscous|72.4 0.6 12.8|gluten|carb|soak|5|-|20028
bulgur|uncooked bulgur~bulgur|ongekookte bulgur~bulgur|63.4 1.3 12.3|gluten|carb|boil|12|-|20012
potatoes|waxy potatoes~potatoes|vastkokende aardappelen~aardappelen|15.4 0.1 2||carb|potato|15|35|11352
sweetpotato|sweet potato~sweet potato|zoete aardappel~zoete aardappel|17.1 0.1 1.6||carb|potato|12|30|11507
gnocchi|potato gnocchi~gnocchi|aardappelgnocchi~gnocchi|33 0.5 4|gluten|carb|boil|3|-|-
wraps|tortilla wraps~wraps|tortillawraps~wraps|46.9 7.6 8|gluten|carb|warm|-|-|18970
corntortilla|corn tortillas~corn tortillas|maistortilla’s~maistortilla’s|38.3 2.9 5.7||carb|warm|-|-|18363
pita|pita bread~pita|pitabroodjes~pita|53.5 1.2 9.1|gluten|carb|warm|-|-|18041
naan|naan bread~naan|naanbrood~naan|48.2 5.7 9.6|gluten milk|carb|warm|-|-|28307
bread|wholemeal bread~wholemeal bread|volkorenbrood~volkorenbrood|36.7 3.5 12.4|gluten|carb|toast|-|-|18075
ciabatta|ciabatta~ciabatta|ciabatta~ciabatta|49.7 2.4 10.8|gluten|carb|toast|-|-|18029
buns|burger buns~bun|hamburgerbroodjes~broodje|48.3 3.9 9.8|gluten|carb|toast|-|-|18350
oats|rolled oats~oats|havermout~havermout|57.6 6.5 13.2|gluten|carb|-|5|-|08120
granola|granola~granola|granola~granola|60 14 9|gluten nuts|carb|-|-|-|-
flour|wheat flour~flour|tarwebloem~bloem|73.6 1 10.3|gluten|carb|-|-|-|20481
polenta|uncooked polenta~polenta|ongekookte polenta~polenta|75.5 1.8 7.1||carb|-|8|-|20422
filo|filo pastry~filo pastry|filodeeg~filodeeg|50.7 6 7.1|gluten|carb|-|-|-|18338
pizzabase|pizza dough~pizza dough|pizzadeeg~pizzadeeg|48 4 8|gluten|carb|-|-|-|-
sweetcorn|sweetcorn (drained weight)~sweetcorn|mais uit blik (uitlekgewicht)~mais|12.3 1.2 2.3|vegetable|veg|drain|4|15|11172
broccoli|broccoli~broccoli|broccoli~broccoli|4 0.4 2.8|vegetable|veg|floret|6|18|11090
cauliflower|cauliflower~cauliflower|bloemkool~bloemkool|3 0.3 1.9|vegetable|veg|floret|8|22|11135
pepper|red pepper~pepper|rode paprika~paprika|3.9 0.3 1|vegetable|veg|strip|5|20|11821
tomato|tomatoes~tomato|tomaten~tomaat|2.7 0.2 0.9|vegetable|veg|dice1|4|15|11529
cherrytomato|cherry tomatoes~cherry tomatoes|cherrytomaten~cherrytomaten|2.7 0.2 0.9|vegetable|veg|halve|4|15|11529
cannedtomato|canned chopped tomatoes~tomato|tomatenblokjes uit blik~tomaat|1.6 0.2 0.8|vegetable|base|-|10|-|11531
passata|passata~tomato|gezeefde tomaten~tomaat|7.1 0.2 1.6|vegetable|base|-|10|-|11888
spinach|spinach~spinach|spinazie~spinazie|1.4 0.4 2.9|vegetable|veg|wash|2|5|11457
kale|kale~kale|boerenkool~boerenkool|5.2 0.9 4.3|vegetable|veg|shred|6|10|11233
carrot|carrots~carrot|wortels~wortel|6.8 0.2 0.9|vegetable|veg|sliceveg|7|25|11124
courgette|courgette~courgette|courgette~courgette|2.1 0.3 1.2|vegetable|veg|sliceveg|5|18|11477
aubergine|aubergine~aubergine|aubergine~aubergine|2.9 0.2 1|vegetable|veg|dice2|10|25|11209
onion|onion~onion|ui~ui|7.6 0.1 1.1|vegetable|veg|ring|5|20|11282
redonion|red onion~red onion|rode ui~rode ui|7.6 0.1 1.1|vegetable|veg|ring|5|20|11282
springonion|spring onions~spring onion|bosui~bosui|4.7 0.2 1.8|vegetable|veg|ringthin|2|-|11291
leek|leek~leek|prei~prei|12.3 0.3 1.5|vegetable|veg|ringthin|6|18|11246
mushrooms|mushrooms~mushrooms|champignons~champignons|2.3 0.3 3.1|vegetable|veg|sliceveg|7|18|11260
shiitake|shiitake~shiitake|shiitake~shiitake|4.3 0.5 2.2|vegetable|veg|sliceveg|6|15|11238
greenbeans|green beans~green beans|sperziebonen~sperziebonen|4.3 0.2 1.8|vegetable|veg|trim|8|20|11052
sugarsnaps|sugar snaps~sugar snaps|sugarsnaps~sugarsnaps|4.9 0.2 2.8|vegetable|veg|-|4|-|11300
peas|frozen peas~peas|doperwten uit de vriezer~doperwten|9.1 0.4 5.2|vegetable legume|veg|-|4|-|11312
paksoi|pak choi~pak choi|paksoi~paksoi|1.2 0.2 1.5|vegetable|veg|shred|4|-|11116
chinesecabbage|Chinese leaf~Chinese leaf|Chinese kool~Chinese kool|2 0.2 1.2|vegetable|veg|shred|4|-|11119
whitecabbage|pointed cabbage~cabbage|spitskool~spitskool|3.3 0.1 1.3|vegetable|veg|shred|6|20|11109
redcabbage|red cabbage~red cabbage|rode kool~rode kool|5.3 0.2 1.4|vegetable|veg|shred|8|-|11112
sprouts|Brussels sprouts~sprouts|spruitjes~spruitjes|5.1 0.3 3.4|vegetable|veg|halve|10|22|11098
asparagus|green asparagus~asparagus|groene asperges~asperges|1.8 0.1 2.2|vegetable|veg|trim|6|14|11011
fennel|fennel~fennel|venkel~venkel|4.2 0.2 1.2|vegetable|veg|sliceveg|8|25|11957
celery|celery~celery|bleekselderij~bleekselderij|1.4 0.2 0.7|vegetable|veg|sliceveg|7|-|11143
pumpkin|butternut squash~squash|flespompoen~pompoen|9.7 0.1 1|vegetable|veg|dice2|12|28|11485
beetroot|cooked beetroot~beetroot|gekookte bieten~biet|8 0.2 1.7|vegetable|veg|dice1|4|15|11081
cucumber|cucumber~cucumber|komkommer~komkommer|3.1 0.1 0.7|vegetable|raw|dice1|-|-|11205
lettuce|mixed salad leaves~salad|gemengde sla~sla|1.6 0.1 1.4|vegetable|raw|-|-|-|11253
rocket|rocket~rocket|rucola~rucola|2 0.7 2.6|vegetable|raw|-|-|-|11959
beansprouts|bean sprouts~bean sprouts|taugé~taugé|4.1 0.2 3|vegetable|veg|-|2|-|11043
radish|radishes~radish|radijs~radijs|1.8 0.1 0.7|vegetable|raw|ringthin|-|-|11429
sundried|sun-dried tomatoes in oil~sun-dried tomato|zongedroogde tomaten in olie~zongedroogde tomaat|17.5 14.1 5.1|vegetable|sauce|chop|2|-|11956
olives|black olives~olives|zwarte olijven~olijven|3.1 10.7 0.8||sauce|-|2|-|09193
capers|capers~capers|kappertjes~kappertjes|1.7 0.9 2.4||taste|-|-|-|02054
avocado|avocado~avocado|avocado~avocado|1.8 14.7 2||fat|dice1|-|-|09037
apple|apple~apple|appel~appel|11.4 0.2 0.3|fruit|fruit|dice1|5|20|09003
banana|banana~banana|banaan~banaan|20.2 0.3 1.1|fruit|fruit|sliceveg|3|-|09040
blueberries|blueberries~blueberries|blauwe bessen~blauwe bessen|12.1 0.3 0.7|fruit|fruit|-|3|-|09050
strawberries|strawberries~strawberries|aardbeien~aardbeien|5.7 0.3 0.7|fruit|fruit|halve|3|-|09316
raspberries|raspberries~raspberries|frambozen~frambozen|5.4 0.7 1.2|fruit|fruit|-|2|-|09302
mango|mango~mango|mango~mango|13.4 0.4 0.8|fruit|fruit|dice1|3|-|09176
pineapple|pineapple~pineapple|ananas~ananas|11.7 0.1 0.5|fruit|fruit|dice1|4|12|09266
orange|orange~orange|sinaasappel~sinaasappel|9.3 0.1 0.9|fruit|fruit|segment|-|-|09200
pear|pear~pear|peer~peer|11.9 0.2 0.4|fruit|fruit|dice1|5|18|09412
raisins|raisins~raisins|rozijnen~rozijnen|75.5 0.5 3.1|fruit|sauce|-|-|-|09298
dates|dates~dates|dadels~dadels|68.3 0.1 1.8|fruit|sauce|chop|-|-|09421
oil|olive oil~olive oil|olijfolie~olijfolie|0 100 0||fat|-|-|-|04053
evoo|extra virgin olive oil~olive oil|extra vierge olijfolie~olijfolie|0 100 0||fat|-|-|-|04053
sunoil|sunflower oil~sunflower oil|zonnebloemolie~zonnebloemolie|0 100 0||fat|-|-|-|04506
sesameoil|sesame oil~sesame oil|sesamolie~sesamolie|0 100 0|sesame|fat|-|-|-|04058
butter|butter~butter|roomboter~boter|0 81 0.9|milk|fat|-|-|-|-
coconutmilk|coconut milk~coconut|kokosmelk~kokos|2.8 21.3 2||fat|-|-|-|12118
cream|cooking cream~cream|kookroom~room|2.8 19.1 3|milk|fat|-|-|-|01050
cremefraiche|crème fraîche~crème fraîche|crème fraîche~crème fraîche|3 30 2.4|milk|fat|-|-|-|-
mayo|mayonnaise~mayonnaise|mayonaise~mayonaise|0.6 74.8 1|egg|fat|-|-|-|04025
peanutbutter|peanut butter~peanut butter|pindakaas~pindakaas|15 51 24|peanut|fat|-|-|-|-
tahini|tahini~tahini|tahin~tahin|11.9 53.8 17|sesame|fat|-|-|-|12166
pesto|green pesto~pesto|groene pesto~pesto|5 45 5|milk nuts rennet|fat|-|-|-|-
almonds|almonds~almonds|amandelen~amandelen|9.1 49.9 21.1|nuts|nuts|choprough|-|-|12061
walnuts|walnuts~walnuts|walnoten~walnoten|7 65.2 15.2|nuts|nuts|choprough|-|-|12155
cashews|cashews~cashews|cashewnoten~cashewnoten|26.9 43.9 18.2|nuts|nuts|choprough|-|-|12087
pinenuts|pine nuts~pine nuts|pijnboompitten~pijnboompitten|9.4 68.4 13.7|nuts|nuts|-|-|-|12147
peanuts|unsalted peanuts~peanuts|ongezouten pinda’s~pinda’s|7.6 49.2 25.8|peanut|nuts|choprough|-|-|16087
sesame|sesame seeds~sesame|sesamzaad~sesam|11.6 49.7 17.7|sesame|nuts|-|-|-|12023
pumpkinseeds|pumpkin seeds~pumpkin seeds|pompoenpitten~pompoenpitten|4.7 49 30.2||nuts|-|-|-|12014
chia|chia seeds~chia|chiazaad~chia|7.7 30.7 16.5||nuts|-|-|-|12006
cottage|cottage cheese~cottage cheese|hüttenkäse~hüttenkäse|3.4 4.3 11.1|milk cheese|dairy|-|-|-|01012
yoghurt|low-fat yoghurt~yoghurt|magere yoghurt~yoghurt|7.7 0.2 5.7|milk|dairy|-|-|-|01118
greekyoghurt|Greek yoghurt~Greek yoghurt|Griekse yoghurt~Griekse yoghurt|4 5 9|milk|dairy|-|-|-|01293
quark|low-fat quark~quark|magere kwark~kwark|3.6 0.4 10.2|milk|dairy|-|-|-|01256
skyr|skyr~skyr|skyr~skyr|4 0.2 11|milk|dairy|-|-|-|-
soyyoghurt|soya yoghurt~soya yoghurt|sojayoghurt~sojayoghurt|2 2.3 4|soy|dairy|-|-|-|-
milk|semi-skimmed milk~milk|halfvolle melk~melk|4.8 2 3.3|milk|dairy|-|-|-|01174
soymilk|unsweetened soya milk~soya milk|ongezoete sojadrink~sojadrink|1.2 1.6 2.9|soy|dairy|-|-|-|16244
whey|whey protein powder~protein powder|wei-eiwitpoeder~eiwitpoeder|8 6 75|milk soy|dairy|-|-|-|-
creamcheese|cream cheese~cream cheese|roomkaas~roomkaas|5 30 6|milk cheese|cheese|-|-|-|-
ricotta|ricotta~ricotta|ricotta~ricotta|3 13 11.3|milk cheese|cheese|-|-|-|01036
mozzarella|mozzarella~mozzarella|mozzarella~mozzarella|2.2 22.4 22.2|milk cheese|cheese|tear|-|-|01026
feta|feta~feta|feta~feta|4.1 21.3 14.2|milk cheese|cheese|crumble|-|-|01019
goatcheese|soft goat’s cheese~goat’s cheese|zachte geitenkaas~geitenkaas|0 21.1 18.5|milk cheese|cheese|crumble|-|-|01159
gouda|grated mature cheese~cheese|geraspte oude kaas~kaas|2.2 27.4 24.9|milk cheese|cheese|-|-|-|01022
parmesan|grated Parmesan~Parmesan|geraspte Parmezaanse kaas~Parmezaanse kaas|3.2 25.8 35.8|milk cheese rennet|cheese|-|-|-|01033
bluecheese|blue cheese~blue cheese|blauwe kaas~blauwe kaas|2.3 28.7 21.4|milk cheese|cheese|crumble|-|-|01004
soysauce|soy sauce~soy sauce|sojasaus~sojasaus|4.1 0.6 8.1|soy gluten|taste|-|-|-|16123
tamari|tamari (gluten-free soy sauce)~tamari|tamari (glutenvrije sojasaus)~tamari|5 0.1 10.5|soy|taste|-|-|-|-
sweetsoy|sweet soy sauce~sweet soy sauce|ketjap manis~ketjap|55 0 3|soy gluten|taste|-|-|-|-
teriyaki|teriyaki sauce~teriyaki|teriyakisaus~teriyaki|15.5 0 5.9|soy gluten|taste|-|-|-|06189
hoisin|hoisin sauce~hoisin|hoisinsaus~hoisin|41.3 3.4 3.3|soy gluten sesame|taste|-|-|-|06175
oyster|oyster sauce~oyster sauce|oestersaus~oestersaus|10.6 0.2 1.4|shellfish soy gluten|taste|-|-|-|06176
fishsauce|fish sauce~fish sauce|vissaus~vissaus|3.6 0 5.1|fish|taste|-|-|-|06179
miso|miso paste~miso|misopasta~miso|20 6 12.8|soy gluten|taste|-|-|-|16112
redcurry|red curry paste~red curry|rode currypasta~rode curry|9 4 2.5|shellfish fish|taste|-|-|-|-
greencurry|green curry paste~green curry|groene currypasta~groene curry|9 4 2.5|shellfish fish|taste|-|-|-|-
tomatopaste|tomato purée~tomato purée|tomatenpuree~tomatenpuree|14.8 0.5 4.3||taste|-|-|-|11546
ketchup|tomato ketchup~ketchup|tomatenketchup~ketchup|27.1 0.1 1||taste|-|-|-|11935
mustard|mustard~mustard|mosterd~mosterd|1.8 3.3 3.7||taste|-|-|-|02046
honey|honey~honey|honing~honing|82.2 0 0.3|honey|taste|-|-|-|19296
maple|maple syrup~maple syrup|ahornsiroop~ahornsiroop|67 0.1 0||taste|-|-|-|19353
sugar|sugar~sugar|suiker~suiker|100 0 0||taste|-|-|-|19335
bbq|barbecue sauce~barbecue|barbecuesaus~barbecue|39.9 0.6 0.8||taste|-|-|-|06150
salsa|tomato salsa~salsa|tomatensalsa~salsa|4.7 0.2 1.5||taste|-|-|-|06164
hummus|hummus~hummus|hummus~hummus|9 18 7|sesame legume|sauce|-|-|-|-
cocoa|cocoa powder~cocoa|cacaopoeder~cacao|20.9 13.7 19.6||taste|-|-|-|19165
applesauce|unsweetened apple sauce~apple sauce|appelmoes zonder suiker~appelmoes|10.2 0.1 0.2|fruit|sauce|-|-|-|09019
breadcrumbs|breadcrumbs~breadcrumbs|paneermeel~paneermeel|67.5 5.3 13.3|gluten|taste|-|-|-|18079
cornstarch|cornflour~cornflour|maizena~maizena|90.4 0.1 0.3||taste|-|-|-|20027
`;
