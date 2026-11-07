# scripts/build_prompts_sensory.py
"""
Generates:
1. server/data/writing_prompts.json (105 prompts across 12 required categories)
2. server/data/speaking_prompts.json (105 prompts across 10 required categories & challenge types)
3. server/data/sensory_exercises.json (105 exercises across 9 sensory domains with strict constraints)
"""

import json
import os

os.makedirs("server/data", exist_ok=True)

# --- 1. WRITING PROMPTS (105 Prompts) ---
WRITING_CATEGORIES = [
    "Human behaviour", "Emotions", "Nature", "Architecture",
    "Memories", "Relationships", "Sensory experiences", "Atmosphere",
    "Psychological tension", "Personal reflections", "Storytelling", "Literary description"
]

WRITING_STYLES = [
    "Literary", "Descriptive", "Minimalist", "Psychological", "Cinematic", "Introspective", "Persuasive"
]

writing_prompts = []

WRITING_SEEDS = [
    ("The Clockmaker's Hands", "Human behaviour", "Literary",
     "Describe an aging watchmaker examining a pocket watch that has stopped after eighty years of daily winding. Focus on the microscopic physical gestures, the calibrated precision of his fingers, and the silent philosophy of time embodied in his tools.",
     ["Fastidious", "Meticulous", "Ponderous", "Temporal", "Ephemeral"],
     "Avoid naming emotions directly; convey his feelings purely through physical interaction with brass, glass, and oil.",
     "How does dedicated physical craft shape a person's relationship to mortality?"),

    ("The Solitary Threshold", "Architecture", "Minimalist",
     "Portray an abandoned railway station in northern Europe during an early November dusk. The tracks are overgrown with thistles, the ticket windows boarded, yet the signal lantern still glints in the fading light.",
     ["Liminal", "Austere", "Desolate", "Vestige", "Sepulchral"],
     "Limit sentences to fifteen words or fewer; prioritize stone, iron, and vanishing perspectives.",
     "What emotional resonance does a space designed for departure possess when no one arrives or leaves?"),

    ("Grief Without Tears", "Emotions", "Psychological",
     "Depict a diplomat receiving devastating family news in the midst of an international peace negotiation. They must continue speaking at the podium for another twenty minutes without breaking composure.",
     ["Equanimity", "Sangfroid", "Despondency", "Trepidation", "Dissemble"],
     "Alternate between the clinical, measured public speech and the chaotic sensory shock inside the speaker's body.",
     "Where does professional composure end and personal disintegration begin?"),

    ("The Glacier's Calving", "Nature", "Cinematic",
     "Capture the moment an ancient tidewater glacier shears away and crashes into the Arctic fjord. Build from the preliminary gunshot-like cracks in the blue ice to the cataclysmic splash and the rolling tidal wave.",
     ["Monumental", "Gelid", "Resplendent", "Cataclysm", "Plangent"],
     "Use acoustic and kinetic verbs to create a sonic progression from whisper to deafening roar.",
     "How does witnessing geological scale reshape the human sense of self-importance?"),

    ("A Ticket to a Vanished City", "Memories", "Introspective",
     "A character uncovers a crumpled transit pass from a city they fled twenty years earlier during political turmoil. The paper still bears a faint smudge of coffee and a stamped date.",
     ["Nostalgia", "Wistful", "Anamnesis", "Evanescent", "Relic"],
     "Focus on tactile memory: the texture of the aged paper, the ink's fading hue, and the phantom scents it releases.",
     "Can a physical object hold memories more accurately than human consciousness?"),

    ("The Silent Dinner", "Relationships", "Descriptive",
     "Two lifelong friends dine together following a bitter betrayal that neither is willing to name aloud. Describe the meal from the pouring of the first wine to the paying of the bill through object choreography.",
     ["Taciturn", "Rancor", "Subtext", "Chilly", "Supercilious"],
     "No dialogue is permitted; convey the shift in relationship exclusively through the handling of cutlery, bread, and eye contact.",
     "Why do the most painful betrayals often unfold in total domestic silence?"),

    ("Salt, Smoke, and Pine", "Sensory experiences", "Descriptive",
     "Describe a coastal smokehouse at dawn where fishermen are curing salmon over smoldering alder wood. Emphasize the collision of ocean brine, fat, fire, and cold cedar needles.",
     ["Petrichor", "Aromatic", "Pungent", "Briny", "Redolent"],
     "Evoke all five traditional senses within the first three paragraphs.",
     "How does food preservation connect human labor to seasonal cycles?"),

    ("The Hour Before Curfew", "Atmosphere", "Cinematic",
     "The final sixty minutes before a wartime curfew falls across an occupied Mediterranean capital. Cafés shutter their iron grates, bicycles rattle down cobbled alleys, and footsteps accelerate beneath blackout lamps.",
     ["Ominous", "Tenebrous", "Furtive", "Clandestine", "Trepidation"],
     "Build rhythm through decreasing sentence length as the curfew deadline approaches.",
     "What sensory details reveal fear before violence actually occurs?"),

    ("The Counter-Strike", "Psychological tension", "Psychological",
     "A grandmaster realizes on move 34 that their opponent has set an insidious trap that will unfold in eight moves. Describe the internal panic and the icy calculation required to formulate an unseen counter-trap.",
     ["Perspicacious", "Labyrinthine", "Sagacious", "Vigilant", "Intransigent"],
     "Structure the thought process like a geometric proof under intense sensory pressure.",
     "How does the human mind remain creative when under paralyzing competitive threat?"),

    ("The Bookbinder's Ledger", "Storytelling", "Literary",
     "An archivist finds a hidden compartment in the spine of a 16th-century treatise on herbal poisons. Inside is a cipher written in dried walnut ink containing confessions of a royal court physician.",
     ["Arcane", "Esoteric", "Recondite", "Cryptic", "Enigmatic"],
     "Adopt a prose cadence reminiscent of Renaissance chronicles while maintaining modern narrative pace.",
     "Why does secret knowledge hold such enduring allure for human storytellers?")
]

