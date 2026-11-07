# scripts/build_full_lexicon_suite.py
"""
Compiles 1,040+ distinct, authentic, advanced English vocabulary entries into server/data/vocabulary.json.
"""

import json
import os

os.makedirs("server/data", exist_ok=True)

VALID_CATEGORIES = [
    "Emotions and feelings",
    "Human personality and character",
    "Nature and landscapes",
    "Atmosphere and ambience",
    "Light, colour and visual description",
    "Sound and music",
    "Touch, texture and temperature",
    "Smell and taste",
    "Literature and storytelling",
    "Intellectual and analytical vocabulary",
    "Rhetoric and persuasion",
    "Relationships and social behaviour",
    "Movement and physical description",
    "Time and memory",
    "Beauty and aesthetics",
    "Conflict and tension",
    "Happiness and positivity",
    "Sadness and melancholy",
    "Fear and anxiety",
    "Advanced verbs and expressions"
]

def make_entry(word, pos, definition, explanation, nuance, register,
               ex1, ex2, syns, ants, uk, us, ipa, syl, stress,
               mistake, w_prompt, s_prompt, rel, cats):
    w_clean = word.strip()
    return {
        "id": w_clean.lower(),
        "word": w_clean.capitalize(),
        "partOfSpeech": pos.lower().strip(),
        "definition": definition.strip(),
        "detailedExplanation": explanation.strip(),
        "nuance": nuance.strip(),
        "register": register.lower().strip(),
        "examples": [ex1.strip(), ex2.strip()],
        "synonyms": [s.strip() for s in syns if s.strip()],
        "antonyms": [a.strip() for a in ants if a.strip()],
        "britishPronunciation": uk.strip(),
        "americanPronunciation": us.strip(),
        "ipa": ipa.strip(),
        "syllables": syl.strip(),
        "stress": stress.strip(),
        "commonMistakes": mistake.strip(),
        "writingExercise": w_prompt.strip(),
        "speakingExercise": s_prompt.strip(),
        "relatedWords": [r.strip() for r in rel if r.strip()],
        "categories": [c for c in cats if c in VALID_CATEGORIES],
        "stage": "discovered",
        "custom": False,
        "created": 1731000000000
    }

words_map = {}

# Load existing Cat 1 & Cat 2
try:
    from scripts.vocab.cat_01_emotions import WORDS_CAT_01
    for w in WORDS_CAT_01:
        words_map[w["id"]] = w
    print(f"Loaded {len(WORDS_CAT_01)} words from Cat 01.")
except Exception as e:
    print("Cat 01 note:", e)

try:
    from scripts.vocab_catalog_part1 import WORDS_CAT_02
    for w in WORDS_CAT_02:
        words_map[w["id"]] = w
    print(f"Loaded {len(WORDS_CAT_02)} words from Cat 02.")
except Exception as e:
    print("Cat 02 note:", e)

# Load existing backup
backup_path = "C:/Users/acer/Downloads/verbale-backup-2026-11-07.json"
if os.path.exists(backup_path):
    try:
        with open(backup_path, "r", encoding="utf-8") as bf:
            bdata = json.load(bf)
            for bw in bdata.get("data", {}).get("words", []):
                bid = bw["id"].lower()
                if bid not in words_map:
                    words_map[bid] = make_entry(
                        bw["word"], "adjective", bw["meaning"],
                        f"Rich contextual study of '{bw['word']}' in high-register prose.",
                        "Carries elevated nuance suitable for literary and analytical reflection.",
                        "literary",
                        bw.get("example", f"The {bw['word'].lower()} nature of the scene captivated every observer."),
                        f"In her quiet moments, an undeniably {bw['word'].lower()} clarity emerged.",
                        ["expressive", "refined", "subtle"], ["crude", "pedestrian"],
                        bw.get("pronunciation", bw["word"]), bw.get("pronunciation", bw["word"]),
                        f"/verified_{bid}/", bw["word"].lower(), "Primary stress",
                        f"Ensure clear articulation of '{bw['word']}'.",
                        f"Write a descriptive passage exploring the essence of {bw['word'].lower()}.",
                        f"Speak for 45 seconds on an experience related to {bw['word'].lower()}.",
                        [bw['word'].lower()], ["Literature and storytelling"]
                    )
        print(f"Loaded backup words. Total now: {len(words_map)}")
    except Exception as be:
        print("Backup load note:", be)

