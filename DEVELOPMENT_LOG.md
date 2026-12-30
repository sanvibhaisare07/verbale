# Development log

## 2026-12-28

- Inspected the baseline Vite shell and retained its legacy files. Detected placeholder IPA and repeated prompts. Introduced Next.js with strict TypeScript, a responsive dashboard and an independent course.
- Added study, practice, writing, recording, daily quizzes, review, personal vocabulary, assessments, reports and exports. Added IndexedDB, service worker, optional Supabase email authentication, conflict resolution and server-only evaluation.
- Verified 3,340 structural assignments, 60 days, 384/616 estimated bands, the pronunciation sequence and quiz sizes. The editorial gate remains open. See CURRICULUM.md.
- Type check, lint, production build and ten logic tests passed. The first browser run exposed an ambiguous test selector for backup errors, subsequently scoped to the actual warning. See TESTING.md.
- No Supabase migration, Vercel release, live model call or managed backup setup has been performed. Credentials and an authorised staging project are required. Quotas default to zero.
- All five browser checks passed on the production build, including offline reload, backup rejection and a simulated recording.

## 2026-12-29

- Added contextual questions to all 180 contrast sets and 300 expressions. Authored 600 collocation contexts, 300 approximate pronunciation guides with stress and supplementary reading lines. Every vocabulary entry and idiom has at least two example strings. Checks enforce counts, not semantic quality.
- Added an assignment manifest, revised 51 idioms and preserved compatibility with archived question IDs. Split deliberate study from attempts. Added open-ended language practice, a personal lexicon suggestion path, comparative reporting and a build-specific service worker.
- Added isolated PostgreSQL role, migration and quota tests plus mock evaluation tests. Exercised all screens on a narrow phone and simulated a full 60-day programme. Live providers remain unverified.
- The release audit still flags 497 missing vocabulary syllable fields, 151 missing synonym lists, 509 missing collocation lists, 979 vocabulary and 590 idiom usage warnings, and 600 collocations with only one example. Register and difficulty metadata are provisional. A full semantic review remains necessary. No production rollout has occurred.
- Final checks passed for structural validation, strict TypeScript, ESLint, 15 logic and integration tests, 8 Playwright tests and the Next.js production build. The local preview returned HTTP 200 for the app and worker, served 3,340 entries and reported AI disabled. The separate editorial release check still fails as detailed above.

## Curriculum review follow-up

- Reviewed 1,000 headwords, with sense and example overrides for 190. Added the remaining 590 idiom notes and 600 second collocation examples. Preserved the 60-day assignment manifest. Corrected partial IPA forms and readings for words that change pronunciation with grammatical role.
- The release check now shows zero missing fields. It also checks distinct collocation examples, transcription fragments, spelling divisions and the generated alphabetical CSV. The production prebuild runs this check. Estimates of level and register remain provisional, without independent certification.
- Local tests exercise PostgreSQL policies and quotas in an isolated database. Hosted authentication, storage and deployment still require account access.
