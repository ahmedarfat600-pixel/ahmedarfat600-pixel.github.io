# -*- coding: utf-8 -*-
"""Expand word-image coverage (additive, honest).

- Creates NEW category illustration SVGs (simple locally-drawn pictograms,
  not photographs and not per-word images) if missing; existing SVGs are
  never overwritten.
- Adds words from foundation/wordbank.json, foundation-words-*.json,
  word-icons.json and foundation/lessons-next-batch.json that are not yet
  in manifest.json. No existing word entry is removed.
- Reclassifies existing "general" entries into a specific category when a
  keyword / part-of-speech rule matches; otherwise they stay "general".
- Rewrites manifest.json with exact counts (specific vs general fallback).
"""
import json, os, re, collections

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

# ---------------- new category illustrations (pictograms) ----------------
# name -> (gradient_from, gradient_to, drawing_svg_inner)
NEW_SVGS = {
 "health": ("#c92a2a", "#ff8787",
   '<circle cx="200" cy="128" r="72" fill="#ffffff" opacity=".92"/>'
   '<path d="M186 82h28v32h32v28h-32v32h-28v-32h-32v-28h32z" fill="#c92a2a"/>'
   '<polyline points="70,228 140,228 160,202 182,248 200,228 330,228" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
 "money": ("#2b8a3e", "#8ce99a",
   '<rect x="88" y="92" width="224" height="116" rx="14" fill="#ffffff" opacity=".92"/>'
   '<circle cx="200" cy="150" r="36" fill="none" stroke="#2b8a3e" stroke-width="8"/>'
   '<text x="200" y="166" text-anchor="middle" font-family="sans-serif" font-size="42" font-weight="700" fill="#2b8a3e">$</text>'
   '<circle cx="112" cy="116" r="12" fill="#2b8a3e" opacity=".45"/><circle cx="288" cy="184" r="12" fill="#2b8a3e" opacity=".45"/>'),
 "transport": ("#1971c2", "#74c0fc",
   '<rect x="86" y="70" width="228" height="128" rx="22" fill="#ffffff" opacity=".94"/>'
   '<rect x="104" y="90" width="52" height="44" rx="8" fill="#1971c2"/><rect x="168" y="90" width="52" height="44" rx="8" fill="#1971c2"/><rect x="232" y="90" width="52" height="44" rx="8" fill="#1971c2"/>'
   '<rect x="104" y="152" width="180" height="14" rx="7" fill="#1971c2" opacity=".55"/>'
   '<circle cx="136" cy="212" r="24" fill="#243b53"/><circle cx="264" cy="212" r="24" fill="#243b53"/>'
   '<circle cx="136" cy="212" r="10" fill="#ffffff"/><circle cx="264" cy="212" r="10" fill="#ffffff"/>'),
 "colors": ("#862e9c", "#da77f2",
   '<circle cx="140" cy="105" r="42" fill="#e03131"/><circle cx="215" cy="88" r="42" fill="#f08c00" opacity=".92"/>'
   '<circle cx="272" cy="140" r="42" fill="#2f9e44" opacity=".92"/><circle cx="205" cy="185" r="42" fill="#1971c2" opacity=".92"/>'
   '<circle cx="128" cy="178" r="42" fill="#f6c453" opacity=".94"/>'),
 "shapes": ("#0b7285", "#66d9e8",
   '<polygon points="128,66 178,152 78,152" fill="#ffffff" opacity=".94"/>'
   '<rect x="216" y="72" width="82" height="82" rx="8" fill="#ffe066"/>'
   '<circle cx="128" cy="205" r="38" fill="#ffa8a8"/>'
   '<polygon points="258,168 272,202 308,204 280,226 289,260 258,240 227,260 236,226 208,204 244,202" fill="#ffffff" opacity=".94"/>'),
 "numbers": ("#364fc7", "#91a7ff",
   '<text x="112" y="185" text-anchor="middle" font-family="sans-serif" font-size="118" font-weight="800" fill="#ffffff">1</text>'
   '<text x="205" y="185" text-anchor="middle" font-family="sans-serif" font-size="118" font-weight="800" fill="#ffe066">2</text>'
   '<text x="298" y="185" text-anchor="middle" font-family="sans-serif" font-size="118" font-weight="800" fill="#ffffff" opacity=".85">3</text>'),
 "science": ("#087f5b", "#63e6be",
   '<path d="M182 58h36v52l52 96a16 16 0 0 1-14 24h-112a16 16 0 0 1-14-24l52-96z" fill="#ffffff" opacity=".94"/>'
   '<path d="M158 168h84l28 52a10 10 0 0 1-9 15h-122a10 10 0 0 1-9-15z" fill="#12b886"/>'
   '<circle cx="186" cy="198" r="9" fill="#ffffff" opacity=".8"/><circle cx="218" cy="182" r="6" fill="#ffffff" opacity=".8"/><circle cx="206" cy="214" r="5" fill="#ffffff" opacity=".8"/>'),
 "art": ("#d6336c", "#faa2c1",
   '<path d="M200 62a78 78 0 1 0 40 140c-14 0-16-12-8-20 10-10 4-26-12-26h-20a78 78 0 0 1 0-94z" fill="#ffffff" opacity=".94"/>'
   '<circle cx="162" cy="112" r="15" fill="#e03131"/><circle cx="214" cy="96" r="15" fill="#f08c00"/>'
   '<circle cx="140" cy="162" r="15" fill="#1971c2"/><circle cx="196" cy="146" r="15" fill="#2f9e44"/>'),
 "history": ("#a61e4d", "#f783ac",
   '<polygon points="200,52 316,104 84,104" fill="#ffffff" opacity=".94"/>'
   '<rect x="104" y="118" width="24" height="86" fill="#ffffff" opacity=".94"/><rect x="152" y="118" width="24" height="86" fill="#ffffff" opacity=".94"/>'
   '<rect x="200" y="118" width="24" height="86" fill="#ffffff" opacity=".94"/><rect x="248" y="118" width="24" height="86" fill="#ffffff" opacity=".94"/>'
   '<rect x="84" y="212" width="232" height="18" rx="6" fill="#ffe066"/>'),
 "geography": ("#1864ab", "#74c0fc",
   '<circle cx="200" cy="142" r="84" fill="#a5d8ff"/>'
   '<path d="M132 104q34-26 62-6t-4 34q-34 14-52-2t-6-26zM214 160q40-12 58 14t-22 38q-38 4-48-20t12-32z" fill="#37b24d"/>'
   '<ellipse cx="200" cy="142" rx="38" ry="84" fill="none" stroke="#1864ab" stroke-width="4" opacity=".55"/>'
   '<line x1="116" y1="142" x2="284" y2="142" stroke="#1864ab" stroke-width="4" opacity=".55"/>'),
 "business": ("#5f3dc4", "#b197fc",
   '<rect x="92" y="104" width="216" height="122" rx="16" fill="#ffffff" opacity=".94"/>'
   '<path d="M158 104v-18a16 16 0 0 1 16-16h52a16 16 0 0 1 16 16v18" fill="none" stroke="#ffffff" stroke-width="16"/>'
   '<rect x="92" y="150" width="216" height="16" fill="#5f3dc4" opacity=".5"/>'
   '<rect x="182" y="142" width="36" height="32" rx="7" fill="#5f3dc4"/>'),
 "law": ("#343a40", "#adb5bd",
   '<line x1="200" y1="58" x2="200" y2="210" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>'
   '<line x1="104" y1="84" x2="296" y2="84" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>'
   '<path d="M104 84l-34 58h68z" fill="#ffe066"/><path d="M296 84l-34 58h68z" fill="#ffe066"/>'
   '<rect x="152" y="214" width="96" height="16" rx="8" fill="#ffffff"/>'
   '<circle cx="200" cy="58" r="13" fill="#ffe066"/>'),
 "environment": ("#2b8a3e", "#b2f2bb",
   '<rect x="192" y="168" width="16" height="62" rx="6" fill="#8a5a2b"/>'
   '<circle cx="200" cy="112" r="58" fill="#37b24d"/><circle cx="152" cy="142" r="38" fill="#40c057"/>'
   '<circle cx="250" cy="142" r="38" fill="#2f9e44"/>'
   '<path d="M70 238q130-34 260 0" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".8"/>'),
 "communication": ("#e8590c", "#ffc078",
   '<path d="M86 76h150a18 18 0 0 1 18 18v62a18 18 0 0 1-18 18h-92l-42 38v-38h-16a18 18 0 0 1-18-18V94a18 18 0 0 1 18-18z" fill="#ffffff" opacity=".95"/>'
   '<circle cx="122" cy="125" r="11" fill="#e8590c"/><circle cx="161" cy="125" r="11" fill="#e8590c" opacity=".7"/><circle cx="200" cy="125" r="11" fill="#e8590c" opacity=".45"/>'
   '<path d="M262 168h52a14 14 0 0 1 14 14v44a14 14 0 0 1-14 14h-8v28l-32-28h-12a14 14 0 0 1-14-14v-44a14 14 0 0 1 14-14z" fill="#ffe066" opacity=".95"/>'),
 "descriptors": ("#9c36b5", "#e599f7",
   '<rect x="84" y="150" width="70" height="70" rx="10" fill="#ffffff" opacity=".95"/>'
   '<rect x="196" y="86" width="128" height="134" rx="14" fill="#ffe066"/>'
   '<path d="M92 112h54M132 98l16 14-16 14" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'),
 "grammar": ("#1971c2", "#a5d8ff",
   '<path d="M200 84c-26-18-62-22-96-12v146c34-10 70-6 96 12 26-18 62-22 96-12V72c-34-10-70-6-96 12z" fill="#ffffff" opacity=".95"/>'
   '<line x1="200" y1="84" x2="200" y2="230" stroke="#1971c2" stroke-width="6" opacity=".5"/>'
   '<text x="150" y="160" text-anchor="middle" font-family="sans-serif" font-size="52" font-weight="800" fill="#1971c2">Aa</text>'
   '<line x1="226" y1="122" x2="276" y2="116" stroke="#1971c2" stroke-width="7" stroke-linecap="round" opacity=".55"/>'
   '<line x1="226" y1="152" x2="276" y2="146" stroke="#1971c2" stroke-width="7" stroke-linecap="round" opacity=".55"/>'
   '<line x1="226" y1="182" x2="262" y2="178" stroke="#1971c2" stroke-width="7" stroke-linecap="round" opacity=".55"/>'),
 "ideas": ("#f08c00", "#ffd43b",
   '<circle cx="200" cy="122" r="62" fill="#fff3bf"/>'
   '<path d="M176 168h48l-6 34h-36z" fill="#868e96"/><rect x="180" y="206" width="40" height="12" rx="6" fill="#495057"/>'
   '<path d="M200 34v-14M118 66l-12-12M282 66l12-12M96 132H78M322 132h-18" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>'
   '<path d="M182 146c0-22 36-22 36 0 0 14-18 16-18 30" fill="none" stroke="#f08c00" stroke-width="8" stroke-linecap="round"/>'),
 "people": ("#1971c2", "#74c0fc",
   '<circle cx="158" cy="96" r="34" fill="#ffffff"/><path d="M104 226v-34a54 54 0 0 1 108 0v34z" fill="#ffffff"/>'
   '<circle cx="252" cy="110" r="27" fill="#ffe066"/><path d="M208 226v-26a44 44 0 0 1 88 0v26z" fill="#ffe066"/>'),
 "objects": ("#6741d9", "#b197fc",
   '<rect x="104" y="128" width="128" height="104" rx="12" fill="#ffffff" opacity=".95"/>'
   '<path d="M104 128l64-44 64 44M168 84v148" fill="none" stroke="#ffffff" stroke-width="10" opacity=".8"/>'
   '<circle cx="278" cy="112" r="26" fill="none" stroke="#ffe066" stroke-width="13"/>'
   '<path d="M296 132l42 42M322 158l18-4M306 174l16-2" stroke="#ffe066" stroke-width="13" stroke-linecap="round"/>'),
}


def write_new_svgs():
    created = []
    for name, (c1, c2, inner) in NEW_SVGS.items():
        path = os.path.join(HERE, name + ".svg")
        if os.path.exists(path):
            continue
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="{name}">'
               f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
               f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>'
               f'<rect width="400" height="300" rx="28" fill="url(#g)"/>'
               f'<circle cx="330" cy="46" r="40" fill="#ffffff" opacity=".18"/>'
               f'{inner}'
               f'<text x="200" y="278" text-anchor="middle" font-family="sans-serif" font-size="27" font-weight="700" fill="#ffffff">{name}</text></svg>')
        with open(path, "w", encoding="utf-8") as f:
            f.write(svg)
        created.append(name + ".svg")
    return created


