# Architecture

Next.js serves the client notebook and two server routes. The browser loads a single static curriculum, independent of auth. Hash navigation keeps deep links and the back button usable offline. The desktop sidebar becomes a menu on small screens. Fonts are bundled.

The notebook uses one validated snapshot per account. React actions produce a new immutable value. IndexedDB stores it with a local token and a dirty bit. The token detects multiple-tab writes. The dirty snapshot coalesces offline mutations. A debounced uploader checks for a higher remote version, then uses a conditional PostgreSQL write. The app checks again on focus, reconnect and periodically. Separate copies are available on conflicts.

This design keeps quiz and memory changes atomic. Upload and validation costs grow with the notebook. Before high-volume rollout, benchmark large accounts and split immutable attempts and submissions into independently paginated records. Plan a schema migration retaining original IDs, dates, retries and audit history.

The service worker caches only the public shell, curriculum, credits and static assets. Auth requests, private media, feedback and cloud data bypass it. A new worker activates when old tabs close. The prebuild step creates a unique cache version for each build. IndexedDB is independent of the static cache.

`lib/model.ts` owns progress, questions and validation. `lib/storage.ts` owns merge and sync. `app/useNotebook.ts` coordinates auth and saving. Practice, Studio and Manage contain the learning, expression and account interfaces.
