# Database

The learning content lives in [course.json](public/course.json). Its 1,000 vocabulary records have `kind: "vocab"`. The [CSV extract](public/vocabulary.csv) contains 13 columns for browsing and filtering. See [attribution](CONTENT_SOURCES.md) for dictionary and example sources. Personal notes, study history and recordings are kept separate from these public files.

Apply [001_verbale.sql](supabase/migrations/001_verbale.sql) to an isolated Supabase project first. It adds two tables, two procedures and policies for a private recordings bucket. No production changes have been applied.

Then apply [002_quotebook.sql](supabase/migrations/002_quotebook.sql) for automatic owner-only Quotebook history. See [The Quotebook](QUOTEBOOK.md) for migration compatibility, retention and separate encrypted archives.

`notebooks.owner` references the auth user. Only its owner may select it. A restricted function writes for the authenticated caller only. Creation expects revision zero. Updates compare the current revision and increment it in a single statement. Conflicting writes fail. The client validates notebook version 2 and nested records with Zod. PostgreSQL checks ownership and basic envelope shape. Days and statistics are derived from persistent records.

This schema uses JSONB aggregates instead of the proposed fully normalised set of tables. The curriculum is a static release artifact and needs no database seed. Server-side SQL does not enforce every nested curriculum relationship.

`ai_usage` counts daily requests by owner. Only a server-side privileged client can consume quota. Recordings are restricted by bucket and first path component. Remove uploaded files before deleting a user. Grant no browser client a service role.

Apply future additive migrations in order after a tested backup. Verify legacy notebook imports on staging before tightening checks. Avoid destructive resets and never truncate live progress.
