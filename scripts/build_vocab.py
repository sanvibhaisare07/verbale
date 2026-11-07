# scripts/build_vocab.py
"""
Builds server/data/vocabulary.json containing 1,025+ distinct, authentic, expressive,
literary and intellectual English vocabulary entries across all 20 official categories.
"""

import json
import os
import sys

os.makedirs("server/data", exist_ok=True)

# Master categories list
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

def make_word(
    word, pos, definition, explanation, nuance, register,
    ex1, ex2, syns, ants, uk, us, ipa, syl, stress,
    mistake, w_prompt, s_prompt, rel, cats
):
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

print("Base setup ready.")