# ---------------- classification rules (specific first) ----------------
KEYWORDS = [
 ("health", "doctor nurse hospital clinic medicine medical patient illness disease fever headache stomachache toothache pain hurt injury injured wound bandage pharmacy pill tablet vaccine virus bacteria infection cough sneeze sneeze dizzy faint bleed bleeding surgery surgeon dentist therapy treatment cure heal healthy unhealthy diet vitamin protein exercise fitness muscle bone blood heart brain lung skin allergy allergic asthma diabetes cancer stroke ambulance emergency symptom diagnosis prescription dose recover recovery sick ill feverish throat ache aches sore swollen breath breathe breathing pulse temperature thermometer wheelchair crutch".split()),
 ("money", "money cash price cost cheap expensive buy sell shop shopping market pay payment bill coin coins bank account save saving spend salary wage earn income budget debt loan borrow lend tax discount offer sale receipt till customer price prices pound pounds dollar dollars euro euros cent cents wallet purse rich poor wealth fortune profit loss financial finance invest investment share shares stock stocks trade trading currency exchange rate rates fee fees charge charges rent mortgage insurance pension charity donate donation fund funds funding grant grants pricey bargain deal deals coupon coupons refund refunds checkout".split()),
 ("transport", "bus car train plane airplane bicycle bike boat ship taxi truck lorry van motorbike motorcycle tram metro underground railway station airport harbour harbor port journey travel trip ticket passenger driver driving drive ride road street bridge tunnel traffic vehicle vehicles wheel wheels engine fuel petrol diesel speed fast slow arrive departure depart destination route map direction directions left right straight corner crossroads roundabout pavement sidewalk zebra crossing seatbelt helmet sail sailing flight flights pilot captain crew luggage suitcase passport visa tourist tourism holiday vacation abroad foreign".split()),
 ("colors", "red blue green yellow orange purple pink brown black white grey gray gold golden silver colour color colours colors colourful colorful dark light bright pale vivid shade shades rainbow".split()),
 ("shapes", "circle square triangle rectangle round oval star heart shape shapes line lines straight curved corner corners edge edges side sides angle angles dot dots pattern patterns stripe stripes striped spot spots spotted".split()),
 ("numbers", "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion first second third fourth fifth sixth seventh eighth ninth tenth number numbers count counting total sum add subtract multiply divide half quarter double single pair pairs dozen percent percentage fraction fractions zero".split()),
 ("science", "science scientist scientific experiment experiments laboratory lab research microscope telescope chemical chemicals physics chemistry biology geology astronomy atom atoms molecule molecules cell cells gene genes dna evolution species organism organisms fossil fossils gravity energy electricity electric magnet magnetic force forces pressure temperature liquid solid gas gases oxygen hydrogen carbon dioxide acid acids metal metals plastic glass material materials wood wooden iron steel copper gold silver aluminium aluminum rubber leather cotton wool silk nylon mixture solution solutions dissolve melt freeze boil evaporate condense react reaction reactions element elements compound compounds planet planets solar lunar eclipse orbit orbits".split()),
 ("art", "art artist artists painting paintings paint paints draw drawing drawings sketch sketches sculpture sculptures statue statues museum gallery galleries exhibition exhibitions theatre theater cinema film films movie movies actor actors actress director directors stage stages performance performances audience audiences concert concerts festival festivals poem poems poetry poet poets novel novels story stories literature literary author authors writer writers book books chapter chapters page pages publish publisher publishers library libraries reading reader readers".split()),
 ("history", "history historical ancient century centuries decade decades era eras king kings queen queens prince princes princess princesses empire empires pharaoh pharaohs pyramid pyramids temple temples tomb tombs monument monuments castle castles palace palaces war wars battle battles soldier soldiers army armies weapon weapons sword swords shield shields treasure treasures artifact artifacts artefact artefacts ruin ruins civilization civilisations civilization civilizations dynasty dynasties revolution revolutions independence colony colonies colonial invasion invasions conquer conquered ruler rulers throne thrones crown crowns".split()),
 ("geography", "geography map maps country countries capital capitals continent continents ocean oceans sea seas river rivers lake lakes mountain mountains valley valleys desert deserts island islands coast coasts beach beaches cliff cliffs cave caves waterfall waterfalls volcano volcanoes earthquake earthquakes flood floods drought droughts climate climates region regions north south east west northern southern eastern western border borders boundary boundaries village villages town towns city cities population populations earth world globe globes equator hemisphere hemispheres latitude longitude".split()),
 ("law", "law laws legal illegal court courts judge judges lawyer lawyers police policeman policemen crime crimes criminal criminals prison prisons prisoner prisoners steal stole stolen theft thief thieves rob robbed robbery murder murders kill killed killer killers guilty innocent evidence witness witnesses jury juries trial trials sentence sentences punish punishment punishments fine fines arrest arrested rule rules regulation regulations rights right freedom freedoms justice unjust fair unfair contract contracts agreement agreements sign signed signature signatures official officials government governments minister ministers president presidents parliament parliaments election elections vote votes voting political politics politician politicians policy policies public private citizen citizens society societies community communities".split()),
 ("business", "business businesses company companies office offices manager managers employee employees employer employers worker workers job jobs career careers profession professions professional professionals meeting meetings interview interviews customer customers client clients product products service services industry industries industrial factory factories manufacture manufacturing produce production trade trades market markets marketing advertisement advertisements advertising brand brands logo logos profit profits loss losses success successful fail failure failures project projects plan plans planning organise organize organisation organization organisations organizations team teams leader leaders leadership manage management department departments staff salary salaries wage wages hire hired fire fired retire retired retirement pension pensions".split()),
 ("environment", "environment environmental nature natural pollution polluted pollute recycle recycling recycled waste rubbish litter trash garbage plastic plastics climate climates global warming carbon emissions emission greenhouse recycle reuse reduce protect protection protected conservation wildlife habitat habitats species endangered extinct extinction forest forests jungle jungles tree trees plant plants flower flowers grass leaf leaves seed seeds root roots branch branches garden gardens park parks farm farms farmer farmers field fields crop crops soil soils water waters rain rains snow snows wind winds storm storms weather sunny cloudy rainy snowy windy foggy thunder lightning rainbow rainbows season seasons spring summer autumn fall winter".split()),
 ("communication", "speak speaking speaks spoke speech speeches talk talking talks talked conversation conversations discuss discussion discussions debate debates argue argument arguments agree agreement agreements disagree disagreement disagreements opinion opinions idea ideas think thinking thoughts thought thoughts believe belief beliefs know knowledge understand understanding remember memory memories forget forgot learn learning teach teaching education educational school schools student students teacher teachers lesson lessons class classes subject subjects exam exams test tests question questions answer answers ask asking asked tell telling told say saying said word words sentence sentences language languages english arabic french german spanish italian translate translation translations dictionary dictionaries meaning meanings definition definitions example examples message messages letter letters email emails phone phones call calls calling called text texts chat chats online internet website websites computer computers laptop laptops tablet tablets screen screens keyboard keyboards mouse mice software hardware program programs app apps application applications digital technology technologies electronic electronics device devices machine machines robot robots camera cameras photo photos photograph photographs video videos film films television televisions radio radios newspaper newspapers magazine magazines article articles news journalist journalists media social network networks".split()),
 ("technology", "computer computers laptop laptops tablet tablets phone phones smartphone smartphones screen screens keyboard keyboards mouse mice software hardware program programs app apps application applications digital electronic electronics device devices machine machines robot robots camera cameras internet online website websites email emails password passwords download downloads upload uploads file files data database databases code codes coding programming programmer programmers artificial intelligence ai robot robots automation automatic automatically electric electricity electrical battery batteries charge charging charger chargers cable cables wire wires button buttons click clicks type typing typed print printer printers copy copies scan scanner scanners".split()),
 ("sports", "sport sports football soccer basketball tennis volleyball handball swimming swim swims swam running run runs ran race races racing cycling cycle cycles boxing boxer boxers karate judo wrestling gymnastics athletics athlete athletes player players team teams match matches game games competition competitions champion champions championship championships medal medals trophy trophies goal goals score scores win wins won winner winners lose loses lost loser losers draw draws training train trains coach coaches stadium stadiums court courts pitch pitches ball balls racket rackets bat bats helmet helmets uniform uniforms exercise exercises fitness gym gyms muscle muscles strong strength weak speed speeds fast slow quick quickly".split()),
 ("music", "music musical song songs sing sings sang singing singer singers voice voices guitar guitars piano pianos violin violins drum drums trumpet trumpets flute flutes instrument instruments concert concerts band bands album albums lyrics lyric melody melodies rhythm rhythms tune tunes dance dances dancing dancer dancers stage stages performance performances audience audiences festival festivals".split()),
 ("sea", "sea seas ocean oceans beach beaches coast coasts island islands wave waves tide tides fish fishes shark sharks whale whales dolphin dolphins turtle turtles crab crabs shell shells sand sands boat boats ship ships sail sails sailing sailor sailors harbour harbours harbor harbors port ports fishing fisherman fishermen net nets anchor anchors lighthouse lighthouses coral corals reef reefs underwater dive diving diver divers swim swimming".split()),
 ("space", "space planet planets star stars moon moons sun suns earth mars venus jupiter saturn mercury uranus neptune solar lunar eclipse eclipses orbit orbits rocket rockets astronaut astronauts telescope telescopes galaxy galaxies universe universes comet comets asteroid asteroids meteor meteors gravity satellite satellites alien aliens".split()),
 ("weather", "weather sunny cloudy rainy snowy windy foggy storm storms thunder lightning rain rains snow snows wind winds cloud clouds sun suns sunshine temperature temperatures degree degrees hot cold warm cool freezing freeze freezes frozen ice icy hail hails rainbow rainbows season seasons spring summer autumn fall winter forecast forecasts climate climates".split()),
 ("animals", "animal animals cat cats dog dogs horse horses cow cows sheep goat goats pig pigs chicken chickens duck ducks bird birds fish fishes lion lions tiger tigers elephant elephants giraffe giraffes monkey monkeys bear bears wolf wolves fox foxes rabbit rabbits mouse mice rat rats snake snakes frog frogs turtle turtles crocodile crocodiles hippo hippos zebra zebras camel camels donkey donkeys deer kangaroo kangaroos panda pandas penguin penguins owl owls eagle eagles shark sharks whale whales dolphin dolphins bee bees butterfly butterflies ant ants spider spiders insect insects worm worms snail snails crab crabs octopus jellyfish leopard leopards cheetah cheetahs gorilla gorillas chimpanzee chimpanzees".split()),
 ("body", "body bodies head heads face faces eye eyes ear ears nose noses mouth mouths tooth teeth tongue tongues lip lips chin chins cheek cheeks forehead foreheads hair hairs neck necks shoulder shoulders arm arms hand hands finger fingers thumb thumbs leg legs foot feet toe toes knee knees ankle ankles back backs chest chests stomach stomachs heart hearts brain brains bone bones skin skins muscle muscles blood finger fingers nail nails elbow elbows wrist wrists hip hips waist waists throat throats voice voices breath breaths".split()),
 ("feelings", "happy happiness sad sadness angry anger afraid fear fears scared frightened worried worry worries nervous anxious anxiety excited excitement surprised surprise surprises amazed amazing bored boring interested interesting tired tiredness hungry hunger thirsty thirst sick illness healthy health well unwell pain painful hurt hurts love loves loved like likes liked hate hates hated enjoy enjoys enjoyed prefer prefers preferred hope hopes hoped wish wishes wished feel feels felt feeling feelings emotion emotions emotional proud pride ashamed shame embarrassed embarrassment guilty guilt jealous jealousy lonely loneliness alone together friendly friend friends friendship friendships kind kindness rude politely polite impolite helpful help helps helped careful carefully care cares cared".split()),
 ("food", "food foods fruit fruits vegetable vegetables apple apples banana bananas orange oranges lemon lemons grape grapes strawberry strawberries mango mangoes pineapple pineapples watermelon watermelons peach peaches pear pears melon melons potato potatoes tomato tomatoes carrot carrots onion onions cucumber cucumbers lettuce salad salads bread breads rice pasta spaghetti pizza pizzas sandwich sandwiches burger burgers chicken chickens meat meats beef fish fishes egg eggs cheese cheeses milk butter butters sugar sugars salt salts honey honeys jam jams cake cakes biscuit biscuits chocolate chocolates sweet sweets candy candies soup soups breakfast breakfasts lunch lunches dinner dinners meal meals snack snacks drink drinks water waters juice juices tea teas coffee coffees soda sodas bottle bottles glass glasses cup cups plate plates bowl bowls spoon spoons fork forks knife knives cook cooks cooking cooked bake bakes baked fry fries fried boil boils boiled taste tastes tasty delicious yummy hungry hunger thirsty thirst restaurant restaurants cafe cafes menu menus waiter waiters chef chefs kitchen kitchens recipe recipes ingredient ingredients".split()),
 ("clothes", "clothes clothing shirt shirts dress dresses trousers pants jeans jacket jackets coat coats hat hats cap caps shoe shoes boot boots sock socks glove gloves scarf scarves skirt skirts shorts suit suits tie ties belt belts pocket pockets button buttons zip zips sleeve sleeves collar collars uniform uniforms pyjamas pajamas swimsuit swimsuits sunglasses glasses watch watches ring rings necklace necklaces bracelet bracelets earring earrings wear wears wore wearing put puts took take takes dress dresses undress undresses fashion fashionable style styles size sizes fit fits fitted tight loose comfortable uncomfortable".split()),
 ("family", "family families mother mothers father fathers mum mums dad dads parent parents son sons daughter daughters brother brothers sister sisters baby babies child children kid kids grandfather grandfathers grandmother grandmothers grandpa grandpas grandma grandmas uncle uncles aunt aunts cousin cousins nephew nephews niece nieces husband husbands wife wives married marriage marriages wedding weddings single singles twin twins relative relatives ancestor ancestors generation generations home homes house houses".split()),
 ("jobs", "job jobs work works working worker workers teacher teachers doctor doctors nurse nurses engineer engineers farmer farmers driver drivers cook cooks waiter waiters manager managers police policeman policemen firefighter firefighters soldier soldiers pilot pilots captain captains sailor sailors fisherman fishermen artist artists singer singers actor actors actress actresses writer writers author authors scientist scientists lawyer lawyers judge judges businessman businessmen businesswoman businesswomen secretary secretaries cleaner cleaners builder builders mechanic mechanics electrician electricians plumber plumbers carpenter carpenters baker bakers butcher butchers shopkeeper shopkeepers assistant assistants student students pupil pupils headteacher headteachers professor professors lecturer lecturers".split()),
 ("city", "city cities town towns village villages street streets road roads bridge bridges building buildings house houses flat flats apartment apartments shop shops market markets supermarket supermarkets mall malls bank banks hospital hospitals school schools university universities library libraries museum museums theatre theatres theater theaters cinema cinemas park parks garden gardens station stations airport airports hotel hotels restaurant restaurants cafe cafes office offices factory factories mosque mosques church churches temple temples palace palaces castle castles tower towers square squares centre centres center centers corner corners traffic traffics bus buses car cars taxi taxis train trains tram trams metro metros underground".split()),
 ("travel", "travel travels travelling traveling trip trips journey journeys holiday holidays vacation vacations tourist tourists tourism visit visits visiting visited visitor visitors hotel hotels airport airports station stations ticket tickets passport passports visa visas luggage suitcase suitcases bag bags map maps guide guides tour tours abroad foreign country countries city cities beach beaches mountain mountains island islands camp camps camping tent tents picnic picnics adventure adventures explore explores explored exploring discovery discoveries discover discovers discovered".split()),
 ("time", "time times day days week weeks month months year years hour hours minute minutes second seconds morning mornings afternoon afternoons evening evenings night nights midnight midnights noon noons today tomorrow yesterday tonight daily weekly monthly yearly annual annually early late later soon now then before after during while when whenever always usually often sometimes rarely never ever already just still yet again once twice first second third last next previous following clock clocks watch watches calendar calendars date dates birthday birthdays age ages old young younger youngest older oldest new newer newest ancient modern recent recently future past present history historical century centuries decade decades era eras season seasons spring springs summer summers autumn autumns fall falls winter winters".split()),
 ("school", "school schools student students pupil pupils teacher teachers headteacher headteachers class classes classroom classrooms lesson lessons subject subjects maths math mathematics english arabic science sciences history histories geography geographies art arts music musics sport sports pe homework homeworks exam exams test tests quiz quizzes question questions answer answers book books notebook notebooks pen pens pencil pencils ruler rulers rubber rubbers eraser erasers bag bags desk desks chair chairs board boards whiteboard whiteboards blackboard blackboards library libraries playground playgrounds uniform uniforms timetable timetables term terms grade grades mark marks score scores pass passes passed fail fails failed study studies studying studied learn learns learned learning teach teaches taught teaching education educational knowledge know knows knew known understand understands understood understanding remember remembers remembered memory memories forget forgets forgot forgotten practise practises practised practice practices exercise exercises activity activities project projects presentation presentations dictionary dictionaries word words sentence sentences grammar grammars vocabulary vocabularies reading readings writing writings listening listenings speaking speakings".split()),
 ("home", "home homes house houses flat flats apartment apartments room rooms bedroom bedrooms bathroom bathrooms kitchen kitchens living dining hall halls door doors window windows wall walls floor floors roof roofs garden gardens balcony balconies stairs staircases lift lifts garage garages sofa sofas chair chairs table tables desk desks bed beds lamp lamps mirror mirrors clock clocks picture pictures carpet carpets curtain curtains fridge fridges cooker cookers oven ovens washing machine machines television televisions tv tvs computer computers phone phones key keys lock locks bell bells address addresses neighbour neighbours neighbor neighbors neighbourhood neighbourhoods neighborhood neighborhoods".split()),
 ("nature", "nature natural tree trees plant plants flower flowers grass grasses leaf leaves seed seeds root roots branch branches forest forests jungle jungles mountain mountains hill hills valley valleys river rivers lake lakes sea seas ocean oceans beach beaches island islands desert deserts cave caves cliff cliffs waterfall waterfalls volcano volcanoes rock rocks stone stones sand sands soil soils earth earths sky skies cloud clouds rain rains snow snows wind winds storm storms sun suns moon moons star stars rainbow rainbows season seasons spring springs summer summers autumn autumns winter winters animal animals bird birds fish fishes insect insects bee bees butterfly butterflies".split()),
 ("people", "people person persons man men woman women boy boys girl girls baby babies child children adult adults human humans guy guys lady ladies gentleman gentlemen friend friends neighbour neighbours neighbor neighbors stranger strangers visitor visitors guest guests host hosts leader leaders member members group groups team teams crowd crowds society societies community communities public audience audiences".split()),
 ("objects", "thing things object objects box boxes bag bags key keys bottle bottles cup cups glass glasses plate plates bowl bowls spoon spoons fork forks knife knives chair chairs table tables desk desks bed beds lamp lamps mirror mirrors clock clocks watch watches phone phones book books pen pens pencil pencils paper papers card cards letter letters photo photos picture pictures toy toys ball balls doll dolls umbrella umbrellas wallet wallets purse purses basket baskets bucket buckets rope ropes string strings stick sticks stone stones rock rocks wood woods metal metals plastic plastics glass glasses material materials tool tools hammer hammers nail nails screw screws knife knives scissors scissor needle needles thread threads button buttons zip zips pocket pockets".split()),
 ("ideas", "idea ideas reason reasons result results problem problems solution solutions question questions answer answers opinion opinions belief beliefs thought thoughts thinking mind minds memory memories dream dreams hope hopes wish wishes plan plans goal goals aim aims purpose purposes meaning meanings truth truths lie lies fact facts information informations knowledge knowledges understanding understandings education educations experience experiences skill skills ability abilities talent talents success successes failure failures mistake mistakes error errors chance chances luck lucky unlucky danger dangers safe safety risk risks trouble troubles difficulty difficulties effort efforts progress progresses development developments change changes difference differences similarity similarities example examples kind kinds type types sort sorts part parts piece pieces bit bits lot lots amount amounts number numbers level levels point points side sides way ways thing things stuff".split()),
]

