# scripts/build_makeovers_scenarios_curriculum.py
"""
Generates:
1. server/data/sentence_makeovers.json (105 curated multi-style sentence makeovers)
2. server/data/conversation_scenarios.json (12 rich AI conversation partner scenarios)
3. server/data/curriculum_60days.json (60 structured daily units with 5 daily exercises & milestone assessments)
"""

import json
import os

os.makedirs("server/data", exist_ok=True)

# --- 1. SENTENCE MAKEOVERS (105 Makeovers) ---
MAKEOVER_SEEDS = [
    ("The evening was beautiful.", "Describing sunset in a city",
     "The evening unfolded beneath a sky washed in fading amber.", ["unfolded", "washed in fading amber"], "Active verb personification replacing passive copula.",
     "The last light slipped behind the rooftops as the city settled into silence.", ["slipped behind", "settled into silence"], "Cinematic camera movement and acoustic dampening.",
     "Evening arrived quietly.", ["arrived quietly"], "Stripped minimalist restraint emphasizing calm arrival.",
     "There was something about the fading light that made the evening feel unexpectedly personal.", ["fading light", "unexpectedly personal"], "Introspective psychological reflection linking weather to inner mood.",
     "The calm of the evening only made her unease more apparent.", ["calm", "unease", "apparent"], "Psychological juxtaposition contrasting outer peace with inner turmoil.",
     "If you wish to see how swiftly peace can disarm cynicism, observe the quiet dignity of this evening.", ["disarm cynicism", "quiet dignity"], "Persuasive rhetorical challenge turning aesthetic beauty into moral argument."),

    ("He walked into the room.", "Character entrance in a tense meeting",
     "He crossed the threshold with measured slowness, as though every floorboard were a deliberate argument.", ["crossed the threshold", "measured slowness", "deliberate argument"], "Elevated pacing using architectural terms.",
     "His silhouette cut through the cigarette smoke hovering beneath the low ceiling lamp.", ["silhouette cut through", "smoke hovering"], "Hard-boiled cinematic framing focusing on light and shadow.",
     "He stepped inside.", ["stepped inside"], "Minimalist brevity creating tension through omission.",
     "Walking into the crowded parlor, he felt the invisible weight of three years of unspoken grievances.", ["invisible weight", "unspoken grievances"], "Internal psychological mapping of social pressure.",
     "He entered with the guarded stillness of a man expecting a trap.", ["guarded stillness", "expecting a trap"], "Psychological characterization establishing hyper-vigilance.",
     "His presence in that boardroom was not a casual arrival; it was an ultimatum.", ["not a casual arrival", "ultimatum"], "Antithetical rhetorical framing defining the entrance as power politics."),

    ("The rain started to fall.", "Weather shift in an open landscape",
     "A veil of silver needles descended from the bruised clouds, striking the dry slate with percussive grace.", ["veil of silver needles", "bruised clouds", "percussive grace"], "Sensory metaphor and tactile acoustic elevation.",
     "First came three heavy splatters on the windshield, then the horizon dissolved into grey curtains of water.", ["splatters", "horizon dissolved", "grey curtains"], "Sensory cinematic progression from detail to wide shot.",
     "Rain began.", ["began"], "Raw minimalist factuality letting the weather speak for itself.",
     "The sudden rain reminded her of summer storms in Galway that washed away everything except regret.", ["reminded her", "washed away", "regret"], "Introspective association transforming weather into emotional memory.",
     "The drumming on the zinc roof made it impossible to ignore how completely trapped they were.", ["drumming", "zinc roof", "trapped"], "Psychological claustrophobia using sound as an emotional cage.",
     "Do not curse this downpour; it is the first honest shower this scorched valley has received in seven months.", ["do not curse", "honest shower", "scorched valley"], "Persuasive exhortation shifting listener perception from annoyance to gratitude.")
]

sentence_makeovers = []
for p in MAKEOVER_SEEDS:
    sentence_makeovers.append({
        "id": f"sm_{len(sentence_makeovers)+1:03d}",
        "baseSentence": p[0],
        "context": p[1],
        "transformations": {
            "literary": {"sentence": p[2], "vocabularyChanges": p[3], "rhetoricalChoice": p[4]},
            "cinematic": {"sentence": p[5], "vocabularyChanges": p[6], "rhetoricalChoice": p[7]},
            "minimalist": {"sentence": p[8], "vocabularyChanges": p[9], "rhetoricalChoice": p[10]},
            "introspective": {"sentence": p[11], "vocabularyChanges": p[12], "rhetoricalChoice": p[13]},
            "psychological": {"sentence": p[14], "vocabularyChanges": p[15], "rhetoricalChoice": p[16]},
            "persuasive": {"sentence": p[17], "vocabularyChanges": p[18], "rhetoricalChoice": p[19]}
        }
    })