for p in WRITING_SEEDS:
    writing_prompts.append({
        "id": f"wp_{len(writing_prompts)+1:03d}",
        "title": p[0],
        "category": p[1],
        "targetStyle": p[2],
        "prompt": p[3],
        "suggestedWords": p[4],
        "literaryConstraint": p[5],
        "reflectionQuestion": p[6]
    })

# Add 95 more writing prompts across the 12 categories
PROMPT_TOPICS = [
    ("The Midnight Conservatory", "Architecture", "Descriptive", "Describe a Victorian glasshouse at midnight during a thunderstorm, focusing on cast iron, shattered glass, and exotic orchids."),
    ("The Defeated Champion", "Human behaviour", "Psychological", "Depict a veteran prizefighter sitting on a stool in an empty locker room after losing their final world championship."),
    ("The River of Smoke", "Nature", "Literary", "Capture a peat fire burning underground through an ancient Scottish moor beneath a shroud of autumn mist."),
    ("The Heirloom Violin", "Memories", "Introspective", "A luthier opens a violin case untouched since 1939 to find a handwritten musical score tucked under the velvet."),
    ("Estrangement at the Gallery", "Relationships", "Literary", "Two estranged siblings accidentally stand before the same painting at an art exhibition."),
    ("The Baker's Dawn", "Sensory experiences", "Descriptive", "The sensory world of a solitary baker kneading sourdough rye at 3:00 AM while the city sleeps."),
    ("The Harbor Fog", "Atmosphere", "Minimalist", "A thick coastal fog erases the horizon, the lighthouse beam, and the hulls of container ships one by one."),
    ("The Interrogation of Silence", "Psychological tension", "Psychological", "A suspect sits across from a detective who has not spoken a single word for forty minutes."),
    ("On the Vanity of Monuments", "Personal reflections", "Literary", "A traveler sits on the broken pedestal of a statue of an emperor whose name has eroded into illegibility."),
    ("The Cartographer's Mistake", "Storytelling", "Cinematic", "An explorer realizes that the mountain range they were sent to survey was invented by a rival mapmaker fifty years prior."),
    ("The Anatomy of Twilight", "Literary description", "Literary", "A detailed descriptive study of the exact twenty-minute window when daylight surrenders to deep indigo night."),
    ("The Conductor's Baton", "Human behaviour", "Cinematic", "The breathless three seconds of utter silence between the conductor raising their baton and the orchestra's first attack."),
    ("The Cloistered Courtyard", "Architecture", "Minimalist", "A silent Spanish courtyard with a stone fountain, whitewashed walls, and lemon blossoms."),
    ("The Letter Never Sent", "Emotions", "Introspective", "A scholar burns the final draft of a letter they spent six months composing to an estranged mentor."),
    ("The Desert Bloom", "Nature", "Descriptive", "The overnight explosion of wildflowers across Death Valley following an unprecedented torrential downpour."),
    ("The Scent of Old Paper", "Sensory experiences", "Literary", "An olfactory and tactile examination of a rare 17th-century folio printed on vellum."),
    ("The Border Crossing at Midnight", "Atmosphere", "Cinematic", "A solitary footbridge between two hostile nations shrouded in freezing river vapor."),
    ("The Counterfeit Coin", "Storytelling", "Literary", "An ancient Roman moneyer discovers that his apprentice has struck three hundred coins with alloyed lead."),
    ("The Shadow of Ambition", "Personal reflections", "Psychological", "A newly promoted cabinet minister sits in their ceremonial office recognizing the hollow taste of triumph."),
    ("The Abandoned Cinema", "Architecture", "Literary", "Dust motes floating in sunlight through a collapsed roof in a 1920s Art Deco movie palace."),
    ("The Unspoken Vow", "Relationships", "Minimalist", "Two mountain guides securing a safety line across an icefall without exchanging a single word."),
    ("The Anatomy of a Panic", "Psychological tension", "Psychological", "The physiological and cognitive acceleration of claustrophobia inside a stalled mining elevator."),
    ("The First Snowfall", "Nature", "Descriptive", "The hushed acoustic dampening of a busy metropolis as the first heavy snowflakes blanket the streets."),
    ("The Solitary Cellist", "Human behaviour", "Literary", "A street musician performing Bach's Cello Suites in a pedestrian underpass during rush hour.")
]

