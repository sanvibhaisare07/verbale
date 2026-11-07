# scripts/build_master_vocab.py
"""
Builds a curated database of 1,020+ advanced, literary, expressive English vocabulary words
with all 17 mandatory fields, genuine IPA transcriptions, syllable breakdowns, natural examples,
writing/speaking prompts, nuances, registers, and the 20 official categories.
"""

import json
import os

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

print("Script template ready.")