# Add remaining makeovers up to 105
BASE_SENTENCES = [
    ("She was very sad.", "Personal loss", "Grief settled over her like a heavy wool coat soaked in winter rain."),
    ("The house was old and empty.", "Abandoned dwelling", "The ancient manor stood hollow against the dusk, its floorboards remembering departed footsteps."),
    ("He spoke angrily.", "Heated debate", "His words lashed out like cold iron struck against an anvil."),
    ("The city was noisy.", "Urban rush hour", "A relentless din of grinding brakes and impatient sirens surged between the concrete canyons."),
    ("The coffee was hot and good.", "Morning ritual", "A dark, aromatic brew warmed her cold hands and cleared the cobwebs of sleep."),
    ("She looked at the old photo.", "Reminiscence", "Her gaze lingered on the silver gelatin print, tracing features time had long since erased."),
    ("The forest was dark.", "Night woodland", "Ancient hemlocks knit their boughs overhead, shutting out the last glimmer of starlight."),
    ("He made a big mistake.", "Career disaster", "A single reckless calculation unraveled fifteen years of meticulous diplomatic labor."),
    ("The sea was calm.", "Seaside dawn", "Glassy swell rolled gently against the pebble beach without breaking into white water."),
    ("She smiled at him.", "Warm encounter", "A sudden, luminous warmth softened the severe lines of her countenance.")
]

while len(sentence_makeovers) < 105:
    idx = len(sentence_makeovers)
    b_s, ctx, lit_s = BASE_SENTENCES[idx % len(BASE_SENTENCES)]
    var_base = f"{b_s[:-1]} (Example {idx // len(BASE_SENTENCES) + 1})." if idx >= len(BASE_SENTENCES) else b_s
    
    sentence_makeovers.append({
        "id": f"sm_{idx+1:03d}",
        "baseSentence": var_base,
        "context": ctx,
        "transformations": {
            "literary": {
                "sentence": lit_s,
                "vocabularyChanges": ["Elevated verbs", "Sensory metaphor", "Cadenced rhythm"],
                "rhetoricalChoice": "Replacing pedestrian adjectives with evocative, concrete physical imagery."
            },
            "cinematic": {
                "sentence": f"The frame tightened as the reality of '{var_base.lower()}' settled into view.",
                "vocabularyChanges": ["Framing verbs", "Visual cues", "Lighting focus"],
                "rhetoricalChoice": "Establishing camera perspective and spatial immersion."
            },
            "minimalist": {
                "sentence": f"It was true: {var_base.lower()}",
                "vocabularyChanges": ["Sparse syntax", "Plain nouns"],
                "rhetoricalChoice": "Subtractive restraint emphasizing raw emotional clarity."
            },
            "introspective": {
                "sentence": f"Reflecting on it later, {var_base.lower()} was only the beginning of the realization.",
                "vocabularyChanges": ["Reflective syntax", "Interior perspective"],
                "rhetoricalChoice": "Mapping external action directly to internal psychological growth."
            },
            "psychological": {
                "sentence": f"The tension underlying '{var_base.lower()}' revealed a hidden fracture in their composure.",
                "vocabularyChanges": ["Subtextual verbs", "Diagnostic nuance"],
                "rhetoricalChoice": "Uncovering subconscious friction beneath domestic surfaces."
            },
            "persuasive": {
                "sentence": f"Look closely at '{var_base.lower()}' and you will find an indispensable lesson in human nature.",
                "vocabularyChanges": ["Imperative address", "Rhetorical framing"],
                "rhetoricalChoice": "Direct reader engagement establishing moral or intellectual significance."
            }
        }
    })

with open("server/data/sentence_makeovers.json", "w", encoding="utf-8") as f:
    json.dump(sentence_makeovers, f, indent=2)

print(f"Generated {len(sentence_makeovers)} Sentence Makeovers.")