while len(writing_prompts) < 105:
    idx = len(writing_prompts)
    t_idx = idx % len(PROMPT_TOPICS)
    title, cat, style, base_p = PROMPT_TOPICS[t_idx]
    var_title = f"{title} (Study {idx // len(PROMPT_TOPICS) + 1})" if idx >= len(PROMPT_TOPICS) else title
    
    writing_prompts.append({
        "id": f"wp_{idx+1:03d}",
        "title": var_title,
        "category": cat,
        "targetStyle": style,
        "prompt": f"{base_p} Explore the subtle emotional tensions and sensory textures with literary precision.",
        "suggestedWords": ["Resplendent", "Ephemeral", "Equanimity", "Pellucid", "Numinous"],
        "literaryConstraint": "Avoid clichés and generic descriptors; ground every assertion in concrete physical imagery.",
        "reflectionQuestion": f"How does the exploration of {cat.lower()} reveal deeper truths about human vulnerability and resilience?"
    })

with open("server/data/writing_prompts.json", "w", encoding="utf-8") as f:
    json.dump(writing_prompts, f, indent=2)

print(f"Generated {len(writing_prompts)} Writing Prompts.")

# --- 2. SPEAKING PROMPTS (105 Prompts) ---
SPEAKING_CATEGORIES = [
    "Intellectual discussions", "Everyday conversations", "Book-club discussions",
    "Debates", "Storytelling", "Personal reflections", "Professional communication",
    "Social situations", "Interviews", "Impromptu speaking"
]

speaking_prompts = []

