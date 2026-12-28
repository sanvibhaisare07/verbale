# Security notes

Keep keys in local environment files or encrypted host settings. Only public Supabase configuration enters the browser. Rotate exposed server keys. Keep browser origins narrow and enable account protection on administrative access.

The server verifies bearer tokens with Supabase. A recent sign-in is required to delete an account. RLS scopes notebook reads and private audio paths. The database enforces revision checks. Backup files contain sensitive unencrypted text. Local browser storage is accessible to anyone with access to the same browser profile.

The AI endpoint bounds request size, validates input and output, isolates instructions from user text, limits calls per account and sets a timeout. No automatic paid retries occur. Quota counts attempted requests. Review server logs for errors without recording learner text, credentials or media.

Before deployment test cross-account reads, simultaneous updates, revoked tokens, bucket access, spoofed formats, rate limits, account deletion and backup recovery. Browser and bucket checks enforce supported MIME types, extensions and 10 MB storage limits. File contents are not independently transcoded or scanned. Add byte-level verification for untrusted uploads before wider rollout.