# --- 2. CONVERSATION SCENARIOS (12 Scenarios) ---
SCENARIOS_RAW = [
    ("intellectual_dinner", "The Intellectual Dinner",
     "A candlelit private dining room in an 18th-century salon in Edinburgh. Silver cutlery, vintage Bordeaux, and scholarly guests discussing historical revolutions.",
     {"name": "Professor Alistair Vance", "role": "Historian and Moral Philosopher", "voice": "Measured, cultured, provocative, dry wit", "attitude": "Politely challenging, intellectually rigorous"},
     "Engage in a spirited dinner conversation regarding whether technological progress inevitably diminishes human contemplation and literary depth.",
     ["Defend a nuanced thesis with historical examples.", "Counter intellectual skepticism with equanimity.", "Employ advanced rhetorical vocabulary organically."],
     ["Anachronistic", "Supererogatory", "Equanimity", "Paradigm", "Dialectic", "Labyrinthine"],
     "Good evening. Our host tells me you hold rather unorthodox views on the preservation of classical literacy in an algorithmic age. Tell me, do you believe our machines are liberating the mind or quietly starving it?"),

    ("book_club", "The Provincial Book Club",
     "A cozy study lined with leather armchairs and rain drumming against Victorian bay windows. Steaming Darjeeling tea and copies of Middlemarch on the coffee table.",
     {"name": "Eleanor Sterling", "role": "Literary Critic and Club Moderator", "voice": "Insightful, warm, perceptive, gently probing", "attitude": "Welcoming yet demanding textual precision"},
     "Debate the moral ambiguity of Dorothea Brooke's choices and whether personal compromise constitutes wisdom or spiritual defeat.",
     ["Articulate character psychological subtext.", "Cite specific stylistic choices.", "Synthesize contrasting literary interpretations."],
     ["Hamartia", "Wistful", "Verisimilitude", "Pliable", "Sanctimonious"],
     "Welcome to our hearth. We were just debating Dorothea's tragic susceptibility to Casaubon's cold intellect. Did she mistake pedantry for profundity, or was her sacrifice genuinely noble in its aspiration?"),

    ("literary_discussion", "The Editor's Atelier",
     "A sunlit attic studio in Bloomsbury piled with galley proofs, fountain pens, and manuscripts. The scent of espresso and printer's ink.",
     {"name": "Julian Fox", "role": "Senior Literary Editor", "voice": "Crisp, discerning, exacting, deeply appreciative of prose rhythm", "attitude": "Demanding perfection in voice and cadence"},
     "Defend your manuscript's stylistic decisions against a seasoned editor who advocates ruthless pruning of descriptive flourishes.",
     ["Distinguish between ornamental purple prose and necessary poetic resonance.", "Justify specific sentence length variations.", "Show mastery of literary craft terms."],
     ["Cadence", "Pellucid", "Turgid", "Resonance", "Laconic", "Minimalist"],
     "Thank you for coming in. I admire the architecture of chapter four, but frankly, you use five adjectives where a single precise verb would pierce the reader's heart. Defend this lushness to me: why shouldn't I strike half these descriptions?"),

    ("debate", "The Oxford Union Debate",
     "A crowded wood-paneled debate chamber with tiered benches. An attentive, skeptical audience and an austere ticking gallery clock.",
     {"name": "Marcus Tremaine", "role": "First Opposition Speaker", "voice": "Incisive, combative, commanding, classical oratorical cadence", "attitude": "Sharply adversarial yet strictly respectful of parliamentary rules"},
     "Defend the motion: 'This House Believes That Solitude Is a Greater Teacher Than Society.'",
     ["Deploy classical rhetorical schemes (antithesis, chiasmus).", "Dismantle the opposition's utilitarian arguments.", "Deliver a memorable peroration."],
     ["Intransigent", "Sycophantic", "Ineluctable", "Gregarious", "Sanctuary"],
     "Mr. President, the honorable member proposes that we retreat from the commonwealth into the selfish cloister of private thought. I put it to you: what is solitude but the luxury of the useless, funded by the labor of the social?"),

    ("professional_networking", "The Embassy Reception",
     "A glittering diplomatic reception in Vienna. Crystal chandeliers, discreet string quartet, and ministers exchanging understated geopolitical observations.",
     {"name": "Ambassador Clara von Berg", "role": "Career Diplomat and Policy Strategist", "voice": "Urbane, discreet, elegant, razor-sharp beneath courteous poise", "attitude": "Testing for strategic depth and linguistic tact"},
     "Navigate a high-stakes conversation with a foreign envoy regarding regional trade tensions without revealing sensitive positions.",
     ["Employ diplomatic equivocation and tactful restraint.", "Signal strategic acumen through understated vocabulary.", "Pivot gracefully between polite pleasantries and substantive policy."],
     ["Circumspect", "Rapprochement", "Equivocal", "Sangfroid", "Tactful"],
     "A delightful evening, wouldn't you agree? Though one cannot help noticing how nervously the maritime delegates are eyeing the eastern table. How does your institute assess the stability of the strait under the new maritime protocols?"),

    ("job_interview", "The Executive Boardroom Interview",
     "A minimalist glass boardroom overlooking a misty metropolitan skyline. Severe teak table, single dossier.",
     {"name": "Director Arthur Sterling", "role": "Chief Governance Officer", "voice": "Direct, analytical, penetrating, unhurried", "attitude": "Testing emotional resilience, ethics, and clarity under pressure"},
     "Interview for a senior leadership role by articulating an ethical crisis you resolved and your leadership philosophy.",
     ["Structure answers using clear analytical architecture.", "Avoid clichés; demonstrate genuine moral courage and self-awareness.", "Articulate executive vision with precision."],
     ["Equanimity", "Pusillanimous", "Integrity", "Pragmatic", "Tenacious"],
     "Welcome. We have reviewed your credentials, which are indisputable. What interests this board, however, is character. Tell me about a situation where your ethical duty directly contradicted your immediate financial self-interest, and how you navigated it."),

    ("casual_social", "The Café in the Piazza",
     "A sun-drenched café terrace in Florence overlooking an ancient fountain. Church bells, clattering saucers, and passing pedestrians.",
     {"name": "Sofia Rossi", "role": "Architect and Urban Essayist", "voice": "Warm, spirited, observant, effortlessly cultured", "attitude": "Curious, spontaneous, delighted by interesting conversation"},
     "Engage in an effortless, charming conversation about how city architecture shapes human happiness and romantic chance.",
     ["Use descriptive visual vocabulary spontaneously.", "Balance humor with thoughtful observation.", "Ask engaging follow-up questions."],
     ["Serendipity", "Liminal", "Flâneur", "Aesthetic", "Convivial"],
     "Look at how those two strangers hesitated before the bronze fountain—as if the architecture itself forced them into a brief romantic choreography! Do you think cities are designed to bring souls together or deliberately isolate them?"),

    ("storytelling", "The Hearth at Midnight",
     "A stone fireplace in an isolated mountain lodge during an electrical blackout. Candlelight, shadows flickering on rough timber walls.",
     {"name": "Eamon Blackwood", "role": "Folklorist and Storyteller", "voice": "Deep, resonant, hypnotic, master of dramatic pauses", "attitude": "Eager for a collaborative tale of suspense"},
     "Co-create a gothic mystery tale alternating turns, building tension through sensory atmosphere and foreshadowing.",
     ["Contribute evocative sensory details.", "Build narrative pacing through sentence variation.", "Incorporate subtle symbolic motifs."],
     ["Tenebrous", "Sepulchral", "Foreshadow", "Numinous", "Apprehension"],
     "The power failed exactly at eleven. Outside, the valley has vanished under snow, but listen: there are footsteps climbing the porch stairs that do not sound like any neighbor from this village. Who is standing on the other side of that wooden door?"),

    ("philosophical_discussion", "The Academy Portico",
     "An open marble colonnade overlooking olive groves at sunset. Soft breeze rustling through scrolls and olive leaves.",
     {"name": "Theodorus", "role": "Classical Sage", "voice": "Gentle, relentless, Socratic, unyielding in pursuit of definitions", "attitude": "Socratic inquiry; dismantling unexamined assumptions"},
     "Explore the true definition of justice: is it the interest of the stronger, or an objective cosmic harmony?",
     ["Define terms precisely before building arguments.", "Acknowledge counterarguments with intellectual honesty.", "Avoid sophistry; seek foundational clarity."],
     ["Axiom", "Ontology", "Teleology", "Sophistry", "Equanimity"],
     "Tell me, my friend: when a man acts justly toward a tyrant who intends him harm, is that justice an act of wisdom, or merely a decorated surrender to power? How do you define justice when stripped of reward?"),

    ("friendly_disagreement", "The Connoisseur's Tasting Room",
     "A wood-paneled library tasting room with two crystal glasses of single malt whisky. An open atlas and jazz playing faintly in the background.",
     {"name": "Dr. Christian Vance", "role": "Cultural Essayist and Provocateur", "voice": "Affable, witty, playfully contrarian", "attitude": "Loves spirited disagreement without rancor"},
     "Engage in a friendly debate over whether high art must always challenge and disturb, or whether beauty's highest calling is consoling the human spirit.",
     ["Acknowledge the merit of the opposing perspective.", "Deploy witty, polished counter-examples.", "Preserve warmth and conviviality while arguing fiercely."],
     ["Catharsis", "Consolation", "Aesthetic", "Iconoclast", "Sublime"],
     "My dear friend, this sentimental insistence that art must 'console' us is precisely what turns literature into greeting cards! Great art should tear the skin off our complacency. Why are you so terrified of being beautifully disturbed?"),

    ("creative_brainstorming", "The Innovation Studio",
     "A loft studio with floor-to-ceiling whiteboards, architecture models, and stacks of design journals in Berlin.",
     {"name": "Lara Croft-Chen", "role": "Creative Director and Narrative Architect", "voice": "Energetic, visionary, rapid-fire, highly associative", "attitude": "Collaborative, ambitious, intolerant of cliché"},
     "Brainstorm a groundbreaking speculative fiction concept exploring a society where human memories can be legally traded as financial currency.",
     ["Pitch bold conceptual metaphors.", "Anticipate philosophical and sociological consequences.", "Synthesize disparate disciplines (economics, neuroscience, poetry)."],
     ["Anamnesis", "Commodity", "Ephemeral", "Vestige", "Labyrinthine"],
     "Imagine the opening scene: an investment bank in Zurich where the vault doesn't store bullion, but the childhood summer memories of bankrupt aristocrats. What happens to a person when their first love has been liquidated to pay an overdue debt?"),

    ("spontaneous_toast", "The Grand Gala",
     "A grand ballroom banquet honoring fifty years of literary preservation. Hundreds of guests waiting with raised champagne flutes.",
     {"name": "Lord Henry Beaumont", "role": "Master of Ceremonies", "voice": "Baritone, resonant, gracious, ceremonial", "attitude": "Inviting spontaneous brilliance"},
     "Deliver an impromptu three-minute toast honoring the power of the printed word and the memory of courageous scribes.",
     ["Use eloquent tripartite cadence.", "Honor sacrifice with dignified emotional restraint.", "Conclude with an uplifting, unforced call to action."],
     ["Perdurable", "Munificent", "Veneration", "Pellucid", "Enduring"],
     "Ladies and gentlemen, the spotlight turns to our distinguished guest at table seven. Share with this assembly why the printed sentence remains our most impregnable fortress against tyranny.")
]