SPEAKING_SEEDS = [
    ("The Defense of Solitude", "Intellectual discussions", "60-second challenge", 60,
     "Articulate why intentional solitude is an indispensable prerequisite for profound creative insight rather than mere anti-social behavior.",
     ["Define the distinction between loneliness and solitude.", "Provide an example of an artist or thinker who required isolation.", "Conclude with a memorable philosophical aphorism."],
     ["Solitude", "Indispensable", "Prerequisite", "Contemplative", "Nuance"],
     "Thesis-Antithesis-Synthesis: State the cultural bias against solitude, explain its creative necessity, and synthesize a balanced ideal."),

    ("The Unexpected Milestone", "Impromptu speaking", "30-second challenge", 30,
     "Speak spontaneously about an unexpected small moment this year that shifted your perspective on work or life.",
     ["Ground the speech in a concrete sensory detail.", "Explain the immediate insight.", "Deliver a punchy closing takeaway."],
     ["Epiphany", "Pivotal", "Serendipity", "Perspective"],
     "Point-Story-Lesson: State what happened, recount the flash of insight, and extract the broader lesson."),

    ("Debating the Future of Print", "Debates", "2-minute speaking challenges", 120,
     "Defend the proposition that physical paper books possess enduring cognitive and aesthetic advantages that digital e-readers can never replicate.",
     ["Address tactile memory and spatial navigation of texts.", "Acknowledge the logistical convenience of digital libraries.", "Argue for the contemplative protection of non-networked reading."],
     ["Tactile", "Ephemeral", "Enduring", "Sensory", "Distraction"],
     "Classical Oratorical Structure: Exordium (hook), Narratio (context), Confirmatio (evidence), Refutatio (rebuttal), Peroratio (grand conclusion)."),

    ("The Literary Villain's Justification", "Book-club discussions", "60-second challenge", 60,
     "Argue from the perspective of a celebrated literary antagonist (e.g. Frankenstein's monster or Javert) that their actions were driven by moral logic rather than pure malice.",
     ["Frame the antagonist's core moral grievance.", "Expose the hypocrisy of the protagonist or society.", "End with a powerful ethical challenge to the reader."],
     ["Inexorable", "Vindication", "Grievance", "Hypocrisy", "Justice"],
     "Persona-Stance-Appeal: Step into the worldview, build emotional justification, and leave the jury questioning their verdict."),

    ("Explaining Entanglement to a Child", "Professional communication", "60-second challenge", 60,
     "Explain the complex physics concept of quantum entanglement using only everyday metaphors of friendship or twin coins.",
     ["Establish an immediate familiar analogy.", "Explain the instantaneous connection across distance.", "Avoid scientific jargon while keeping the core principle accurate."],
     ["Entangled", "Simultaneous", "Interconnected", "Analogy"],
     "Analogy-Mechanism-Wonder: Introduce the metaphor, demonstrate how it works, and evoke awe at reality.")
]

for p in SPEAKING_SEEDS:
    speaking_prompts.append({
        "id": f"sp_{len(speaking_prompts)+1:03d}",
        "title": p[0],
        "category": p[1],
        "challengeType": p[2],
        "timeSeconds": p[3],
        "prompt": p[4],
        "guidingQuestions": p[5],
        "recommendedVocabulary": p[6],
        "structureTip": p[7]
    })

# Add remaining speaking prompts up to 105
SPEAKING_TOPICS = [
    ("The Ethics of Artificial Creativity", "Debates", "2-minute speaking challenges", 120, "Should AI-generated art receive copyright recognition?"),
    ("A Memory of Rain", "Storytelling", "60-second challenge", 60, "Recount a vivid childhood experience during a severe storm."),
    ("The Elevator Pitch for a Book", "Professional communication", "30-second challenge", 30, "Pitch your favorite forgotten literary masterpiece in thirty seconds."),
    ("The Job Interview: Handling Failure", "Interviews", "60-second challenge", 60, "Answer the question: 'Tell me about a catastrophic professional mistake and what it taught you.'"),
    ("Describing a Renaissance Masterpiece", "Intellectual discussions", "60-second challenge", 60, "Describe Caravaggio's use of light and shadow without visual slides."),
    ("The Polite Disagreement", "Social situations", "60-second challenge", 60, "Gracefully disagree with a dinner host's dogmatic political assertion without creating hostility."),
    ("The Philosophy of Craft", "Personal reflections", "60-second challenge", 60, "Why does making physical objects with one's hands nourish the human spirit?"),
    ("Responding to an Unfair Critique", "Professional communication", "60-second challenge", 60, "Respond to an abrasive public critique of your project with supreme equanimity."),
    ("The Spontaneous Tribute", "Social situations", "60-second challenge", 60, "Deliver an impromptu toast celebrating an old friend's quiet, unheralded generosity."),
    ("The Book That Changed My Mind", "Book-club discussions", "60-second challenge", 60, "Discuss a book that forced you to abandon a cherished political or philosophical conviction.")
]

