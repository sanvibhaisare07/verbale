# Curriculum

The checked-in course has 3,340 entries across 60 deterministic days. Vocabulary contains 384 C1 and 616 C2 editorial estimates. These are provisional teaching bands, without certification or independent CEFR validation. Forty days contain 17 words and twenty contain 16. Each day also has ten idioms, ten collocations, five pronunciations, three contrast sets, five conversational expressions and six production exercises.

The compiler combines the editorial inputs in content/ with open lexical data. Vocabulary ordering, register estimates, idiom categories and word senses require editorial checks. Examples from other senses can be misleading. Course content is usable for development, but a numerical pass does not establish editorial completeness.

Use npm run validate to check counts, unique terms and IDs, day coverage, levels, the first 20 pronunciation targets, and precision choices. Run node scripts/validate.mjs --release to fail on missing enrichment. Check near duplicates manually. Keep historical releases when updating the dictionary. The app uses stable identifiers for saved work. The compiler and validator check content/assignments.tsv against all published identifiers, categories and dates before acceptance. Do not change this manifest to silence a failed rebuild. Review changes and migrate any affected progress first.

## Rebuilding from licensed sources

All source downloads go in ignored .cache/. Refer to [sources](CONTENT_SOURCES.md). Place the compressed English extract in english.gz and pronunciation lists in en_UK.txt and en_US.txt. Run node scripts/extract.mjs. Download the English detailed TSV and decompress to examples.tsv. The example filter uses the existing course vocabulary. Run node scripts/examples.mjs followed by node scripts/compile.mjs. Review the resulting diff and rerun validation. For ordinary development and hosting use the committed course without downloading source corpora.

The current release replaces 51 unsuitable or overlapping idioms. The previousId field connects each replacement to its original slot without reassigning the former memory card. Existing session questions and scores remain intact. A prior study action still counts toward historical completion, while independent mastery of a replacement starts from zero. Retired cards and their notes remain in exported history but are excluded from new review batches.