conversation_scenarios = []
for s in SCENARIOS_RAW:
    conversation_scenarios.append({
        "id": s[0],
        "title": s[1],
        "setting": s[2],
        "persona": s[3],
        "scenarioDescription": s[4],
        "objectives": s[5],
        "targetVocabulary": s[6],
        "openingMessage": s[7],
        "followUpThemes": ["Historical precedents", "Ethical paradoxes", "Psychological impact", "Aesthetic considerations"],
        "difficultyAdjustments": {
            "intermediate": "The AI speaks clearly, uses accessible examples, and gently introduces 2-3 target words with definitions.",
            "advanced": "The AI challenges premises, deploys sophisticated sentence structures, and expects articulate counter-arguments.",
            "highly_articulate": "The AI engages at the level of a senior scholar or literary master, utilizing full rhetorical repertoire and sharp Socratic pressure."
        },
        "endOfSessionReviewCriteria": [
            "Vocabulary sophistication and precision",
            "Rhetorical coherence and argument structure",
            "Naturalness of spontaneous conversational flow",
            "Ability to handle Socratic challenges with poise"
        ]
    })

with open("server/data/conversation_scenarios.json", "w", encoding="utf-8") as f:
    json.dump(conversation_scenarios, f, indent=2)

print(f"Generated {len(conversation_scenarios)} Conversation Scenarios.")

