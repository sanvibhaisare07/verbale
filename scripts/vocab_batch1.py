# scripts/vocab_batch1.py
# Batch 1: Categories 1-5 (Emotions, Personality, Nature, Atmosphere, Light & Colour)
# Total targets: ~260 words

WORDS_BATCH_1 = [
    # 1. Emotions and feelings
    {
        "word": "Ineffable", "pos": "adjective",
        "definition": "Too extraordinary, profound, or sacred to be expressed in spoken words.",
        "explanation": "Refers to feelings, experiences, or sublime beauty that defy the limitations of human speech.",
        "nuance": "Carries a transcendent or reverence-filled weight, unlike 'indescribable' which can be colloquial.",
        "register": "literary",
        "examples": [
            "Standing before the vast expanse of the frozen valley, an ineffable serenity settled over the travelers.",
            "There was an ineffable sadness in the final chords of the cello suite."
        ],
        "synonyms": ["indescribable", "unutterable", "transcendent", "inexpressible"],
        "antonyms": ["definable", "articulable", "describable", "mundane"],
        "britishPronunciation": "in-EF-uh-buhl", "americanPronunciation": "in-EF-uh-buhl",
        "ipa": "/ɪnˈɛf.ə.bəl/", "syllables": "in-ef-fa-ble", "stress": "Second syllable (ef)",
        "mistake": "Avoid using 'ineffable' for mild or mundane surprises; it implies awe or deep emotional elevation.",
        "writingExercise": "Write a passage describing the moment an artist finishes their life's masterpiece using 'ineffable'.",
        "speakingExercise": "Speak for one minute about an encounter with nature that left you speechless.",
        "related": ["ineffability", "effable", "sublime"],
        "categories": ["Emotions and feelings", "Atmosphere and ambience"]
    },
    {
        "word": "Ennui", "pos": "noun",
        "definition": "A profound feeling of listlessness and dissatisfaction arising from lack of interest or spiritual emptiness.",
        "explanation": "Far deeper than simple boredom; it describes an existential weariness with everyday life.",
        "nuance": "Has French philosophical connotations of sophisticated world-weariness.",
        "register": "literary",
        "examples": [
            "The relentless rain and confinement bred a suffocating sense of afternoon ennui.",
            "Despite her immense worldly success, she struggled with a persistent, quiet ennui."
        ],
        "synonyms": ["tedium", "listlessness", "world-weariness", "languor"],
        "antonyms": ["enthusiasm", "vitality", "animation", "exuberance"],
        "britishPronunciation": "on-WEE", "americanPronunciation": "ahn-WEE",
        "ipa": "/ɒnˈwiː/", "syllables": "en-nui", "stress": "Second syllable (nui)",
        "mistake": "Often mispronounced as 'en-yew-eye'; pronounce it with French cadence 'ahn-WEE'.",
        "writingExercise": "Draft a character study of a retired diplomat experiencing aristocratic ennui.",
        "speakingExercise": "Explain the difference between trivial boredom and existential ennui.",
        "related": ["taedium vitae", "apathy", "melancholy"],
        "categories": ["Emotions and feelings", "Human personality and character"]
    },
    {
        "word": "Catharsis", "pos": "noun",
        "definition": "The process of releasing, and thereby providing relief from, strong or repressed emotions.",
        "explanation": "Originally an Aristotelian dramatic term describing the purification of pity and fear.",
        "nuance": "Implies emotional renewal following intense psychological confrontation or creative output.",
        "register": "academic",
        "examples": [
            "Writing the memoir served as an unexpected catharsis after years of suppressed grief.",
            "The tragedy's devastating climax delivered a collective catharsis to the hushed theater."
        ],
        "synonyms": ["purge", "purgation", "liberation", "emotional release"],
        "antonyms": ["suppression", "repression", "inhibition", "constriction"],
        "britishPronunciation": "kuh-THAH-sis", "americanPronunciation": "kuh-THAR-sis",
        "ipa": "/kəˈθɑː.sɪs/", "syllables": "ca-thar-sis", "stress": "Second syllable (thar)",
        "mistake": "Do not confuse with 'cataclysm', which refers to violent political or geologic upheaval.",
        "writingExercise": "Write a scene in which a musician achieves catharsis during a stormy improvisational performance.",
        "speakingExercise": "Discuss whether modern storytelling still provides true emotional catharsis.",
        "related": ["cathartic", "purgative", "sublimation"],
        "categories": ["Emotions and feelings", "Literature and storytelling"]
    },
    {
        "word": "Equanimity", "pos": "noun",
        "definition": "Mental calmness, composure, and evenness of temper, especially in a difficult or perilous situation.",
        "explanation": "A deeply rooted internal equilibrium that remains unperturbed by external chaos.",
        "nuance": "Signifies active self-discipline and wisdom rather than passive indifference.",
        "register": "formal",
        "examples": [
            "The captain navigated the impending collision with astonishing equanimity.",
            "She accepted both praise and vitriolic criticism with the same unshakable equanimity."
        ],
        "synonyms": ["serenity", "sangfroid", "aplomb", "composure", "imperturbability"],
        "antonyms": ["agitation", "perturbation", "frenzy", "hysteria"],
        "britishPronunciation": "ek-wuh-NIM-ih-tee", "americanPronunciation": "ee-kwuh-NIM-ih-tee",
        "ipa": "/ˌɛk.wəˈnɪm.ɪ.ti/", "syllables": "e-qua-nim-i-ty", "stress": "Third syllable (nim)",
        "mistake": "Do not confuse with 'equality'; equanimity specifically refers to calmness of mind.",
        "writingExercise": "Describe a surgeon operating under failing hospital generators with profound equanimity.",
        "speakingExercise": "Share a strategy you employ to preserve equanimity during stressful deadlines.",
        "related": ["equanimous", "equilibrium", "sangfroid"],
        "categories": ["Emotions and feelings", "Human personality and character"]
    },
    {
        "word": "Malaise", "pos": "noun",
        "definition": "A general feeling of discomfort, illness, or unease whose exact cause is difficult to identify.",
        "explanation": "Can describe both an individual physical or psychological low and a collective cultural condition.",
        "nuance": "Differs from acute illness; it is vague, lingering, and pervasive.",
        "register": "formal",
        "examples": [
            "A vague, lingering malaise permeated the department in the weeks following the merger.",
            "He could not diagnose the spiritual malaise that drained his once formidable creative drive."
        ],
        "synonyms": ["unease", "disquiet", "discontent", "melancholy", "indisposition"],
        "antonyms": ["well-being", "vigor", "contentment", "vitality"],
        "britishPronunciation": "muh-LAYZ", "americanPronunciation": "muh-LAYZ",
        "ipa": "/məˈleɪz/", "syllables": "ma-laise", "stress": "Second syllable (laise)",
        "mistake": "Often misused as a synonym for specific diseases; it is a subjective symptom or atmospheric gloom.",
        "writingExercise": "Depict the creeping social malaise inside a fading coastal resort town.",
        "speakingExercise": "Reflect on how modern hyperconnectivity might contribute to societal malaise.",
        "related": ["malady", "unrest", "lethargy"],
        "categories": ["Emotions and feelings", "Atmosphere and ambience"]
    },
    {
        "word": "Trepidation", "pos": "noun",
        "definition": "A feeling of fear or agitation about something that may happen.",
        "explanation": "Anticipatory dread characterized by nervous hesitation and trembling apprehension.",
        "nuance": "Differs from terror; trepidation happens before the event, in contemplation.",
        "register": "formal",
        "examples": [
            "He opened the sealed diplomatic envelope with perceptible trepidation.",
            "Despite her inner trepidation, she stepped forward onto the debate stage with steady poise."
        ],
        "synonyms": ["apprehension", "dread", "consternation", "foreboding", "qualm"],
        "antonyms": ["confidence", "equanimity", "assurance", "fearlessness"],
        "britishPronunciation": "trep-ih-DAY-shuhn", "americanPronunciation": "trep-uh-DAY-shuhn",
        "ipa": "/ˌtrɛp.ɪˈdeɪ.ʃən/", "syllables": "trep-i-da-tion", "stress": "Third syllable (da)",
        "mistake": "Do not confuse with 'intrepidity', which is fearless courage.",
        "writingExercise": "Describe an archaeologist stepping into a tomb untouched for three millennia with trepidation.",
        "speakingExercise": "Recount a pivotal moment in your life where trepidation preceded great triumph.",
        "related": ["intrepid", "tremor", "apprehensive"],
        "categories": ["Emotions and feelings", "Fear and anxiety"]
    },
    {
        "word": "Solicitude", "pos": "noun",
        "definition": "Care or concern for someone or something, marked by attentive devotion.",
        "explanation": "An earnest, tender regard for another's well-being or comfort.",
        "nuance": "More intimate and deliberate than general 'concern'; suggests protective kindness.",
        "register": "literary",
        "examples": [
            "Her persistent solicitude comforted him during the arduous convalescence.",
            "He inquired after the foreign ambassador with ceremonial yet genuine solicitude."
        ],
        "synonyms": ["attentiveness", "consideration", "tenderness", "watchfulness"],
        "antonyms": ["indifference", "neglect", "callousness", "unconcern"],
        "britishPronunciation": "suh-LIS-ih-tyood", "americanPronunciation": "suh-LIS-ih-tood",
        "ipa": "/səˈlɪs.ɪ.tjuːd/", "syllables": "so-lic-i-tude", "stress": "Second syllable (lic)",
        "mistake": "Do not confuse with 'solitude' (being alone); solicitude means caring concern.",
        "writingExercise": "Compose a letter expressing tender solicitude to a grieving companion.",
        "speakingExercise": "Discuss the boundary between genuine solicitude and overbearing interference.",
        "related": ["solicitous", "solicit", "solicitor"],
        "categories": ["Emotions and feelings", "Relationships and social behaviour"]
    },
    {
        "word": "Despondency", "pos": "noun",
        "definition": "A state of low spirits in which hope seems utterly exhausted.",
        "explanation": "A bleak despair characterized by passive surrender to circumstance.",
        "nuance": "Unlike temporary disappointment, despondency implies an eclipse of optimism.",
        "register": "formal",
        "examples": [
            "After the third manuscript rejection, a paralyzing despondency enveloped him.",
            "She fought back the rising tide of despondency by returning rigorously to her daily studies."
        ],
        "synonyms": ["dejection", "hopelessness", "despair", "disconsolateness"],
        "antonyms": ["buoyancy", "optimism", "hopefulness", "cheerfulness"],
        "britishPronunciation": "dih-SPON-duhn-see", "americanPronunciation": "dih-SPAN-duhn-see",
        "ipa": "/dɪˈspɒn.dən.si/", "syllables": "de-spon-den-cy", "stress": "Second syllable (spon)",
        "mistake": "Often misspelled as 'despondancy'; note the 'e' before the 'ncy'.",
        "writingExercise": "Contrast a character's outward public composure with their private despondency.",
        "speakingExercise": "How can literature help a person overcome moments of acute despondency?",
        "related": ["despondent", "despond", "forlorn"],
        "categories": ["Emotions and feelings", "Sadness and melancholy"]
    },
    {
        "word": "Euphoria", "pos": "noun",
        "definition": "A feeling or state of intense excitement and overwhelming happiness.",
        "explanation": "An ecstatic surge of positive emotion, often heightened and buoyant.",
        "nuance": "Often implies a temporary, exalted emotional peak rather than enduring peace.",
        "register": "everyday",
        "examples": [
            "The final whistle ignited an uncontrollable wave of euphoria across the stadium.",
            "Initial entrepreneurial euphoria gradually gave way to the sobering reality of daily operations."
        ],
        "synonyms": ["ecstasy", "elation", "rapture", "exultation", "jubilation"],
        "antonyms": ["dysphoria", "despair", "misery", "melancholy"],
        "britishPronunciation": "yoo-FOR-ee-uh", "americanPronunciation": "yoo-FOR-ee-uh",
        "ipa": "/juːˈfɔː.ri.ə/", "syllables": "eu-pho-ri-a", "stress": "Second syllable (pho)",
        "mistake": "Avoid using for mild pleasure; euphoria represents peak, intoxicating joy.",
        "writingExercise": "Capture the sensory rush of artistic euphoria upon finishing an ambitious canvas.",
        "speakingExercise": "Describe an accomplishment that triggered genuine euphoria in your life.",
        "related": ["euphoric", "dysphoria", "ecstatic"],
        "categories": ["Emotions and feelings", "Happiness and positivity"]
    },
    {
        "word": "Melancholia", "pos": "noun",
        "definition": "Deep, pensive, and long-lasting sadness or contemplative dejection.",
        "explanation": "A romantic or philosophical temperament drawn to brooding reflections on mortality and memory.",
        "nuance": "More poetic, sustained, and aestheticized than clinical depression.",
        "register": "literary",
        "examples": [
            "The sonata possessed a brooding melancholia that resonated long after the notes ceased.",
            "Autumn always roused in him a sweet, solitary melancholia."
        ],
        "synonyms": ["wistfulness", "pensiveness", "gloom", "lugubriousness"],
        "antonyms": ["joviality", "mirth", "ebullience", "gaiety"],
        "britishPronunciation": "mel-uhn-KOH-lee-uh", "americanPronunciation": "mel-uhn-KAH-lee-uh",
        "ipa": "/ˌmɛl.ənˈkəʊ.li.ə/", "syllables": "mel-an-cho-li-a", "stress": "Third syllable (cho)",
        "mistake": "Do not treat as a trivial synonym for bad mood; it denotes a poetic, reflective melancholy.",
        "writingExercise": "Describe the architecture of an ancient library suffused with autumn melancholia.",
        "speakingExercise": "Discuss why many great poets consider melancholia to be a profound creative catalyst.",
        "related": ["melancholy", "melancholic", "saturnine"],
        "categories": ["Emotions and feelings", "Sadness and melancholy"]
    }
]