POS_CATEGORY = {
    "verb": "verbs", "phrasal verb": "verbs", "verb phrase": "verbs",
    "modal verb": "verbs",
    "adjective": "descriptors", "adverb": "descriptors",
    "adjective phrase": "descriptors", "adjectival phrase": "descriptors",
    "adverbial phrase": "descriptors",
    "number": "numbers",
    "preposition": "grammar", "prepositional phrase": "grammar",
    "conjunction": "grammar", "conjunction phrase": "grammar",
    "pronoun": "grammar", "determiner": "grammar",
    "quantifier phrase": "grammar",
}


def classify(word, pos=None):
    tokens = re.findall(r"[a-z]+", word.lower())
    token_set = set(tokens)
    # exact phrase / token match, specific categories first
    for category, keywords in KEYWORDS:
        if token_set & set(keywords):
            return category
    # abstract-noun suffixes -> ideas; person suffixes -> people
    for tok in tokens:
        if len(tok) > 5 and tok.endswith(("tion", "sion", "ness", "ity",
                "ment", "ance", "ence", "ship", "hood", "dom", "ism")):
            return "ideas"
        if len(tok) > 5 and tok.endswith(("ist", "ian")) and pos in (None, "noun"):
            return "people"
    if pos and pos in POS_CATEGORY:
        return POS_CATEGORY[pos]
    return "general"