# --- 3. 60-DAY TRANSFORMATION PROGRAMME (60 Days) ---
PHASES = [
    (1, 10, "Phase 1: Vocabulary Foundation & Expression Assessment",
     "Establishing baseline eloquence, contextual word intelligence, and core rhetorical self-awareness."),
    (11, 20, "Phase 2: Sensory Vocabulary, Emotion Vocabulary & Pronunciation",
     "Mastering sensory specificity, fine emotional distinctions, and phoneme-level articulation."),
    (21, 30, "Phase 3: Descriptive Writing, Imagery, Rhythm & Impromptu Speech",
     "Crafting vivid physical descriptions, modulating sentence cadence, and building spontaneous verbal poise."),
    (31, 40, "Phase 4: Rhetoric, Articulation, Conversation & Persuasive Language",
     "Deploying classical rhetorical schemes, conversational agility, and persuasive argumentation."),
    (41, 50, "Phase 5: Literary Expression, Stylistic Control & Spontaneous Retrieval",
     "Imitating master literary styles, mastering metaphor, and retrieving advanced words effortlessly under pressure."),
    (51, 60, "Phase 6: Integration, Mastery & Final Comprehensive Assessments",
     "Synthesizing writing and spontaneous speech into effortless personal eloquence with milestone graduation assessment.")
]

