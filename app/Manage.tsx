import { useEffect, useState } from "react";
import { get, set } from "idb-keyval";
import { useApp, Streak, Bar } from "./Notebook";
import {
  cloud,
  download,
  merge,
  token,
  local,
  storageKey,
} from "../lib/storage";
import {
  Data,
  validate,
  labels,
  optional,
  fresh,
  stage,
  stats,
  due,
  days,
  dayKey,
  study,
} from "../lib/model";
import {
  benchmarkResults,
  feedbackTrends,
  languageSample,
} from "../lib/analysis";
import { quoteSchema, mergeQuotes } from "../lib/quotes";
import { Recordings } from "./Studio";

function exportAll(d: Data, change: ReturnType<typeof useApp>["change"]) {
  const t = Date.now(),
    next = { ...d, exports: [...d.exports, t] };
  download("backup-" + dayKey(d.prefs.zone) + ".json", next);
  change(() => next);
}
export function Backup() {
  const { d, items, book, change, notify } = useApp();
  const [onlyQuotes, narrow] = useState(false);
  const [incoming, preview] = useState<Data>(),
    [error, fail] = useState("");
  const parse = (value: unknown) => {
    try {
      const standalone =
        !!value &&
        typeof value === "object" &&
        "quotations" in value &&
        "quotes" in value &&
        !("version" in value);
      narrow(standalone);
      if (standalone)
        preview({ ...d, quotes: quoteSchema.parse(value.quotes) });
      else {
        const restored = validate(value, items);
        if (value && typeof value === "object" && !("quotes" in value))
          restored.quotes = d.quotes;
        preview(restored);
      }
      fail("");
    } catch {
      preview(undefined);
      fail(
        "This file is incomplete or incompatible. Select an unmodified Verbalé version 2 backup.",
      );
    }
  };
  async function restore(replace: boolean) {
    if (!incoming) return;
    if (
      replace &&
      prompt(
        onlyQuotes
          ? "Replace only the Quotebook? Type REPLACE to confirm."
          : "Replace all learning data? Type REPLACE to confirm.",
      ) !== "REPLACE"
    )
      return;
    const next = validate(
      onlyQuotes
        ? {
            ...d,
            quotes: replace
              ? incoming.quotes
              : mergeQuotes(d.quotes, incoming.quotes),
          }
        : replace
          ? incoming
          : merge(d, incoming),
      items,
    );
    await set("recovery:" + book.user, d);
    let applied = false;
    change((o) => {
      if (o !== d) return o;
      applied = true;
      return next;
    });
    if (!applied)
      return fail(
        "The notebook changed during restore. Check the preview and try again.",
      );
    preview(undefined);
    notify("Backup applied. The previous copy is available on this device.");
  }
  return (
    <>
      <section className="panel">
        <h2>Keep an independent copy</h2>
        <p>
          Version 2 includes learning records, attempts, drafts, feedback and
          settings, including your Quotebook. Download audio separately below.
          Keep exports private.
        </p>
        <div className="row">
          <button className="primary" onClick={() => exportAll(d, change)}>
            Export full backup
          </button>
          <button
            onClick={() =>
              download("history.json", {
                submissions: d.work,
                drafts: d.drafts,
              })
            }
          >
            Writing & speech
          </button>
          <button onClick={() => download("lexicon.json", d.entries)}>
            Lexicon
          </button>
        </div>
        {d.exports.length > 0 && (
          <p>Last export · {new Date(d.exports.at(-1)!).toLocaleString()}</p>
        )}
      </section>
      <section className="panel stack">
        <h2>Restore a backup</h2>
        <p>Choose a full notebook or a Quotebook export.</p>
        <input
          aria-label="Backup file"
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            preview(undefined);
            if (file)
              try {
                parse(JSON.parse(await file.text()));
              } catch {
                fail("Invalid JSON file. Choose a complete backup.");
              }
          }}
        />
        <div className="row">
          {[false, true].map((remote) => (
            <button
              key={String(remote)}
              onClick={async () => {
                const copy = await book.recovery(remote);
                if (copy) parse(copy);
                else notify("No recovery copy on this device.");
              }}
            >
              {remote ? "Previous remote copy" : "Previous local copy"}
            </button>
          ))}
          {book.user !== local && (
            <button
              onClick={async () => {
                const v = await get(storageKey(local));
                if (v) parse(v.data);
                else notify("No guest work found.");
              }}
            >
              Import guest work
            </button>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        {incoming && (
          <div>
            <h3>Preview · {new Date(incoming.started).toLocaleDateString()}</h3>
            {onlyQuotes ? (
              <p>
                Quotebook only · {Object.keys(incoming.quotes.personal).length}{" "}
                personal quotes ·{" "}
                {
                  Object.values(incoming.quotes.saved).filter((m) => m.on)
                    .length
                }{" "}
                bookmarks. Learning records stay unchanged.
              </p>
            ) : (
              <p>
                {Object.keys(incoming.memory).length} items ·{" "}
                {Object.keys(incoming.work).length} submissions ·{" "}
                {Object.keys(incoming.drafts).length} drafts ·{" "}
                {Object.keys(incoming.sessions).length} sessions ·{" "}
                {Object.keys(incoming.entries).length} personal entries ·{" "}
                {
                  Object.values(incoming.quotes.saved).filter((m) => m.on)
                    .length
                }{" "}
                saved quotes · {Object.keys(incoming.quotes.personal).length}{" "}
                personal quotes
              </p>
            )}
            <p>
              {!onlyQuotes &&
                "Merging keeps current study preferences and personal lexicon entries on conflict. Replacing overwrites the notebook. "}{" "}
              Quotebook edits use the newest timestamps. This device keeps its
              daily selection on matching dates.
            </p>
            <div className="row">
              <button onClick={() => restore(false)}>Merge</button>
              <button onClick={() => restore(true)}>Replace</button>
              <button onClick={() => preview(undefined)}>Cancel</button>
            </div>
          </div>
        )}
      </section>
      {Object.entries(d.drafts)
        .filter(([k]) => k.includes("_copy_"))
        .map(([k, v]) => (
          <details key={k}>
            <summary>Recovered draft · {k.split("_copy_")[0]}</summary>
            <p className="pre">{v}</p>
            <button onClick={() => download(k + ".txt", new Blob([v]))}>
              Download draft
            </button>
          </details>
        ))}
      <section className="panel">
        <h2>Recordings</h2>
        <Recordings />
      </section>
    </>
  );
}
export function Settings() {
  const { d, change, p, book, notify, go } = useApp();
  const [email, setEmail] = useState(""),
    [ai, setAi] = useState("Checking availability…");
  useEffect(() => {
    fetch("/api/feedback")
      .then((r) => r.json())
      .then((v) =>
        setAi(
          v.available
            ? "AI is configured. Sign in to request evaluation."
            : "AI is unavailable. You can submit work and request feedback later.",
        ),
      )
      .catch(() => setAi("AI unavailable offline."));
  }, []);
  const setPref = (v: Partial<Data["prefs"]>) =>
    change((o) => ({ ...o, prefs: { ...o.prefs, ...v } }));
  async function signIn() {
    if (!cloud) return;
    const { error } = await cloud.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: location.origin },
    });
    notify(error ? error.message : "Check your email for a sign-in link.");
  }
  async function remove() {
    if (
      prompt(
        "Delete this cloud account permanently? Export first. Type DELETE to proceed.",
      ) !== "DELETE"
    )
      return;
    await book.flush();
    const res = await fetch("/api/account", {
      method: "DELETE",
      headers: { Authorization: "Bearer " + (await token()) },
    });
    if (!res.ok)
      return notify("Sign in again and delete any uploaded recordings first.");
    await cloud?.auth.signOut();
    notify("Cloud account deleted.");
  }
  return (
    <>
      <section className="panel">
        <h2>Account</h2>
        <p>
          Day {p.current} of 60 · Started{" "}
          {new Date(d.started).toLocaleDateString()} · {book.status}
        </p>
        {!cloud ? (
          <p>
            Local practice is active on this browser. Configure Supabase to
            enable secure email sign-in and cross-device sync. Export a backup
            before clearing browser data.
          </p>
        ) : book.email ? (
          <div className="row">
            {book.email}
            <button onClick={book.sync}>Sync now</button>
            <button
              onClick={async () => {
                await book.flush();
                await cloud?.auth.signOut();
              }}
            >
              Sign out
            </button>
            <button onClick={remove}>Delete account</button>
          </div>
        ) : (
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              signIn();
            }}
          >
            <input
              type="email"
              required
              aria-label="Email address"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button>Send sign-in link</button>
            <p>
              Guest work stays on this browser. Import it from Backup after
              sign-in.
            </p>
          </form>
        )}
        <p>{ai}</p>
        <button onClick={() => go("backup")}>Backup / restore</button>
      </section>
      <section className="panel stack">
        <h2>Daily practice</h2>
        <div className="fields">
          <label>
            Time zone
            <select
              value={d.prefs.zone}
              onChange={(e) => setPref({ zone: e.target.value })}
            >
              {[
                ...new Set([
                  d.prefs.zone,
                  "UTC",
                  ...Intl.supportedValuesOf("timeZone"),
                ]),
              ].map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </label>
          <label>
            Review size
            <select
              value={d.prefs.size}
              onChange={(e) => setPref({ size: +e.target.value })}
            >
              {[5, 10, 15, 20, 30, 50, 100].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Pronunciation
            <select
              value={d.prefs.accent}
              onChange={(e) =>
                setPref({ accent: e.target.value as "en-GB" | "en-US" })
              }
            >
              <option value="en-GB">British</option>
              <option value="en-US">American</option>
            </select>
          </label>
          <label>
            Playback speed · {d.prefs.rate}×
            <input
              type="range"
              min=".5"
              max="1.5"
              step=".1"
              value={d.prefs.rate}
              onChange={(e) => setPref({ rate: +e.target.value })}
            />
          </label>
        </div>
        <p>
          Speech uses available device voices. The preferred accent may be
          unavailable.
        </p>
        <h3>Require extra activities</h3>
        <p>
          These change the completion criteria across all 60 days. Existing work
          is preserved.
        </p>
        <div className="fields">
          {optional.map((k) => (
            <label className="row" key={k}>
              <input
                type="checkbox"
                checked={d.prefs.extras.includes(k)}
                onChange={(e) =>
                  setPref({
                    extras: e.target.checked
                      ? [...d.prefs.extras, k]
                      : d.prefs.extras.filter((v) => v !== k),
                  })
                }
              />
              {labels[k]}
            </label>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Recordings</h2>
        <Recordings />
      </section>
      <section className="panel">
        <h2>Reset programme</h2>
        <p>
          Clears course progress, submissions, drafts and quizzes. Personal
          entries, recordings, the Quotebook and settings remain.
        </p>
        <div className="row">
          <button onClick={() => exportAll(d, change)}>Export first</button>
          <button
            onClick={async () => {
              if (
                prompt("Clear the programme? Type RESET to confirm.") ===
                "RESET"
              ) {
                await set("recovery:" + book.user, d);
                change(() => ({
                  ...fresh(),
                  quotes: d.quotes,
                  audio: d.audio,
                  prefs: d.prefs,
                  entries: d.entries,
                  memory: Object.fromEntries(
                    Object.entries(d.memory).filter(([k]) => d.entries[k]),
                  ),
                }));
                go("overview", 1);
              }
            }}
          >
            Reset programme
          </button>
        </div>
      </section>
      <a href="/sources.html">Content sources and licences</a>
    </>
  );
}
export function Report() {
  const { d, p, items, go } = useApp();
  const work = Object.values(d.work).sort((a, b) => a.at - b.at),
    sessions = Object.values(d.sessions).sort((a, b) => a.at - b.at);
  const counts = study.map((k) => {
    const all = items.filter((i) => i.kind === k),
      ms = all.map((i) => d.memory[i.id]).filter(Boolean);
    return {
      name: labels[k],
      total: all.length,
      studied: ms.filter((m) => m.studied).length,
      retained: ms.filter((m) => ["Retained", "Mastered"].includes(stage(m)))
        .length,
      mastered: ms.filter((m) => stage(m) === "Mastered").length,
      active: ms.filter((m) => m.uses.length).length,
    };
  });
  const trends = work.map((w) => {
    const words = w.text.toLowerCase().match(/[a-z’'-]+/g) || [],
      long = words.length >= 50;
    return {
      day: w.day,
      kind: w.kind,
      length: words.length,
      uniquePer50: long ? new Set(words.slice(0, 50)).size : null,
      fillersPer100:
        long && ["speaking", "impromptu"].includes(w.kind)
          ? Math.round(
              (100 *
                words.filter((v) => ["um", "uh", "erm"].includes(v)).length) /
                words.length,
            )
          : null,
      scores: w.feedback?.scores,
    };
  });
  const samples = work
    .filter((w) =>
      ["writing", "speaking", "literary", "impromptu"].includes(w.kind),
    )
    .map((w) => ({ day: w.day, kind: w.kind, ...languageSample(w.text) }));
  const tests = benchmarkResults(d),
    scores = feedbackTrends(work);
  const reviews = Object.values(d.memory).filter((m) => due(m)).length;
  const weaknesses = items
    .filter((i) => d.memory[i.id]?.failures || d.flags[i.id]?.hard)
    .map((i) => i.term);
  const plan =
    "Clear overdue reviews in small sessions. Revisit difficult items in writing and record a fresh one-minute response each week.";
  const history = sessions.map((s) => ({
    day: s.day,
    type: s.key,
    first: stats(s).accuracy,
    correct: s.attempts.filter((a) => !a.retry && a.ok).length,
    firstAttempts: s.attempts.filter((a) => !a.retry).length,
    complete: !!s.ended,
  }));
  const weeks = days
    .filter((n) => n % 7 === 1)
    .map((start) => {
      const h = history.filter((s) => s.day >= start && s.day < start + 7),
        n = h.reduce((a, b) => a + b.firstAttempts, 0);
      return {
        start,
        accuracy: n
          ? Math.round((h.reduce((a, b) => a + b.correct, 0) / n) * 100) + "%"
          : "—",
      };
    });
  return (
    <>
      <section className="panel">
        <h2>
          {p.complete.length} days complete · {p.percent}%
        </h2>
        <Bar value={p.percent} />
        <Streak d={d} />
        <p>
          {work.filter((w) => w.kind === "writing").length} writing submissions
          · {work.filter((w) => w.kind === "speaking").length} speaking
          submissions ·{" "}
          {history.filter((h) => h.type === "quiz" && h.complete).length}{" "}
          completed core sessions · {reviews} due
        </p>
        <button
          className="primary"
          onClick={() =>
            download("report.json", {
              completedDays: p.complete,
              progress: p.percent,
              counts,
              trends,
              history,
              weeks,
              weaknesses,
              reviews,
              plan,
              samples,
              tests,
              scores,
            })
          }
        >
          Export report
        </button>
      </section>
      <div className="two">
        {counts.map((c) => (
          <section key={c.name} className="panel">
            <h3>
              {c.name} · {c.studied} / {c.total}
            </h3>
            <Bar value={(100 * c.studied) / c.total} />
            {c.retained} retained · {c.mastered} mastered · {c.active}{" "}
            independently used
          </section>
        ))}
      </div>
      <div className="section">
        <h2>First attempts</h2>
        <p>
          Includes all sessions by curriculum week. Internal results do not
          confer CEFR certification.
        </p>
      </div>
      {weeks.map((w) => (
        <details key={w.start}>
          <summary>
            Days {w.start}–{Math.min(60, w.start + 6)} · {w.accuracy}
          </summary>
          {history
            .filter((h) => h.day >= w.start && h.day < w.start + 7)
            .map((h, i) => (
              <p key={i}>
                Day {h.day} · {h.type} · {h.first} ·{" "}
                {h.complete ? "Complete" : "In progress"}
              </p>
            ))}
        </details>
      ))}
      <section className="panel">
        <h2>Benchmarks</h2>
        <p>
          The first completed recall sample is kept alongside writing and speech
          for each milestone.
        </p>
        <div className="list">
          {tests.map((t) => (
            <button
              className="spread"
              key={t.day}
              onClick={() => go("assessment", t.day)}
            >
              Day {t.day} · {t.accuracy || "No score"}
              <span>
                {t.complete
                  ? "Complete"
                  : [
                      t.accuracy ? "" : "Recall",
                      t.writing ? "" : "Writing",
                      t.speaking ? "" : "Speaking",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Feedback trends</h2>
        <p>
          Mean scores out of ten for evaluated responses of at least 50 words.
          Compare work from the same rubric and model.
        </p>
        {scores.map((s) => (
          <div key={s.kind}>
            <h3>{s.kind === "writing" ? "Writing" : "Speaking transcripts"}</h3>
            {!s.points.length ? (
              <p>No comparable evaluations yet.</p>
            ) : (
              s.points.map((v, i) => (
                <div key={i}>
                  Day {v.day} · {v.mean}/10 · {v.corrections} suggested edits
                  per 100 words · {v.model} · {v.rubric}
                  <Bar value={v.mean * 10} />
                </div>
              ))
            )}
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Expression history</h2>
        <p>
          Vocabulary variety compares the first 50 words. Filler counts cover
          um, uh and erm in transcripts.
        </p>
        {trends.map((t, i) => (
          <p key={i}>
            Day {t.day} · {labels[t.kind]} · {t.length} words{" "}
            {t.uniquePer50 !== null &&
              " · " + t.uniquePer50 + " distinct in 50"}{" "}
            {t.fillersPer100 !== null &&
              " · " + t.fillersPer100 + " fillers per 100"}{" "}
            {t.scores
              ?.map((s) => s.criterion + " " + s.score + "/10")
              .join(" · ")}
          </p>
        ))}
      </section>
      <section className="panel">
        <h2>Repetition and rhythm</h2>
        <p>
          Repetition may be deliberate. Consider whether each occurrence earns
          its place.
        </p>
        {samples
          .filter((s) => s.range || s.repeated.length || s.phrases.length)
          .map((s, i) => (
            <p key={i}>
              Day {s.day} · {labels[s.kind]}{" "}
              {s.range && " · Sentence length " + s.range.join("–") + " words"}{" "}
              {s.repeated
                .concat(s.phrases)
                .map((v) => " · " + v.term + " × " + v.n)
                .join("")}
            </p>
          ))}
      </section>
      <section className="panel">
        <h2>After day 60</h2>
        <p>{plan}</p>
        <div className="row">
          <button onClick={() => go("weak")}>
            {weaknesses.length} difficult items
          </button>
          <button onClick={() => go("review")}>Daily review</button>
        </div>
      </section>
    </>
  );
}