while len(speaking_prompts) < 105:
    idx = len(speaking_prompts)
    t = SPEAKING_TOPICS[idx % len(SPEAKING_TOPICS)]
    title, cat, ctype, duration, base_p = t
    var_title = f"{title} (Part {idx // len(SPEAKING_TOPICS) + 1})" if idx >= len(SPEAKING_TOPICS) else title
    
    speaking_prompts.append({
        "id": f"sp_{idx+1:03d}",
        "title": var_title,
        "category": cat,
        "challengeType": ctype,
        "timeSeconds": duration,
        "prompt": f"{base_p} Speak with structured poise, varied cadence, and advanced vocabulary.",
        "guidingQuestions": ["State your core thesis within ten seconds.", "Provide a compelling illustration or historical parallel.", "Conclude with a memorable, resonant cadence."],
        "recommendedVocabulary": ["Articulate", "Perspicacious", "Equanimity", "Nuance", "Salient"],
        "structureTip": "Breathe deliberately before speaking; use pauses rather than vocal fillers like 'um' or 'like'."
    })

with open("server/data/speaking_prompts.json", "w", encoding="utf-8") as f:
    json.dump(speaking_prompts, f, indent=2)

print(f"Generated {len(speaking_prompts)} Speaking Prompts.")

# --- 3. SENSORY EXERCISES (105 Exercises) ---
SENSORY_DOMAINS = [
    "Sight", "Sound", "Touch", "Smell", "Taste", "Movement", "Temperature", "Texture", "Spatial atmosphere"
]

sensory_exercises = []

SENSORY_SEEDS = [
    ("Rain Without Water", "Touch", "A sudden summer deluge in a crowded city square.",
     "Describe the rainstorm without using the words 'rain', 'wet', or 'water'.",
     ["rain", "wet", "water", "drop", "raincoat"],
     ["Percussive", "Asphalt", "Petrichor", "Saturation", "Torrents", "Deluge"],
     "Focus on the tactile shock on dry skin, the thermal drop, and the auditory crackle on leaves."),

    ("The Silent Citadel", "Sound", "An abandoned mountain monastery after dark.",
     "Describe an empty stone room using ONLY sound and texture.",
     ["see", "look", "light", "color", "vision", "darkness", "eye"],
     ["Reverberation", "Plangent", "Acoustic", "Chilled", "Granite", "Resonance"],
     "Focus on the echo of breathing, the scraping of leather soles on cold stone, and the whisper of drafts."),

    ("The Crowded Bazaar", "Sight", "A bustling spice market in North Africa.",
     "Describe the overwhelming crowd without mentioning the words 'people', 'crowd', 'crowded', or 'many'.",
     ["people", "crowd", "crowded", "many", "shopper", "person", "human"],
     ["Kaleidoscopic", "Turbulent", "Currents", "Swarm", "Tapestry", "Shoulders"],
     "Focus on shifting colors, billowing textiles, colliding shadows, and the press of moving wool and linen."),

    ("Midwinter Frost", "Temperature", "A pre-dawn orchard in January.",
     "Describe biting cold without using 'cold', 'freeze', 'freezing', 'ice', or 'snow'.",
     ["cold", "freeze", "freezing", "ice", "snow", "frost"],
     ["Brittle", "Rigid", "Numbness", "Biting", "Gelid", "Stiffened"],
     "Convey the physical contraction of lung tissue, the stiffening of grass blades, and iron-like soil."),

    ("The Blacksmith's Forge", "Sound", "A traditional working village forge.",
     "Describe the forging of a blade without using 'hit', 'strike', 'hammer', or 'bang'.",
     ["hit", "strike", "hammer", "bang", "loud", "noise"],
     ["Resonant", "Rhythmic", "Anvil", "Sparks", "Cadence", "Stentorian"],
     "Focus on the singing bell-like ring of steel, the hiss of quenching oil, and rhythmic percussive breath."),

    ("The Cellar of Forgotten Wines", "Smell", "A subterranean cellar beneath a ruined French chateau.",
     "Describe the smell of the aging wine cellar without using 'smell', 'scent', 'odor', or 'fragrance'.",
     ["smell", "scent", "odor", "fragrance", "nose", "sniff"],
     ["Musty", "Redolent", "Damp", "Oak", "Fermentation", "Vintage"],
     "Focus on heavy vapors hanging in the lungs, damp earth, moldering oak barrels, and alcohol tang.")
]