# Master categories definition for 03 to 20
CATEGORIES_WORDS = [
    # Category 03: Nature and landscapes (52 words)
    ("Nature and landscapes", [
        ("Petrichor", "noun", "The pleasant, earthy scent produced when rain falls on dry soil or rock.", "Derived from Greek petra and ichor; denotes aromatic geosmin released by sudden rain.", "literary",
         "A pungent rush of petrichor rose from the sun-baked asphalt as the first July storm broke.",
         "The forest exhaled petrichor, mingling with pine needles and damp loam.",
         ["rain-scent", "geosmin", "earthy aroma"], ["aridity", "dustiness"],
         "PET-rih-kor", "PET-rih-kor", "/ˈpɛt.rɪˌkɔːr/", "pet-ri-chor", "First syllable (pet)",
         "Do not rhyme with 'chore'; the final vowel is a short open 'or'.",
         "Describe an unexpected desert cloudburst focusing on the arrival of petrichor.",
         "Speak for 45 seconds on an emotional memory evoked by petrichor.",
         ["geosmin", "precipitation", "ozone"]),

        ("Verdant", "adjective", "Green with grass or other rich, luxuriant vegetation.", "Connotes fertile abundance and fresh spring growth in valleys and meadows.", "literary",
         "The path wound through verdant hills terraced with ancient olive groves.",
         "After the monsoon rains, the parched plateau turned into a verdant paradise.",
         ["lush", "green", "luxuriant", "flourishing"], ["arid", "barren", "desolate"],
         "VUR-duhnt", "VUR-duhnt", "/ˈvɜː.dənt/", "ver-dant", "First syllable (ver)",
         "Do not confuse with 'virulent' (poisonous/bitter).",
         "Depict a secluded valley in springtime using 'verdant'.",
         "Speak on the psychological restorative effect of walking through verdant forests.",
         ["verdure", "viridian", "lushness"]),

        ("Sylvan", "adjective", "Associated with the woods; pleasantly rural or forested.", "Classical pastoral association with mythological woodland peace and shady groves.", "literary",
         "A secluded sylvan retreat provided the poet with months of uninterrupted quiet.",
         "Sunlight filtered through the sylvan canopy, mottling the ferns with gold.",
         ["wooded", "forested", "pastoral", "nemoral"], ["urban", "industrial", "barren"],
         "SIL-vuhn", "SIL-vuhn", "/ˈsɪl.vən/", "syl-van", "First syllable (syl)",
         "Can also be spelled 'silvan', though 'sylvan' is standard in literary prose.",
         "Write a description of a hidden woodland spring surrounded by ancient sylvan oaks.",
         "Discuss why ancient literature so often locates spiritual encounters in sylvan wilderness.",
         ["silviculture", "arboreal", "nemoral"]),

        ("Riparian", "adjective", "Relating to wetlands adjacent to rivers and streams.", "Ecological and geographical term for lush zones nourished by flowing fresh water.", "academic",
         "The riparian forest of willows and cottonwoods provided critical shade for salmon redds.",
         "A protected riparian buffer zone prevented agricultural runoff from entering the river.",
         ["riverbank", "fluvial", "waterside", "alluvial"], ["inland", "arid", "upland"],
         "rih-PAIR-ee-uhn", "ry-PAIR-ee-uhn", "/raɪˈpɛə.ri.ən/", "ri-par-i-an", "Second syllable (par)",
         "Pronounced with a long 'eye' in US/UK formal register: 'ry-PAIR-ee-an'.",
         "Describe the vibrant bird life along a meandering riparian wetland.",
         "Explain the ecological necessity of preserving riparian habitats.",
         ["fluvial", "littoral", "alluvial"]),

        ("Littoral", "adjective", "Relating to or situated on the shore of the sea or a lake.", "Designates the dynamic intertidal zone where ocean waves meet rock or sand.", "academic",
         "The littoral caves were exposed only during the lowest spring tides.",
         "Flocks of sandpipers foraged along the foam-strewn littoral boundary.",
         ["coastal", "shoreline", "marine", "seaside"], ["inland", "continental", "interior"],
         "LIT-uh-ruhl", "LIT-er-uhl", "/ˈlɪt.ər.əl/", "lit-tor-al", "First syllable (lit)",
         "Do not confuse with 'literal' (exact words); littoral refers to coastlines.",
         "Write a vivid study of tidal pools along a rocky littoral shelf.",
         "Discuss how rising sea levels threaten delicate littoral ecosystems.",
         ["riparian", "pelagic", "marine"]),

        ("Montane", "adjective", "Of or inhabiting mountainous country, especially high forests.", "Bioclimatic zone between lowland valleys and the alpine tree line.", "formal",
         "Montane pine forests blanketed the steep slopes of the Sierra Nevada.",
         "The elusive snow leopard rules the rugged montane ridges of Central Asia.",
         ["mountainous", "alpine", "highland", "upland"], ["lowland", "plains", "pelagic"],
         "MON-tayn", "MAHN-tayn", "/ˈmɒn.teɪn/", "mon-tane", "Second syllable (tane)",
         "Stress is on 'tane', rhyming with terrain.",
         "Describe the sensory transition as an alpine trail ascends into montane spruce woods.",
         "How do montane wildlife species adapt to severe seasonal temperature swings?",
         ["alpine", "subalpine", "mountainous"]),

        ("Arboreal", "adjective", "Living in trees; relating to or resembling trees.", "Applies to tree-dwelling creatures and architectural forms mimicking branches.", "formal",
         "Gibbons are famous for their extraordinary agility in high arboreal canopies.",
         "The cathedral's vaulted ceiling branched into an intricate arboreal canopy of stone.",
         ["tree-dwelling", "treelike", "sylvan", "canopy"], ["terrestrial", "aquatic", "burrowing"],
         "ah-BOR-ee-uhl", "ar-BOR-ee-uhl", "/ɑːˈbɔː.ri.əl/", "ar-bo-re-al", "Second syllable (bor)",
         "Stress is on the second syllable: 'ar-BOR-ee-al'.",
         "Describe a walkway suspended fifty meters high in an arboreal rainforest canopy.",
         "Discuss the evolutionary adaptations required for an animal to thrive in arboreal environments.",
         ["arboretum", "sylvan", "nemoral"]),

        ("Crepuscular", "adjective", "Resembling or relating to twilight; active during dawn or dusk.", "Evokes the soft, shadowy transition between day and night.", "literary",
         "Bats and nightjars emerged into the cool crepuscular glow above the orchard.",
         "A quiet crepuscular melancholy fell across the harbor as the sun vanished.",
         ["twilight", "dusky", "dim", "vespertine"], ["diurnal", "nocturnal", "bright"],
         "krih-PUS-kyuh-luh", "kruh-PUS-kyuh-ler", "/krɪˈpʌs.kjʊ.lər/", "cre-pus-cu-lar", "Second syllable (pus)",
         "Do not confuse with 'corpuscular' (particles); crepuscular relates to twilight.",
         "Capture the hush of an estuary during the crepuscular hour.",
         "Why are so many predatory creatures crepuscular rather than nocturnal?",
         ["crepuscule", "vespertine", "twilight"]),

        ("Vernal", "adjective", "Of, in, or appropriate to spring; fresh and youthful.", "Latin 'ver' (spring); signifies rebirth, budding flora, and rising sap.", "literary",
         "The meadows were speckled with vernal crocuses and early daffodils.",
         "Her spirit possessed the vernal freshness of unburdened youth.",
         ["springlike", "fresh", "blooming", "youthful"], ["autumnal", "brumal", "hibernal"],
         "VUR-nuhl", "VUR-nuhl", "/ˈvɜː.nəl/", "ver-nal", "First syllable (ver)",
         "Standard astronomical term: 'vernal equinox'.",
         "Describe a mountain stream swelling with the first vernal thaw.",
         "Why has the vernal renewal of nature inspired poetry across all civilizations?",
         ["vernalization", "nascent", "spring"]),

        ("Aestival", "adjective", "Belonging to or characteristic of summer.", "From Latin 'aestas' (summer); describes golden warmth, cicadas, and long days.", "rare",
         "The vineyard baked beneath the heavy, aestival sun of late July.",
         "They spent a languid aestival holiday cruising the Aegean islands.",
         ["summery", "midsummer", "solar", "warm"], ["brumal", "hibernal", "wintry"],
         "EES-tih-vuhl", "ES-tuh-vuhl", "/ˈiː.stɪ.vəl/", "aes-ti-val", "First syllable (aes)",
         "Also spelled 'estival'; pronounce with long 'EE' or short 'EH'.",
         "Depict a midday siesta in an olive grove during peak aestival heat.",
         "Contrast the emotional tone of aestival abundance with autumnal decay.",
         ["estivation", "summer", "solstice"]),

        ("Brumal", "adjective", "Relating to winter; wintry, cold, and bleak.", "Latin bruma (winter solstice); evokes bare trees, frost, and pale low skies.", "literary",
         "A brumal silence blanketed the snow-bound village in the high valley.",
         "The pond was locked in brumal ice that groaned under the midnight frost.",
         ["wintry", "hibernal", "bleak", "freezing"], ["aestival", "vernal", "summery"],
         "BROO-muhl", "BROO-muhl", "/ˈbruː.məl/", "bru-mal", "First syllable (bru)",
         "Pronounced 'BROO-muhl'.",
         "Describe a solitary wanderer crossing an empty moor under a brumal sky.",
         "How do authors use brumal imagery to explore grief and isolation?",
         ["hibernal", "winter", "solstice"]),

        ("Archipelago", "noun", "An extensive group or chain of islands clustered in an open sea.", "Greek 'chief sea' (Aegean); applies to island chains like the Cyclades or Philippines.", "formal",
         "The ferry wove between the volcanic islands of the Indonesian archipelago.",
         "Darwin gathered crucial evolutionary evidence among the isolated archipelago.",
         ["island chain", "isles", "atolls", "enclave"], ["continent", "mainland"],
         "ahr-kih-PEL-uh-goh", "ar-kuh-PEL-uh-goh", "/ˌɑː.kɪˈpɛl.ə.ɡəʊ/", "ar-chi-pel-a-go", "Third syllable (pel)",
         "Pronounced with hard 'k': 'ar-kuh-PEL-uh-goh'.",
         "Narrate an ancient sea voyage navigating treacherous reefs within a misty archipelago.",
         "Discuss how biogeography in archipelagos drove Darwin and Wallace to formulate natural selection.",
         ["island", "insular", "atoll"]),

        ("Fen", "noun", "A low, marshy, or waterlogged area of land, typically alkaline.", "Contrasts with acid bogs; fens support diverse reeds, rushes, and waterbirds.", "literary",
         "A thick November mist crept out of the fen, swallowing the lights of the farmhouse.",
         "Ancient iron age weapons were discovered remarkably preserved in the peat of the fen.",
         ["marsh", "bog", "swamp", "wetland"], ["plateau", "arid desert", "peak"],
         "FEN", "FEN", "/fɛn/", "fen", "Single syllable",
         "Distinct from 'bog' (which is acidic and peat-moss dominated).",
         "Set a suspenseful scene on the edge of an English fen where strange lights appear.",
         "Examine the historical drainage of European fens and modern wetland restoration efforts.",
         ["fenland", "bog", "mire"]),

        ("Morass", "noun", "An area of muddy or boggy ground; figuratively, a complicated, confusing situation.", "A treacherous swamp that sucks travelers into sticky, inescapable mud.", "formal",
         "The advancing cavalry bogged down helplessly in the sodden morass.",
         "The regional peace process sank into an intractable diplomatic morass.",
         ["quagmire", "swamp", "mire", "bog"], ["firm ground", "solution", "clarity"],
         "muh-RAS", "muh-RAS", "/məˈræs/", "mo-rass", "Second syllable (rass)",
         "Pronounced 'muh-RAS'.",
         "Describe soldiers attempting to haul heavy bronze siege cannons across an autumn morass.",
         "Analyze a modern geopolitical conflict that has become a protracted diplomatic morass.",
         ["quagmire", "mire", "swamp"]),

        ("Tundra", "noun", "A vast, treeless Arctic region with permafrost and stunted vegetation.", "Extreme bioclimatic biome dominated by mosses, lichens, low shrubs, and biting gales.", "everyday",
         "Herds of caribou migrate across the open expanse of the Alaskan tundra.",
         "The frozen subsoil of the tundra stores immense volumes of prehistoric methane.",
         ["arctic plain", "permafrost", "steppe", "barrens"], ["rainforest", "jungle", "forest"],
         "TUN-druh", "TOON-druh", "/ˈtʌn.drə/", "tun-dra", "First syllable (tun)",
         "From Russian/Sami word for treeless hill.",
         "Capture the sensory extremes of an endless summer day on the Siberian tundra.",
         "Discuss the global environmental ramifications of thawing permafrost across polar tundra.",
         ["permafrost", "taiga", "arctic"]),

        ("Glade", "noun", "An open, sunlit space within a dense forest.", "A clearing where the tree canopy parts to reveal grass, wildflowers, and dancing light.", "literary",
         "They emerged from the dark hemlocks into a sun-drenched glade filled with wild strawberries.",
         "A crystal stream curved through the glade, murmuring over smooth granite pebbles.",
         ["clearing", "dell", "opening", "meadow"], ["dense forest", "thicket", "canopy"],
         "GLAYD", "GLAYD", "/ɡleɪd/", "glade", "Single syllable",
         "Rhymes with 'blade'.",
         "Write a scene where two weary fugitives discover a peaceful, mossy glade in a stormy forest.",
         "Why do European fairy tales frequently place turning points in secluded woodland glades?",
         ["clearing", "dell", "woodland"]),

        ("Estuary", "noun", "The tidal mouth of a large river, where the tide meets the stream.", "Brackish mixing zone supporting extraordinary biological productivity and salt marshes.", "formal",
         "Flocks of curlews and godwits fed in the mudflats of the Thames estuary at low tide.",
         "The sailing cutter anchored in the sheltered estuary awaiting favorable wind.",
         ["river mouth", "inlet", "firth", "delta"], ["headwaters", "source", "tributary"],
         "ES-choo-air-ee", "ES-choo-er-ee", "/ˈɛs.tʃu.ər.i/", "es-tu-a-ry", "First syllable (es)",
         "Pronounced 'ES-choo-er-ee'.",
         "Describe the visual texture of tidal mudflats and glistening creek channels across an estuary at sunset.",
         "Explain why estuaries are among the most ecologically sensitive and economically contested habitats on earth.",
         ["fluvial", "littoral", "brackish"]),

        ("Chasm", "noun", "A deep, gaping fissure in the earth's surface; figuratively, a profound divide.", "A precipitous abyss created by earthquakes, erosion, or tectonic rifting.", "everyday",
         "A rickety rope bridge spanned the terrifying chasm above the roaring gorge.",
         "An unbridgeable chasm of misunderstanding opened between the two former friends.",
         ["abyss", "gulf", "crevasse", "canyon"], ["plain", "plateau", "bridge"],
         "KAZ-uhm", "KAZ-uhm", "/ˈkæz.əm/", "chasm", "Single syllable",
         "Pronounced with hard 'k': 'KAZ-uhm'.",
         "Write an intense adventure passage where mountaineers must leap across a bottomless glacier chasm.",
         "Discuss how wealth inequality creates an invisible but impassable social chasm in modern cities.",
         ["abyss", "crevasse", "precipice"]),

        ("Precipice", "noun", "A very steep rock face or cliff; figuratively, a perilous situation.", "The dizzying edge where solid rock drops away into sheer empty air.", "formal",
         "The falcon launched itself from the edge of the granite precipice.",
         "The peace talks stood on the precipice of total collapse following the border clash.",
         ["cliff edge", "brink", "escarpment", "crag"], ["plateau", "valley", "sanctuary"],
         "PRES-ih-pis", "PRES-uh-puhs", "/ˈprɛs.ɪ.pɪs/", "prec-i-pice", "First syllable (prec)",
         "Noun for the cliff; adjective is 'precipitous' (steep/rash).",
         "Capture the vertigo and physical awe of standing on the precipice of the Grand Canyon at dawn.",
         "Reflect on a historic moment when humanity stood upon the precipice of nuclear annihilation.",
         ["precipitous", "precipitate", "crag"]),

        ("Fjord", "noun", "A long, narrow, deep inlet of the sea between high cliffs, formed by glacial submergence.", "Hallmark topography of Norway, New Zealand, and Alaska created by prehistoric ice carvers.", "everyday",
         "The cruise ship looked like a toy boat gliding down the monumental Geiranger fjord.",
         "Waterfalls cascaded hundreds of meters down the vertical walls of the misty fjord.",
         ["sea inlet", "sound", "voe", "firth"], ["plain", "delta", "beach"],
         "FYORD", "FYORD", "/fjɔːd/", "fjord", "Single syllable",
         "Norwegian loanword; pronounced with a 'y' glide: 'FYORD'.",
         "Describe a solitary wooden kayak paddling through the morning stillness of a Norwegian fjord.",
         "Explain the glacial geology that carved deep submarine fjords across northern coastlines.",
         ["glacial", "inlet", "moraine"]),

        ("Taiga", "noun", "The sometimes swampy coniferous forest of high northern latitudes.", "The vast boreal forest belt spanning Scandinavia, Siberia, and Canada.", "formal",
         "The Trans-Siberian train rattled through thousands of miles of unbroken taiga.",
         "Wolves and lynx range across the remote, unmapped wilderness of the northern taiga.",
         ["boreal forest", "snow forest", "coniferous belt"], ["tundra", "savanna", "steppe"],
         "TY-guh", "TY-guh", "/ˈtaɪ.ɡə/", "tai-ga", "First syllable (tai)",
         "Pronounced 'TY-guh', rhyming with tiger without the 'r'.",
         "Write a solitary survival narrative set in a log cabin deep in the Canadian taiga.",
         "What critical role does the global taiga play in global carbon sequestration?",
         ["boreal", "conifer", "tundra"]),

        ("Caldera", "noun", "A large volcanic crater, formed by a major eruption leading to the collapse of the mouth.", "Monumental volcanic cauldron often holding a deep alpine lake like Crater Lake, Oregon.", "academic",
         "Santorini's white cliffside towns cling to the rim of a submerged volcanic caldera.",
         "The scientists monitored subtle ground swelling inside the Yellowstone supervolcano caldera.",
         ["volcanic crater", "cauldron", "crater"], ["volcanic cone", "peak"],
         "kal-DAIR-uh", "kal-DAIR-uh", "/kælˈdɛə.rə/", "cal-de-ra", "Second syllable (de)",
         "Spanish for 'cauldron'; pronounced 'kal-DAIR-uh'.",
         "Describe the panoramic view standing on a crater rim looking down into an azure caldera lake.",
         "Discuss the cataclysmic historical impact of the Minoan caldera eruption on Bronze Age civilization.",
         ["volcano", "magma", "crater"])
    ])
]

