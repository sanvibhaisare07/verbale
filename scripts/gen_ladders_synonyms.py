# scripts/gen_ladders_synonyms.py
"""
Generates 105 Word Intensity Families and 105 Synonym Comparison Groups.
Writes:
- server/data/intensity_families.json
- server/data/synonym_groups.json
"""

import json
import os

os.makedirs("server/data", exist_ok=True)

# Helper for family step
def step(word, level, label, definition, formality, intensity, tone, context, example, pref, inapp):
    return {
        "word": word,
        "level": level,
        "label": label,
        "definition": definition,
        "formality": formality,
        "intensity": intensity,
        "tone": tone,
        "context": context,
        "example": example,
        "whenPreferable": pref,
        "whenInappropriate": inapp
    }

# Helper for synonym word
def syn_word(word, definition, nuance, tone, context, example, inc_usage, inc_expl):
    return {
        "word": word,
        "definition": definition,
        "nuance": nuance,
        "tone": tone,
        "context": context,
        "example": example,
        "incorrectUsage": inc_usage,
        "incorrectExplanation": inc_expl
    }

print("Generator skeleton for ladders and synonyms initialized.")