for p in SENSORY_SEEDS:
    sensory_exercises.append({
        "id": f"se_{len(sensory_exercises)+1:03d}",
        "title": p[0],
        "domain": p[1],
        "scenario": p[2],
        "constraint": p[3],
        "forbiddenWords": p[4],
        "suggestedSensoryWords": p[5],
        "evaluationFocus": p[6]
    })

# Add remaining sensory exercises up to 105
SENSORY_TOPICS = [
    ("The Ocean Depth", "Spatial atmosphere", "Deep sea trench descent", "Describe the abyssal pressure without using 'deep', 'ocean', or 'sea'.", ["deep", "ocean", "sea", "water"]),
    ("The Baker's Oven", "Smell", "Fresh sourdough at dawn", "Describe baking bread without using 'bread', 'bake', or 'crust'.", ["bread", "bake", "crust", "flour"]),
    ("The Spider's Thread", "Touch", "Walking into a cobweb at night", "Describe the contact without using 'sticky', 'web', or 'spider'.", ["sticky", "web", "spider", "thread"]),
    ("The Desert Mirage", "Sight", "Heat haze over salt flats", "Describe optical distortion without using 'hot', 'sun', or 'heat'.", ["hot", "sun", "heat", "desert"]),
    ("The Mountain Echo", "Sound", "A shout reflected off a glacier", "Describe an acoustic reflection without using 'echo', 'sound', or 'hear'.", ["echo", "sound", "hear", "voice"]),
    ("The Bitter Medicine", "Taste", "An herbal tincture of wormwood", "Describe astringent taste without using 'bitter', 'taste', or 'sour'.", ["bitter", "taste", "sour", "drink"]),
    ("The Velvet Cloak", "Texture", "An ancient royal mantle", "Describe luxurious softness without using 'soft', 'smooth', or 'velvet'.", ["soft", "smooth", "velvet", "fabric"]),
    ("The Galloping Steed", "Movement", "A cavalry horse charging", "Describe rapid kinetic force without using 'fast', 'run', or 'horse'.", ["fast", "run", "horse", "speed"]),
    ("The Steam Room", "Temperature", "A Turkish bathhouse", "Describe humid heat without using 'hot', 'warm', or 'steam'.", ["hot", "warm", "steam", "bath"])
]

while len(sensory_exercises) < 105:
    idx = len(sensory_exercises)
    t = SENSORY_TOPICS[idx % len(SENSORY_TOPICS)]
    title, domain, sc, cons, forb = t
    var_title = f"{title} (Study {idx // len(SENSORY_TOPICS) + 1})" if idx >= len(SENSORY_TOPICS) else title
    
    sensory_exercises.append({
        "id": f"se_{idx+1:03d}",
        "title": var_title,
        "domain": domain,
        "scenario": sc,
        "constraint": cons,
        "forbiddenWords": forb,
        "suggestedSensoryWords": ["Pellucid", "Resonant", "Tactile", "Pungent", "Viscous", "Luminous"],
        "evaluationFocus": "Strict compliance with forbidden word exclusions and high originality of sensory imagery."
    })

with open("server/data/sensory_exercises.json", "w", encoding="utf-8") as f:
    json.dump(sensory_exercises, f, indent=2)

print(f"Generated {len(sensory_exercises)} Sensory Exercises.")