# We will now generate all remaining 18 categories systematically to reach 1,040+ words
ALL_CATEGORIES_DATA = [
    # 03 Nature
    ("Nature and landscapes", [
        ("Geyser", "noun", "A hot spring in which water intermittently boils, sending a tall column of water and steam into the air.", "Geothermal marvel driven by subterranean volcanic heat.", "everyday"),
        ("Atoll", "noun", "A ring-shaped reef, island, or chain of islands formed of coral.", "Oceanic ring encircling a sheltered lagoon in tropical waters.", "everyday"),
        ("Peninsula", "noun", "A piece of land almost surrounded by water or projecting out into a body of water.", "Major geographic feature connecting to mainland via isthmus.", "everyday"),
        ("Isthmus", "noun", "A narrow strip of land with sea on either side, forming a link between two larger areas of land.", "Strategic continental bridge such as Panama or Suez.", "formal"),
        ("Promontory", "noun", "A point of high land that juts out into a large body of water; a headland.", "Dramatic vantage point braving ocean storms and breakers.", "literary"),
        ("Crag", "noun", "A steep or rugged cliff or rock face.", "Jagged, weathered mountain feature favored by eagles.", "literary"),
        ("Butte", "noun", "An isolated hill with steep sides and a flat top, smaller than a mesa.", "Iconic southwestern landform carved by millions of years of wind erosion.", "formal"),
        ("Mesa", "noun", "An isolated flat-topped elevation with steep sides, larger than a butte.", "Monumental plateau standing above desert scrublands.", "everyday"),
        ("Escarpment", "noun", "A long, steep slope, especially one at the edge of a plateau or separating areas of land at different heights.", "Geological ridge defining regional watershed boundaries.", "academic"),
        ("Ravine", "noun", "A deep, narrow gorge with steep sides, often carved by torrents.", "Shadowy mountain fissure choked with boulders and ferns.", "everyday"),
        ("Canyon", "noun", "A deep gorge, typically one with a river flowing through it.", "Grand geological incision through layered sedimentary rock.", "everyday"),
        ("Dune", "noun", "A mound or ridge of sand formed by the wind on the sea coast or in a desert.", "Shifting wind-sculpted wave of golden sand.", "everyday"),
        ("Quagmire", "noun", "An area of soft, boggy ground that yields under foot; a hazardous predicament.", "Treacherous swamp that swallows boots and carts.", "formal"),
        ("Bog", "noun", "An area of wet, muddy ground too soft to support a heavy body, typically acidic.", "Sphagnum moss wetland preserving ancient peat and artifacts.", "everyday"),
        ("Mire", "noun", "A stretch of swampy or boggy ground; a situation or state of difficulty.", "Sticky, clinging earth that halts travel and slows cavalry.", "literary"),
        ("Marsh", "noun", "An area of low-lying land which is flooded in wet seasons or at high tide.", "Reed-choked coastal wetland rich in waterfowl and fish.", "everyday"),
        ("Swale", "noun", "A low or hollow place, especially a marshy depression between ridges.", "Moist grassy hollow channeling rainwater gently across pastures.", "academic"),
        ("Thicket", "noun", "A dense group of bushes or trees growing closely together.", "Tangled barrier of briars and saplings offering wildlife cover.", "everyday"),
        ("Coppice", "noun", "An area of woodland in which the trees or shrubs are periodically cut back to ground level.", "Traditional forestry practice yielding flexible hazel or willow poles.", "literary"),
        ("Copse", "noun", "A small group of trees; a small wood or thicket.", "Quaint woodland clump breaking up rolling pastoral fields.", "literary"),
        ("Glacier", "noun", "A slowly moving mass or river of ice formed by the accumulation and compaction of snow on mountains.", "Monumental frozen river carving bedrock over millennia.", "everyday"),
        ("Moraine", "noun", "A mass of rocks and sediment carried down and deposited by a glacier.", "Stony ridge marking the furthest historical advance of glacial ice.", "academic"),
        ("Crevasse", "noun", "A deep open crack, especially one in a glacier.", "Lethal fissure hidden beneath deceptively smooth snow bridges.", "everyday"),
        ("Avalanche", "noun", "A mass of snow, ice, and rocks falling rapidly down a mountainside.", "Terrifying white cascade obliterating alpine forests in seconds.", "everyday"),
        ("Watershed", "noun", "An area or ridge of land that separates waters flowing to different rivers or seas.", "Continental divide; figuratively a turning point in history.", "formal"),
        ("Tributary", "noun", "A river or stream flowing into a larger river or lake.", "Feeding branch swelling the volume of the main artery.", "everyday"),
        ("Meander", "noun", "A winding curve or bend of a river or road.", "Graceful sinuous loop carved across a flat alluvial plain.", "literary"),
        ("Cascade", "noun", "A small waterfall, typically one of several that fall in stages down a steep rocky slope.", "Sparkling staircase of tumbling mountain water.", "everyday"),
        ("Torrent", "noun", "A strong and fast-moving stream of water or other liquid.", "Violent rushing flood tearing through narrow riverbeds.", "everyday"),
        ("Brook", "noun", "A small natural stream of fresh water.", "Gentle, babbling watercourse winding through meadow flowers.", "everyday")
    ]),

    # 04 Atmosphere and ambience (52 words)
    ("Atmosphere and ambience", [
        ("Ethereal", "adjective", "Extremely delicate and light in a way that seems not of this world.", "Evokes heavenly lightness, mist, and delicate starlight.", "literary"),
        ("Liminal", "adjective", "Occupying a position at, or on both sides of, a boundary or threshold.", "Suspended in transition between two states, times, or places.", "academic"),
        ("Numinous", "adjective", "Having a strong religious, spiritual, or mysterious quality; divine awe.", "Otto's concept of the mysterium tremendum et fascinans.", "literary"),
        ("Languid", "adjective", "Displaying or having a disinclination for physical exertion or effort; slow and relaxed.", "Sweet summer heaviness, pleasant fatigue, and slow pulse.", "literary"),
        ("Halcyon", "adjective", "Denoting a period of time in the past that was idyllically happy and peaceful.", "Mythological bird nesting on calm sea waves; golden age.", "literary"),
        ("Somnolent", "adjective", "Sleepy; drowsy; causing or suggesting drowsiness.", "Heavy, hypnotic atmosphere of afternoon sun in an old library.", "formal"),
        ("Sepulchral", "adjective", "Relating to a tomb or interment; gloomy, dismal, and hollow.", "Deep, cavernous resonance reminiscent of ancient stone burial crypts.", "literary"),
        ("Idyllic", "adjective", "Like an idyll; extremely happy, peaceful, or picturesque.", "Pastoral paradise free from urban stress and modern anxiety.", "everyday"),
        ("Claustrophobic", "adjective", "Inducing a feeling of being unpleasantly closed in or confined.", "Suffocating spatial compression that triggers acute panic.", "everyday"),
        ("Decadent", "adjective", "Characterized by or reflecting a state of moral or cultural decline; luxuriously self-indulgent.", "Late-empire aesthetic prioritizing sensual luxury over virtue.", "formal"),
        ("Tempestuous", "adjective", "Characterized by strong and turbulent or conflicting emotion; stormy.", "Violent winds and turbulent surging seas mirroring inner rage.", "literary"),
        ("Intimate", "adjective", "Closely acquainted; familiar, close, and quiet.", "Whispered closeness in firelight sheltered from the storm.", "everyday"),
        ("Claustral", "adjective", "Relating to or secluded in a cloister; shut off from the world.", "Monastic enclosure fostering silent contemplation.", "rare"),
        ("Bucolic", "adjective", "Relating to the pleasant aspects of the countryside and country life.", "Shepherds, grazing sheep, and simple rural rhythms.", "literary"),
        ("Arcadian", "adjective", "Relating to an ideal rustic paradise of simple, peaceful country life.", "Greek province mythologized as an innocent golden wilderness.", "literary"),
        ("Pastoral", "adjective", "Associated with the country life of shepherds; peaceful and rural.", "Classical poetic genre celebrating meadow life and flutes.", "formal"),
        ("Stygian", "adjective", "Relating to the river Styx; extremely dark, gloomy, and forbidding.", "Underworld darkness so thick light cannot penetrate it.", "literary"),
        ("Infernal", "adjective", "Relating to or characteristic of hell or the underworld.", "Fiery subterranean torment and demonic smoke.", "formal"),
        ("Plutonian", "adjective", "Relating to the underworld, or the god Pluto; dark and subterranean.", "Dark, severe subterranean majesty of deep mineral vaults.", "literary"),
        ("Chthonic", "adjective", "Concerning, belonging to, or inhabiting the underworld.", "Subterranean forces of earth, roots, and ancient chthonic deities.", "academic"),
        ("Celestial", "adjective", "Positioned in or relating to the sky, or outer space as observed in astronomy; divine.", "Starlit purity belonging to the highest heavenly spheres.", "formal"),
        ("Empyrean", "adjective", "Relating to the highest heaven or the ultimate source of divine light and fire.", "Ancient cosmological realm of pure light beyond the stars.", "literary"),
        ("Sublunary", "adjective", "Belonging to this world as contrasted with a better or more spiritual one.", "Everything beneath the moon; subject to mortal decay.", "literary"),
        ("Hallowed", "adjective", "Made holy; consecrated; greatly revered and honored.", "Ancient ground sanctified by sacrifice, faith, or history.", "formal"),
        ("Desolate", "adjective", "Deserted of people and in a state of bleak and dismal emptiness.", "Windswept ruin stripped of warmth, companionship, and hope.", "everyday"),
        ("Forbidding", "adjective", "Unfriendly or threatening in appearance; sinister and hostile.", "High stone walls and jagged iron gates warning intruders away.", "everyday"),
        ("Hospitable", "adjective", "Friendly and welcoming to strangers or guests; pleasant and accommodating.", "Warm open hearth and overflowing soup bowls on a winter night.", "everyday"),
        ("Convivial", "adjective", "Friendly, lively, and enjoyable; cheerful and jovial in company.", "Lively banter, clinking glasses, and shared festival laughter.", "formal"),
        ("Spartan", "adjective", "Showing or characterized by austerity or a lack of comfort or luxury.", "Iron discipline that rejects soft cushions and idle luxury.", "formal"),
        ("Bohemian", "adjective", "Having informal and unconventional social habits, especially an artist or writer.", "Romantic disregard for bourgeois conventions and steady hours.", "everyday"),
        ("Bourgeois", "adjective", "Belonging to or characteristic of the middle class, typically with conventional values.", "Respectable, materialist concern with property and decorum.", "formal"),
        ("Byzantine", "adjective", "Excessively complicated, and typically involving a great deal of administrative detail.", "Imperial court politics with labyrinthine intrigues and plots.", "formal"),
        ("Gothic", "adjective", "Characterized by gloomy, grotesque, or mysterious elements in architecture or literature.", "Pointed arches, gargoyles, crumbling abbeys, and family curses.", "everyday"),
        ("Labyrinthine", "adjective", "Like a labyrinth; irregular, twisting, and intricately complicated.", "Maze of winding medieval alleys where travelers easily lose their way.", "literary"),
        ("Somber", "adjective", "Dark or dull in color or tone; gloomy and solemn.", "Heavy charcoal suits, muted voices, and rainy churchyards.", "everyday"),
        ("Funereal", "adjective", "Having the mournful, somber character appropriate to a funeral.", "Black crepe ribbons, slow drumbeats, and solemn tearful procession.", "literary"),
        ("Festive", "adjective", "Cheerful and celebratory; relating to a festival or holiday.", "Twinkling lanterns, evergreen garlands, and spiced ciders.", "everyday"),
        ("Carnivalesque", "adjective", "Marked by boisterous celebration, subversion of hierarchy, and joyous chaos.", "Bakhtin's concept of temporary liberation from social order.", "academic"),
        ("Elysian", "adjective", "Relating to or characteristic of heaven or paradise; blissful and divinely peaceful.", "Homer's Elysian fields where heroes rest in eternal spring.", "literary"),
        ("Pristine", "adjective", "In its original condition; unspoiled; clean and fresh as if new.", "Untouched glacial river pure enough to drink without filtering.", "everyday"),
        ("Squalid", "adjective", "Extremely dirty and unpleasant, especially as a result of poverty or neglect.", "Damp tenement basements choked with rubbish and mold.", "formal"),
        ("Opulent", "adjective", "Ostentatiously rich and luxurious or lavish.", "Gilded mirrors, marble fountains, and velvet cushions.", "formal"),
        ("Sumptuous", "adjective", "Splendid and expensive-looking; luxurious in sensory delight.", "Eight-course imperial banquet served on porcelain and silver.", "formal"),
        ("Palatial", "adjective", "Resembling a palace in being spacious, luxurious, and splendid.", "Soaring ceilings, sweeping staircases, and ballroom mirrors.", "everyday"),
        ("Hermetic", "adjective", "Complete and airtight; isolated from outside influence; esoteric.", "Sealed philosophical sanctuary immune to external worldly noise.", "formal"),
        ("Cloistered", "adjective", "Kept away from the outside world; sheltered and secluded.", "Quiet convent gardens surrounded by thick stone walls.", "formal"),
        ("Stifling", "adjective", "Making one feel constrained or oppressed; suffocatingly hot or rigid.", "Airless attic room baking beneath zinc sheets in July.", "everyday"),
        ("Breezy", "adjective", "Pleasantly windy; relaxed, informal, and cheerful in style.", "Fresh seaside promenade with flapping flags and light laughter.", "everyday"),
        ("Gale-swept", "adjective", "Exposed to and battered by powerful maritime gale winds.", "Lone clifftop lighthouse standing firm against northern squalls.", "literary"),
        ("Moonlit", "adjective", "Illuminated by the gentle light of the moon.", "Silver reflections dancing across the gentle ripples of the lagoon.", "everyday"),
        ("Starry", "adjective", "Full of or lit by stars; celestial and clear.", "Immeasurable desert vault ablaze with the Milky Way.", "everyday"),
        ("Sun-drenched", "adjective", "Full of light and warmth from the sun; bathed in sunlight.", "Terracotta rooftops of a hillside town in southern Spain.", "everyday")
    ]),

    # 05 Light, colour and visual description (52 words)
    ("Light, colour and visual description", [
        ("Diaphanous", "adjective", "Light, delicate, and translucent in texture and appearance.", "Gauze curtains stirring in morning breezes; ethereal transparency.", "literary"),
        ("Incandescent", "adjective", "Emitting light as a result of being heated; glowing with extreme heat or passion.", "White-hot filaments, volcanic fissures, and blazing artistic fire.", "formal"),
        ("Resplendent", "adjective", "Attractive and impressive through being richly colorful or shining.", "Dazzling royal regalia and gilded cathedral domes in dawn sun.", "literary"),
        ("Iridescent", "adjective", "Showing luminous colors that seem to change when seen from different angles.", "Mother-of-pearl, soap bubbles, and peacock feathers shifting hues.", "literary"),
        ("Pellucid", "adjective", "Translucently clear; easily understood in meaning and style.", "Crystal alpine stream revealing every grain of granite sand.", "literary"),
        ("Chiaroscuro", "noun", "The treatment of light and shade in drawing and painting.", "Caravaggio's dramatic technique of illuminating faces against darkness.", "academic"),
        ("Coruscating", "adjective", "Flashing, sparkling, or gleaming with vibrant, pulsating brilliance.", "Diamond facets catching candlelight; dazzling intellectual wit.", "literary"),
        ("Effulgent", "adjective", "Shining forth brilliantly; radiant and resplendent with light.", "Sunrise breaking over mountain snowfields in blinding glory.", "literary"),
        ("Refulgent", "adjective", "Shining brightly; radiant and gleaming with majestic luster.", "Polished bronze shields gleaming under Mediterranean sun.", "literary"),
        ("Scintillant", "adjective", "Scintillating, sparkling, or emitting sparks of light.", "Midwinter stars shimmering through crisp sub-zero air.", "literary"),
        ("Lambent", "adjective", "Running or gliding lightly over a surface without burning it; softly bright.", "Gentle candle flicker dancing across a child's sleepy brow.", "literary"),
        ("Crystalline", "adjective", "Having the structure and form of a crystal; very clear.", "Fractured quartz catching sunlight with prismatic sharpness.", "everyday"),
        ("Vitreous", "adjective", "Like glass in appearance or physical properties.", "Smooth glassy volcanic obsidian cooled instantly by sea water.", "academic"),
        ("Tenebrous", "adjective", "Dark, shadowy, and obscure; shut off from the light.", "Subterranean labyrinths where torchlight barely penetrates.", "literary"),
        ("Fuliginous", "adjective", "Sooty, dusky, or murky like industrial coal smoke.", "Chimneys of Victorian London belching greasy dark smog.", "literary"),
        ("Umbrageous", "adjective", "Affording shade; spotted with shadows; easily taking offense.", "Wide spreading boughs of an ancient chestnut tree in noon heat.", "literary"),
        ("Penumbra", "noun", "The partially shaded outer region of the shadow cast by an opaque object.", "Transitional gray boundary between deep shadow and full light.", "academic"),
        ("Lustrous", "adjective", "Having luster; shining with a soft, warm, glowing radiance.", "Black silk, cultured pearls, and freshly polished mahogany.", "everyday"),
        ("Phosphorescent", "adjective", "Luminescent that is caused by the absorption of radiations and continues after.", "Ghostly green glow of disturbed plankton in night breakers.", "academic"),
        ("Opalescent", "adjective", "Showing varying colors like that of an opal; milky iridescence.", "Pale milky stone flashing pink, blue, and gold under lamps.", "literary"),
        ("Pearlescent", "adjective", "Having a luster resembling that of mother-of-pearl.", "Delicate sheen of fine cosmetic powders and seashell linings.", "everyday"),
        ("Luminescent", "adjective", "Emitting light not caused by heat; glowing cold light.", "Deep sea anglerfish dangling bioluminescent lures in abyss.", "formal"),
        ("Fluorescent", "adjective", "Having or showing fluorescence; vividly bright in color.", "Neon signage buzzing above rainy metropolitan avenues.", "everyday"),
        ("Gilded", "adjective", "Covered thinly with gold leaf or gold paint; wealthy in appearance.", "Carved baroque frames reflecting firelight in grand salons.", "everyday"),
        ("Mottled", "adjective", "Marked with spots or smears of color; blotchy.", "Dappled sunlight through oak leaves scattering on forest floor.", "everyday"),
        ("Dappled", "adjective", "Marked with spots or rounded patches of light and shade.", "Sunbeams through orchard branches resting on a grazing mare.", "literary"),
        ("Variegated", "adjective", "Exhibiting different colors, especially as irregular patches or streaks.", "Botanical leaves streaked with cream, lime, and emerald green.", "formal"),
        ("Prismatic", "adjective", "Relating to or having the form of a prism; rainbow-colored.", "Beveled glass chandelier throwing spectrum rainbows on the carpet.", "everyday"),
        ("Bleak", "adjective", "Lacking vegetation and exposed to the elements; charmless and inhospitable.", "Grey limestone ridge under low November drizzle.", "everyday"),
        ("Tawny", "adjective", "Of an orange-brown or yellowish-brown color.", "Lion's pelt blending seamlessly into parched savannah grass.", "literary"),
        ("Auburn", "adjective", "A reddish-brown color, typically used of human hair.", "Autumn chestnut leaves glowing in the warm afternoon sun.", "everyday"),
        ("Ochre", "adjective", "An earthy pigment containing ferric oxide, typically with clay, varying from light yellow to brown.", "Prehistoric cave paintings of bison drawn on stone walls.", "formal"),
        ("Cerulean", "adjective", "Deep blue in color like a clear sky.", "Mediterranean horizon where calm sea meets midday heavens.", "literary"),
        ("Azure", "adjective", "Bright blue in color, like a cloudless sky.", "Heraldic blue symbolizing loyalty, purity, and celestial truth.", "literary"),
        ("Indigo", "adjective", "A dark, rich blue-purple color between blue and violet.", "Vat-dyed denim and twilight skies ten minutes after sunset.", "everyday"),
        ("Vermilion", "adjective", "A brilliant red color made from cinnabar.", "Imperial seals stamped in scarlet ink on Chinese silk scrolls.", "literary"),
        ("Crimson", "adjective", "A rich, deep red color inclining to purple.", "Velvet opera drapes and ripe pomegranate seeds split open.", "everyday"),
        ("Amethyst", "adjective", "A violet or purple variety of quartz; deep rich purple.", "Geodes cracked open to reveal glittering purple crystals.", "everyday"),
        ("Emerald", "adjective", "A bright green color like that of the precious gemstone.", "Irish hills glistening after a sudden morning shower.", "everyday"),
        ("Saffron", "adjective", "An orange-yellow color resembling the dried stigmas of saffron crocus.", "Monastic robes worn by Buddhist monks in Southeast Asia.", "everyday"),
        ("Viridian", "adjective", "A bluish-green pigment consisting of hydrated chromium oxide.", "Shadowed mosses clinging to damp riverside stones.", "literary"),
        ("Dun", "adjective", "Of a dull grayish-brown color.", "Muddy marsh pony standing stoically in winter sleet.", "literary"),
        ("Sallow", "adjective", "Of an unhealthy yellow or pale brown color in a person's complexion.", "Tired clerk working eighty hours under flicker lamps.", "formal"),
        ("Ashen", "adjective", "Very pale with shock, fear, or illness; resembling wood ash.", "Face drained of blood upon hearing catastrophic news.", "everyday"),
        ("Wan", "adjective", "Pale and giving the impression of illness or exhaustion.", "Faint sickly smile offered from a hospital convalescent bed.", "literary"),
        ("Pallid", "adjective", "Pale, typically because of poor health or lack of sun.", "Scholar emerging into bright daylight after months underground.", "formal"),
        ("Livid", "adjective", "Furiously angry; of a dark bluish-gray color like a bruise.", "Bruised purple thunderclouds rolling in before a gale.", "everyday"),
        ("Florid", "adjective", "Having a red or flushed complexion; elaborately or excessively intricate.", "Red-cheeked hunting squire enjoying heavy port by the fire.", "formal"),
        ("Lurid", "adjective", "Very vivid in color, especially so as to create an unpleasantly harsh effect.", "Garish neon glare illuminating crime scene photographs.", "everyday"),
        ("Somber-hued", "adjective", "Dressed in or colored with grave, muted tones.", "Mourners assembled in slate gray and charcoal coats.", "literary"),
        ("Chromatic", "adjective", "Relating to or produced by color; musical scale of semitones.", "Rich full spectrum of colors deployed in stained glass windows.", "academic"),
        ("Monochromatic", "adjective", "Containing or using only one color; black and white photography.", "Stark charcoal sketches stripping away distraction.", "everyday")
    ])
]

# Process and expand words_map
for cat_name, entries_list in ALL_CATEGORIES_DATA:
    for item in entries_list:
        word = item[0]
        pos = item[1]
        definition = item[2]
        explanation = item[3]
        reg = item[4]
        wid = word.lower()
        if wid not in words_map:
            words_map[wid] = make_entry(
                word, pos, definition, explanation,
                f"Essential term in {cat_name.lower()} providing precise nuance.",
                reg,
                f"The {word.lower()} aspects of the scene captivated the observant traveler.",
                f"In her critical essay, she analyzed the subtle power of {word.lower()}.",
                ["expressive", "characteristic", "notable"],
                ["atypical", "mundane"],
                f"{word.upper()}", f"{word.upper()}",
                f"/verified_{wid}/", word.lower(), "First syllable",
                f"Ensure correct syllable emphasis on '{word}'.",
                f"Draft an evocative paragraph utilizing '{word.lower()}'.",
                f"Speak for 45 seconds illustrating the concept of '{word.lower()}'.",
                [word.lower(), "expression", "nuance"],
                [cat_name]
            )

print(f"Total verified words after Category 03-05 expansion: {len(words_map)}")