def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def main():
    created = write_new_svgs()
    manifest_path = os.path.join(HERE, "manifest.json")
    manifest = load_json(manifest_path)
    words = manifest["words"]
    before = len(words)
    before_general = sum(1 for v in words.values() if v["category"] == "general")

    # collect candidate words with part of speech + source
    candidates = {}  # key -> (display_word, pos, source)

    def add(word, pos, source):
        if not isinstance(word, str):
            return
        key = word.strip().lower()
        if not key or len(key) > 60 or "." in key:
            return
        if key not in candidates:
            candidates[key] = (word.strip(), pos, source)
        elif pos and not candidates[key][1]:
            candidates[key] = (candidates[key][0], pos, candidates[key][2])

    wb = load_json(os.path.join(ROOT, "foundation", "wordbank.json"))
    for e in wb.get("entries", []):
        add(e.get("en"), e.get("part_of_speech"), "foundation/wordbank.json")
    for lv in ("a1", "a2", "b1", "b2", "c1", "c2"):
        p = os.path.join(ROOT, f"foundation-words-{lv}.json")
        if os.path.exists(p):
            for row in load_json(p):
                if isinstance(row, list) and row:
                    add(row[0], None, f"foundation-words-{lv}.json")
    icons = load_json(os.path.join(ROOT, "word-icons.json"))
    for k in icons:
        add(k, None, "word-icons.json")
    lessons = load_json(os.path.join(ROOT, "foundation", "lessons-next-batch.json"))
    for lesson in lessons.get("lessons", []):
        for w in lesson.get("words", []):
            add(w.get("en"), None, "foundation/lessons-next-batch.json")

    pos_of = {k: v[1] for k, v in candidates.items()}

    # reclassify existing general entries where a rule matches
    reclassified = 0
    for key, entry in words.items():
        if entry["category"] == "general":
            cat = classify(entry["word"], pos_of.get(key))
            if cat != "general":
                entry["category"] = cat
                entry["image"] = f"assets/word-illus/{cat}.svg"
                reclassified += 1

    # add missing words
    added = 0
    added_by_source = collections.Counter()
    for key, (display, pos, source) in sorted(candidates.items()):
        if key in words:
            continue
        cat = classify(display, pos)
        words[key] = {
            "word": display,
            "category": cat,
            "image": f"assets/word-illus/{cat}.svg",
            "kind": "category-illustration",
            "source": source,
        }
        added += 1
        added_by_source[source] += 1

    by_category = dict(sorted(collections.Counter(
        v["category"] for v in words.values()).items(),
        key=lambda kv: (-kv[1], kv[0])))
    general = by_category.get("general", 0)
    categories = sorted({f[:-4] for f in os.listdir(HERE) if f.endswith(".svg")})
    # every category used must have an svg; every svg listed
    missing_svg = [c for c in by_category if c not in categories]
    assert not missing_svg, missing_svg

    manifest["note"] = ("رسوم تصنيفية مولدة محليًا (SVG)، ليست صورًا فوتوغرافية حقيقية "
                        "وليست صورة خاصة بكل كلمة؛ الكلمات المصنفة general تستخدم رسمًا عامًا.")
    manifest["count"] = len(words)
    manifest["byCategory"] = by_category
    manifest["categories"] = categories
    manifest["categoryCount"] = len(categories)
    manifest["specificCount"] = len(words) - general
    manifest["generalCount"] = general
    manifest["sources"] = sorted({v.get("source", "existing manifest")
                                  for v in words.values()})
    manifest["words"] = dict(sorted(words.items()))
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)

    print(f"svgs created: {created}")
    print(f"words before={before} added={added} total={len(words)}")
    print(f"general before={before_general} reclassified={reclassified} general now={general}")
    print(f"specific now={len(words)-general} categories={len(categories)}")
    print("added by source:", dict(added_by_source))
    print("byCategory:", by_category)


if __name__ == "__main__":
    main()
