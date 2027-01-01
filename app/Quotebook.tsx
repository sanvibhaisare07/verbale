import { useCallback, useEffect, useState } from "react";
import { useApp } from "./Notebook";
import { dayKey, uid } from "../lib/model";
import {
  bookmark,
  dailyQuote,
  editCollection,
  filterQuotes,
  formatQuote,
  genres,
  personalList,
  quoteSchema,
  toggleMember,
  type Genre,
  type Quote,
  type Quotebook,
} from "../lib/quotes";
import { cloud, download, local } from "../lib/storage";

const tabs = [
  "Today",
  "Explore",
  "Saved",
  "My Collections",
  "Personal Quotes",
  "Archive",
] as const;
type Tab = (typeof tabs)[number];
let library: Promise<Quote[]> | undefined;
function load() {
  return (library ??= fetch("/quotations.json")
    .then(async (r) => {
      if (!r.ok) throw Error();
      const list: Quote[] = await r.json();
      if (list.length !== 1000 || new Set(list.map((x) => x.id)).size !== 1000)
        throw Error();
      return list;
    })
    .catch((e) => {
      library = undefined;
      throw e;
    }));
}
function useDay(zone: string) {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refresh() {
      clearTimeout(timer);
      const t = Date.now();
      set(t);
      timer = setTimeout(refresh, 60010 - (t % 60000));
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return dayKey(zone, now);
}
const dateLabel = (date: string) =>
  new Date(date + "T12:00:00Z").toLocaleDateString("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });
function useQuotes() {
  const { d, change } = useApp();
  const update = useCallback(
    (fn: (q: Quotebook) => Quotebook) =>
      change((o) => {
        const quotes = fn(o.quotes);
        return quotes === o.quotes ? o : { ...o, quotes };
      }),
    [change],
  );
  return { q: d.quotes, update };
}
function Card({
  v,
  date,
  compact = false,
  edit,
}: {
  v: Quote;
  date?: string;
  compact?: boolean;
  edit?: () => void;
}) {
  const { notify, go } = useApp();
  const { q, update } = useQuotes(),
    saved = !!q.saved[v.id]?.on;
  const shelves = Object.entries(q.collections).filter(([, c]) => !c.deleted);
  async function copy() {
    try {
      await navigator.clipboard.writeText(formatQuote(v));
      notify("Quotation copied with attribution.");
    } catch {
      window.prompt("Copy this quotation with attribution", formatQuote(v));
    }
  }
  return (
    <article className={"epigraph" + (date ? " daily" : "")}>
      <div className="spread">
        <small>
          {date ? (
            <time dateTime={date}>{dateLabel(date)}</time>
          ) : v.reference ? (
            "From the anthology"
          ) : (
            "Personal · added by you"
          )}
        </small>
        <small>{v.genre}</small>
      </div>
      <figure>
        <blockquote>{v.text}</blockquote>
        <figcaption>
          <b>{v.author}</b>
          {v.source && (
            <>
              {" "}
              · <cite>{v.source}</cite>
            </>
          )}
          {v.year && " · " + v.year}
        </figcaption>
      </figure>
      <div className="row">
        <button
          aria-pressed={saved}
          onClick={() => update((o) => bookmark(o, v.id, !saved))}
        >
          <span aria-hidden="true">{saved ? "◆" : "◇"} </span>
          {saved ? "Saved" : "Save"}
        </button>
        <button onClick={copy}>Copy</button>
        {edit && <button onClick={edit}>Edit</button>}
        {compact && (
          <button className="link" onClick={() => go("quotebook")}>
            Open The Quotebook →
          </button>
        )}
      </div>
      {!compact && (
        <>
          {v.reference && (
            <details>
              <summary>
                {v.note ? "Reading note & source" : "Source & edition"}
              </summary>
              {v.note && <p>{v.note}</p>}
              <a href={v.reference} target="_blank" rel="noreferrer">
                {v.edition}
              </a>
              <p>
                {v.rights}
                {!!v.tags?.length && " · Also in " + v.tags.join(", ")}
              </p>
            </details>
          )}
          <details>
            <summary>
              {q.notes[v.id]?.text
                ? "Read or edit reflection"
                : "Add reflection"}{" "}
              · Collections (
              {shelves.filter(([, c]) => c.members[v.id]?.on).length})
            </summary>
            <label>
              Personal notes
              <textarea
                value={q.notes[v.id]?.text || ""}
                maxLength={30000}
                onChange={(e) => {
                  const text = e.target.value;
                  update((o) => ({
                    ...o,
                    notes: { ...o.notes, [v.id]: { text, at: Date.now() } },
                  }));
                }}
              />
            </label>
            {shelves.map(([key, c]) => (
              <label className="row" key={key}>
                <input
                  type="checkbox"
                  checked={!!c.members[v.id]?.on}
                  onChange={(e) => {
                    const on = e.target.checked;
                    update((o) => toggleMember(o, key, v.id, on));
                  }}
                />
                {c.name}
              </label>
            ))}
            <NewCollection quote={v.id} />
          </details>
        </>
      )}
    </article>
  );
}
function NewCollection({
  quote,
  choose,
}: {
  quote?: string;
  choose?: (id: string) => void;
}) {
  const [name, set] = useState(""),
    { update } = useQuotes();
  return (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        const key = uid();
        update((o) => {
          const next = editCollection(o, key, name);
          return quote ? toggleMember(next, key, quote, true) : next;
        });
        set("");
        choose?.(key);
      }}
    >
      <input
        aria-label="Collection name"
        placeholder="Collection name"
        value={name}
        maxLength={80}
        onChange={(e) => set(e.target.value)}
      />
      <button disabled={!name.trim()}>
        {quote ? "Create & add" : "Create collection"}
      </button>
    </form>
  );
}
function Shelves({
  current,
  choose,
}: {
  current: string;
  choose: (id: string) => void;
}) {
  const { q, update } = useQuotes();
  return (
    <section className="panel stack">
      <h2>My Collections</h2>
      <NewCollection choose={choose} />
      {Object.entries(q.collections)
        .filter(([, c]) => !c.deleted)
        .map(([id, c]) => (
          <div key={id} className="row">
            <button aria-pressed={id === current} onClick={() => choose(id)}>
              {c.name} · {Object.values(c.members).filter((m) => m.on).length}
            </button>
            <button
              onClick={() => {
                const name = prompt(
                  "Rename collection (up to 80 characters)",
                  c.name,
                );
                if (name?.trim() && name.length <= 80)
                  update((o) => editCollection(o, id, name));
              }}
            >
              Rename
            </button>
            <button
              onClick={() => {
                if (
                  confirm(
                    "Delete “" +
                      c.name +
                      "”? Your quotations and notes will stay.",
                  )
                ) {
                  update((o) => editCollection(o, id, c.name, true));
                  if (id === current) choose("");
                }
              }}
            >
              Delete collection
            </button>
          </div>
        ))}
    </section>
  );
}
function PersonalEditor({ entry, done }: { entry?: Quote; done: () => void }) {
  const { update } = useQuotes();
  const [text, setText] = useState(entry?.text || ""),
    [author, setAuthor] = useState(entry?.author || ""),
    [source, setSource] = useState(entry?.source || ""),
    [genre, pick] = useState<Genre>(entry?.genre || genres[0]);
  return (
    <form
      className="panel stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim() || !author.trim()) return;
        const id = entry?.id || uid();
        update((o) => {
          const next = {
            ...o,
            personal: {
              ...o.personal,
              [id]: {
                text: text.trim(),
                author: author.trim(),
                source: source.trim(),
                genre,
                at: Date.now(),
              },
            },
          };
          return entry ? next : bookmark(next, id, true);
        });
        done();
      }}
    >
      <h2>{entry ? "Edit personal quotation" : "Add a personal quotation"}</h2>
      <label>
        Quotation text
        <textarea
          value={text}
          maxLength={6000}
          required
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <div className="fields">
        <label>
          Author or speaker
          <input
            value={author}
            maxLength={150}
            required
            onChange={(e) => setAuthor(e.target.value)}
          />
        </label>
        <label>
          Book, conversation or other source
          <input
            value={source}
            maxLength={300}
            onChange={(e) => setSource(e.target.value)}
          />
        </label>
        <label>
          Primary genre
          <select value={genre} onChange={(e) => pick(e.target.value as Genre)}>
            {genres.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
      </div>
      <p>Private notebook entry. New quotations also appear in Saved.</p>
      <div className="row">
        <button className="primary" disabled={!text.trim() || !author.trim()}>
          Save quotation
        </button>
        <button type="button" onClick={done}>
          Cancel
        </button>
      </div>
    </form>
  );
}
function Preferences() {
  const { q, update } = useQuotes();
  const chosen = q.preferences.genres;
  function set(genres: Genre[]) {
    update((o) => ({ ...o, preferences: { genres, at: Date.now() } }));
  }
  return (
    <details>
      <summary>Daily genres · {chosen.length || "All 20"}</summary>
      <p>
        Changes start tomorrow at midnight in your notebook time zone. Leave all
        unchecked to include every genre.
      </p>
      <div className="fields">
        {genres.map((g) => (
          <label key={g} className="row">
            <input
              type="checkbox"
              checked={chosen.includes(g)}
              onChange={(e) =>
                set(
                  e.target.checked
                    ? [...chosen, g]
                    : chosen.filter((x) => x !== g),
                )
              }
            />
            {g}
          </label>
        ))}
      </div>
      <button onClick={() => set([])}>Use all genres</button>
    </details>
  );
}
function Browse({
  pool,
  tab,
  edit,
}: {
  pool: Quote[];
  tab: Tab;
  edit: (v?: Quote) => void;
}) {
  const { q } = useQuotes();
  const [genre, pick] = useState(""),
    [author, by] = useState(""),
    [source, from] = useState(""),
    [query, search] = useState(""),
    [saved, save] = useState(""),
    [shelf, choose] = useState(""),
    [limit, more] = useState(10);
  const personal = personalList(q);
  const options = [...personal, ...pool];
  const index = new Map(pool.map((v) => [v.id, v]));
  const view =
    tab === "Archive"
      ? Object.entries(q.history)
          .sort(([a], [b]) => b.localeCompare(a))
          .flatMap(([date, id]) =>
            index.has(id) ? [{ date, v: index.get(id)! }] : [],
          )
      : (tab === "Explore"
          ? pool
          : tab === "Personal Quotes"
            ? personal
            : tab === "Saved"
              ? options
                  .filter((v) => q.saved[v.id]?.on)
                  .sort((a, b) => q.saved[b.id].at - q.saved[a.id].at)
              : options.filter(
                  (v) => shelf && q.collections[shelf]?.members[v.id]?.on,
                )
        ).map((v) => ({ v, date: undefined }));
  const list = view.map((x) => x.v);
  const ids = new Set(
    filterQuotes(list, q, query, genre, author, source, saved).map((v) => v.id),
  );
  const results = view.filter((x) => ids.has(x.v.id));
  function reset() {
    pick("");
    by("");
    from("");
    search("");
    save("");
    more(10);
  }
  return (
    <>
      {tab === "My Collections" && (
        <Shelves
          current={shelf}
          choose={(id) => {
            choose(id);
            reset();
          }}
        />
      )}
      {tab === "Personal Quotes" && (
        <button className="primary" onClick={() => edit()}>
          Add quotation
        </button>
      )}
      {tab === "Archive" && (
        <p>Days you opened the daily card, most recent first.</p>
      )}
      <div className="quoteFilters" onChange={() => more(10)}>
        <input
          type="search"
          aria-label="Search quotations"
          placeholder="Search text, author, notes…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {(
          [
            ["Genre", genre, pick, genres],
            [
              "Author",
              author,
              by,
              [...new Set(list.map((v) => v.author))].sort(),
            ],
            [
              "Source",
              source,
              from,
              [...new Set(list.map((v) => v.source).filter(Boolean))].sort(),
            ],
          ] as const
        ).map(([label, value, set, values]) => (
          <select
            key={label}
            aria-label={label}
            value={value}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">Any {label.toLowerCase()}</option>
            {values.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        ))}
        {tab !== "Saved" && (
          <select
            aria-label="Saved status"
            value={saved}
            onChange={(e) => save(e.target.value)}
          >
            <option value="">All bookmarks</option>
            <option value="saved">Saved only</option>
            <option value="other">Unsaved only</option>
          </select>
        )}
      </div>
      <div className="spread">
        <p role="status">
          {tab === "My Collections" && !shelf
            ? "Create or select a collection."
            : results.length +
              " " +
              (results.length === 1 ? "quotation" : "quotations")}
        </p>
        <button className="link" onClick={reset}>
          Clear filters
        </button>
      </div>
      {results.slice(0, limit).map(({ v, date }) => (
        <Card
          key={date || v.id}
          v={v}
          date={date}
          edit={v.reference ? undefined : () => edit(v)}
        />
      ))}
      {results.length > limit && (
        <button onClick={() => more(limit + 10)}>Show more</button>
      )}
    </>
  );
}
function Versions() {
  const { book, notify } = useApp(),
    { update } = useQuotes();
  const [versions, set] = useState<{ version: number; created_at: string }[]>(
      [],
    ),
    [message, report] = useState("");
  async function history() {
    const { data, error } = await cloud!
      .from("quotebook_versions")
      .select("version,created_at")
      .eq("owner", book.user)
      .order("version", { ascending: false })
      .limit(60);
    if (error)
      return report(
        "History unavailable. Check your connection and server migration.",
      );
    set(data);
    report(
      data.length ? "" : "No server versions yet. Sync your Quotebook first.",
    );
  }
  async function recover(version: number) {
    const { data, error } = await cloud!
      .from("quotebook_versions")
      .select("payload")
      .eq("owner", book.user)
      .eq("version", version)
      .single();
    const parsed = quoteSchema.safeParse(data?.payload);
    if (error || !parsed.success) return report("Cannot verify this version.");
    const q = parsed.data;
    if (
      !confirm(
        "Restore " +
          Object.values(q.saved).filter((m) => m.on).length +
          " bookmarks and " +
          Object.keys(q.personal).length +
          " personal quotations? This replaces only your Quotebook.",
      )
    )
      return;
    if (book.status !== "Synced" || book.conflict)
      return report("Finish syncing before restoring a version.");
    let restored = false;
    update((current) => {
      if (current !== book.data?.quotes) return current;
      restored = true;
      return q;
    });
    if (!restored) return report("The notebook changed. Sync and try again.");
    notify("Quotebook restored. Your learning progress is unchanged.");
  }
  return (
    <details>
      <summary>Quotebook recovery</summary>
      {book.user === local ? (
        <p>
          Guest entries stay in this browser. Connect an account for automatic
          server versions. Export a full notebook backup for recovery.
        </p>
      ) : (
        <>
          <p>
            When server history is configured, each changed Quotebook is
            versioned on sync. Finish syncing before restoring.
          </p>
          <button onClick={history}>Check server history</button>
          <p role="status">{message}</p>
          {versions.map((v) => (
            <div className="row" key={v.version}>
              <span>
                {new Date(v.created_at).toLocaleString()} · v{v.version}
              </span>
              <button onClick={() => recover(v.version)}>
                Restore version
              </button>
            </div>
          ))}
        </>
      )}
    </details>
  );
}
export function QuotebookView({ compact = false }: { compact?: boolean }) {
  const { book, d } = useApp(),
    { q, update } = useQuotes();
  const [pool, set] = useState<Quote[]>([]),
    [failed, fail] = useState(false),
    [tab, select] = useState<Tab>("Today"),
    [surprise, reveal] = useState<Quote>(),
    [editing, edit] = useState<{ entry?: Quote }>();
  const date = useDay(d.prefs.zone);
  function open() {
    fail(false);
    load()
      .then(set)
      .catch(() => fail(true));
  }
  useEffect(() => {
    open();
  }, []);
  const today = dailyQuote(pool, q, date);
  useEffect(() => {
    if (!today || q.history[date] || !book.canRecordDay) return;
    update((o) =>
      o.history[date]
        ? o
        : { ...o, history: { ...o.history, [date]: today.id } },
    );
  }, [book.canRecordDay, today, date, q.history, update]);
  if (failed)
    return (
      <p>
        Quotations unavailable. <button onClick={open}>Retry download</button>
      </p>
    );
  if (!today) return <p>Opening the anthology…</p>;
  if (compact)
    return (
      <section className="quoteLead">
        <h2>Quote of the Day</h2>
        <Card compact date={date} v={today} />
      </section>
    );
  function exportBook() {
    const included = [...pool, ...personalList(q)].filter(
      (v) =>
        q.saved[v.id]?.on ||
        q.personal[v.id] ||
        q.notes[v.id]?.text ||
        Object.values(q.collections).some(
          (c) => !c.deleted && c.members[v.id]?.on,
        ),
    );
    download("quotebook.json", { quotations: included, quotes: q });
  }
  return (
    <section className="quotebook">
      <div
        className="row bookTabs"
        role="group"
        aria-label="Quotebook sections"
      >
        {tabs.map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              select(t);
              reveal(undefined);
              edit(undefined);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="spread">
        <small>1,000 selections · 20 genres</small>
        <button
          onClick={() => {
            const eligible = pool.filter(
              (x) => x.id !== today.id && x.id !== surprise?.id,
            );
            reveal(eligible[Math.floor(Math.random() * eligible.length)]);
          }}
        >
          Serendipity ↗
        </button>
      </div>
      {surprise && (
        <section aria-live="polite">
          <div className="spread">
            <h2>A chance encounter</h2>
            <button className="link" onClick={() => reveal(undefined)}>
              Close discovery
            </button>
          </div>
          <Card key={surprise.id} v={surprise} />
        </section>
      )}
      {editing ? (
        <PersonalEditor entry={editing.entry} done={() => edit(undefined)} />
      ) : tab === "Today" ? (
        <>
          <Card v={today} date={date} key={date} />
          <Preferences />
        </>
      ) : (
        <Browse
          pool={pool}
          key={tab}
          tab={tab}
          edit={(entry) => {
            edit({ entry });
            document.getElementById("content")?.focus();
          }}
        />
      )}
      <div className="row">
        <button onClick={exportBook}>Export Quotebook</button>
        <a href="/sources.html">About the editions</a>
      </div>
      <Versions />
    </section>
  );
}
