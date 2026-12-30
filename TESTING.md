# Testing

Run npm ci on Node 24, followed by the commands below.

```sh
npm run validate
npm run typecheck
npm run lint
npm test
npm run build
npm run e2e
npm run release:check
```

The production prebuild runs the last command automatically. It checks curriculum coverage, incomplete transcriptions, collocation examples and CSV consistency. Playwright launches an isolated headless Edge profile against the production server on 127.0.0.1 port 3198. It uses simulated media and writes screenshots to the ignored .cache directory. Change the channel for environments without Edge.

Before releasing, use two disposable accounts on a staging Supabase project. Test same-version concurrent writes from two devices, logout and restoration, mobile recovery, expired credentials, cross-user SQL and Storage denials, private audio upload/download/delete, invalid content types and the daily AI quota. Repeat with network interruption, browser restart and redeployment. Restore backups into an isolated test account and compare saved quiz queues and every draft. Never reset live data in tests.

The PostgreSQL test runs the migration twice in embedded PGlite with fixture auth roles and storage tables. It checks user isolation, conflict handling and daily quotas. The evaluation route test stubs Supabase and the model with in-process HTTP responses. No live API calls are required.

The automated browser checks do not establish real microphone compatibility, speech quality, provider availability or production security.
