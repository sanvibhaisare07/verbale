# VERBALÉ · The Art of Expression

A 60-day practice in advanced English, with an offline notebook and optional cloud synchronisation. Browse the [1,000 words alphabetically](public/vocabulary.csv) or inspect the [full 3,340-entry course](public/course.json). See [sources and licences](CONTENT_SOURCES.md). The levels are editorial estimates.

## Website feature report

[The Quotebook](QUOTEBOOK.md) adds 1,000 sourced quotations in 20 genres, daily reading, private collections and versioned recovery.

Explore all 23 screens in the [full feature report](FEATURES.md) or read the [illustrated PDF](output/pdf/Verbale-Feature-Report.pdf). The report includes The Quotebook, the daily workflow, quiz and memory rules, writing and speech tools, progress metrics, cloud requirements and backup guidance.

## Running locally

Use Node 24 and npm. Install with `npm ci`, then use `npm run dev` and visit [localhost](http://localhost:3000). For offline caching use `npm run build` followed by `npm start`. The first visit must be online. Course data is included, so no dictionary downloads or account are needed to study.

Use **More practice & settings** to reach the lexicon, reviews and assessments. Day selection previews content. The first unfinished day stays current. Six activities count by default. Enable additional requirements in Settings. Export an independent backup before clearing site data.

A guest notebook belongs to the browser and origin. To move it to an account, sign in and choose **Backup / restore → Import guest work**. Private recordings have separate download and upload controls.

## Engineering notes

- [Architecture](ARCHITECTURE.md) and [database](DATABASE.md)
- [Course](CURRICULUM.md), [sources](CONTENT_SOURCES.md) and [retention](RETENTION_ENGINE.md)
- [Testing](TESTING.md) and [development status](DEVELOPMENT_LOG.md)
- [Deployment](DEPLOYMENT.md), [security](SECURITY.md) and [recovery](BACKUP_AND_RECOVERY.md)

The original Vite files, generators and datasets are retained as legacy material. The running app uses the Next.js App Router in `app/` and the versioned course in `public/course.json`. Do not use the legacy generators to publish a new course.
