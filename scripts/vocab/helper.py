# scripts/vocab/helper.py
def entry(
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
        "partOfSpeech": pos.lower().strip(),
        "definition": definition.strip(),
        "detailedExplanation": explanation.strip(),
        "nuance": nuance.strip(),
        "register": register.lower().strip(),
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