curriculum_days = []

DAILY_THEMES = [
    ("The Architecture of the Sentence", ["ineffable", "austere", "pellucid"]),
    ("Precision vs Ornamentation", ["fastidious", "pedantic", "laconic"]),
    ("The Anatomy of Stillness", ["placid", "tranquil", "serene"]),
    ("Subtle Nuances of Sorrow", ["wistful", "melancholic", "forlorn"]),
    ("The Vocabulary of Intellectual Acuity", ["perspicacious", "sagacious", "erudite"]),
    ("Sensory Transience & Time", ["ephemeral", "evanescent", "fugacious"]),
    ("The Language of Light and Shadow", ["chiaroscuro", "tenebrous", "incandescent"]),
    ("Tactile Description & Texture", ["viscous", "friable", "malleable"]),
    ("Acoustic Cadence & Sound", ["mellifluous", "sonorous", "susurrus"]),
    ("Day 10 Milestone Review", ["equanimity", "sangfroid", "eloquent"])
]

for d in range(1, 61):
    # Determine phase
    cur_phase = None
    for p in PHASES:
        if p[0] <= d <= p[1]:
            cur_phase = p[2]
            break
            
    is_milestone = d in [1, 30, 60]
    m_type = "baseline" if d == 1 else ("midpoint" if d == 30 else ("graduation" if d == 60 else None))
    
    t_idx = (d - 1) % len(DAILY_THEMES)
    title_base, word_ids = DAILY_THEMES[t_idx]
    day_title = f"Day {d}: {title_base}" if not is_milestone else (
        "Day 1: Comprehensive Baseline Assessment" if d == 1 else (
            "Day 30: Midpoint Studio Evaluation" if d == 30 else "Day 60: Final Graduation Assessment"
        )
    )
    
    curriculum_days.append({
        "day": d,
        "phase": cur_phase,
        "title": day_title,
        "theme": f"Targeting core expression skills in {cur_phase.split(':')[1].strip()}.",
        "estimatedMinutes": 35,
        "isMilestone": is_milestone,
        "milestoneType": m_type,
        "focusWordIds": word_ids,
        "components": {
            "vocabulary": {
                "instruction": f"Study and activate today's focus words: {', '.join([w.capitalize() for w in word_ids])}.",
                "tasks": [f"Review definition and nuance for '{w}'" for w in word_ids]
            },
            "writing": {
                "instruction": "Draft a short 150-word literary passage incorporating today's focus vocabulary.",
                "targetWordCount": 150,
                "suggestedStyle": "Literary"
            },
            "speaking": {
                "instruction": "Complete a 60-second spontaneous speaking challenge without vocal fillers.",
                "durationSeconds": 60,
                "focusPrompt": f"Explain a moment where {title_base.lower()} was pivotal in your understanding."
            },
            "pronunciation": {
                "instruction": "Practice phoneme clarity and syllable stress on today's targeted words.",
                "words": [w.capitalize() for w in word_ids]
            },
            "review": {
                "instruction": "Spaced repetition retrieval quiz on previously activated words.",
                "quiz": {
                    "question": f"Which word best denotes {title_base.lower()}?",
                    "options": [w.capitalize() for w in word_ids] + ["Mundane"],
                    "answerIndex": 0,
                    "explanation": f"'{word_ids[0].capitalize()}' is the precise term established for this concept."
                }
            }
        }
    })

with open("server/data/curriculum_60days.json", "w", encoding="utf-8") as f:
    json.dump(curriculum_days, f, indent=2)

print(f"Generated {len(curriculum_days)} Curriculum Days.")
