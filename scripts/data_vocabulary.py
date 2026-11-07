# scripts/data_vocabulary.py
"""
Generates server/data/vocabulary.json containing at least 1,000 distinct,
authentic, expressive, literary and intellectual English vocabulary entries
strictly following the 20 required categories and all 17 mandatory fields.
"""

import json
import os
import sys

# Ensure server/data exists
os.makedirs("server/data", exist_ok=True)

# Helper to build a complete entry
def make_entry(
    word, pos, definition, explanation, nuance, register,
    ex1, ex2, synonyms, antonyms,
    uk_pron, us_pron, ipa, syllables, stress,
    mistake, writing_prompt, speaking_prompt,
    related, categories
):
    w_clean = word.strip()
    return {
        "id": w_clean.lower(),
        "word": w_clean.capitalize(),
        "partOfSpeech": pos.lower(),
        "definition": definition.strip(),
        "detailedExplanation": explanation.strip(),
        "nuance": nuance.strip(),
        "register": register.lower(),
        "examples": [ex1.strip(), ex2.strip()],
        "synonyms": [s.strip() for s in synonyms if s.strip()],
        "antonyms": [a.strip() for a in antonyms if a.strip()],
        "britishPronunciation": uk_pron.strip(),
        "americanPronunciation": us_pron.strip(),
        "ipa": ipa.strip(),
        "syllables": syllables.strip(),
        "stress": stress.strip(),
        "commonMistakes": mistake.strip(),
        "writingExercise": writing_prompt.strip(),
        "speakingExercise": speaking_prompt.strip(),
        "relatedWords": [r.strip() for r in related if r.strip()],
        "categories": categories,
        "stage": "discovered",
        "custom": False,
        "created": 1731000000000
    }

print("Vocabulary generator initialized.")
