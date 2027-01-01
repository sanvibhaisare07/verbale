"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  Page,
  Item,
  labels,
  progress,
  Data,
  pad,
  days,
  due,
  core,
  optional,
  stats,
  stage,
  dayKey,
  study,
  toItem,
  benchmarks,
} from "../lib/model";
import { QuotebookView } from "./Quotebook";
import { useNotebook } from "./useNotebook";
import { Study, Quiz, Personal, Review, Assessments } from "./Practice";
import { Studio, Debate } from "./Studio";
import { Settings, Backup, Report } from "./Manage";

type Context = {
  d: Data;
  book: ReturnType<typeof useNotebook>;
  change: (fn: (d: Data) => Data) => void;
  items: Item[];
  day: number;
  page: Page;
  go: (p: Page, n?: number) => void;
  p: ReturnType<typeof progress>;
  say: (text: string) => void;
  notify: (s: string) => void;
};
const App = createContext<Context>(null!);
export const useApp = () => useContext(App);
const primary: Page[] = ["overview", ...core];
const sections: [string, Page[]][] = [
  ["Your practice", [...primary, "quotebook"]],
  ["Learn", ["pair", "precision", "phrase", "personal"]],
  ["Retain", ["review", "weak", "assessment", "analytics"]],
  ["Express", ["literary", "refine", "impromptu", "elocution", "debate"]],
  ["Account", ["settings", "backup"]],
];
export default function Home() {
  const [course, setCourse] = useState<Item[]>([]),
    [loadError, setLoadError] = useState(""),
    [page, setPage] = useState<Page>("overview"),
    [selected, setSelected] = useState<number>(),
    [library, expand] = useState(false),
    [open, setOpen] = useState(false),
    [notice, notify] = useState("");
  const book = useNotebook(course),
    d = book.data;
  useEffect(() => {
    fetch("/course.json")
      .then((r) => r.json())
      .then(setCourse)
      .catch(() => setLoadError("Course unavailable. Reconnect and refresh."));
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((reg) => {
          reg.addEventListener("updatefound", () => {
            const worker = reg.installing;
            worker?.addEventListener("statechange", () => {
              if (
                worker.state === "installed" &&
                navigator.serviceWorker.controller
              )
                notify(
                  "Update ready. Close all Verbalé tabs and reopen to apply it.",
                );
            });
          });
        })
        .catch(() => notify("Offline caching is unavailable."));
  }, []);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => notify(""), 5500);
      return () => clearTimeout(t);
    }
  }, [notice]);
  useEffect(() => {
    const read = () => {
      const [key, num] = location.hash.slice(1).split("/");
      setPage(Object.hasOwn(labels, key) ? (key as Page) : "overview");
      setSelected(days.includes(+num) ? +num : undefined);
      setOpen(false);
      window.scrollTo(0, 0);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const items = useMemo(
    () => course.concat(Object.values(d?.entries || {}).map(toItem)),
    [course, d?.entries],
  );
  if (!d || !course.length)
    return (
      <div className="loading">
        <h1>VERBALÉ</h1>
        <p>{book.error || loadError || "Opening your practice…"}</p>
        {(book.error || loadError) && (
          <button onClick={() => location.reload()}>Retry</button>
        )}
      </div>
    );
  const p = progress(d, course),
    day = selected || p.current;
  function go(next: Page, n = day) {
    location.hash = next + "/" + n;
    setPage(next);
    setSelected(n);
    setOpen(false);
    window.scrollTo(0, 0);
  }
  function say(text: string) {
    if (!window.speechSynthesis) {
      notify("Speech playback is unavailable in this browser.");
      return;
    }
    const u = new SpeechSynthesisUtterance(text.replace(/[|*]/g, " "));
    u.lang = d!.prefs.accent;
    u.rate = d!.prefs.rate;
    u.onerror = (e) => {
      if (!["canceled", "interrupted"].includes(e.error))
        notify("No voice available. Check your browser speech settings.");
    };
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  const context = {
    d,
    book,
    change: book.change,
    items,
    day,
    page,
    go,
    p,
    say,
    notify,
  };
  const date = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: d.prefs.zone,
  }).format(new Date());
  const content =
    page === "overview" ? (
      <Dashboard />
    ) : page === "quotebook" ? (
      <QuotebookView />
    ) : study.some((k) => k === page) ? (
      <Study />
    ) : page === "quiz" ? (
      <Quiz />
    ) : page === "personal" ? (
      <Personal />
    ) : page === "review" || page === "weak" ? (
      <Review />
    ) : page === "assessment" ? (
      <Assessments />
    ) : page === "debate" ? (
      <Debate />
    ) : page === "backup" ? (
      <Backup />
    ) : page === "settings" ? (
      <Settings />
    ) : page === "analytics" ? (
      <Report />
    ) : (
      <Studio />
    );
  return (
    <App.Provider value={context}>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        Skip to content
      </a>
      {open && (
        <button
          className="veil"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={open ? "open" : ""}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        <button className="brand" onClick={() => go("overview", p.current)}>
          <b>V.</b>
          <span>
            VERBALÉ<small>The art of expression</small>
          </span>
        </button>
        <nav>
          {sections.map(([title, keys], i) => (
            <div
              key={title}
              hidden={i > 0 && !library && primary.includes(page)}
            >
              <small>{title}</small>
              {keys.map((k, j) => (
                <button
                  key={k}
                  aria-current={k === page ? "page" : undefined}
                  onClick={() => go(k)}
                >
                  <em>{k === "quotebook" ? "“" : !i ? pad(j) : "·"}</em>
                  {labels[k]}
                  {k === "review" && (
                    <small>
                      {
                        items.filter(
                          (v) => d.memory[v.id] && due(d.memory[v.id]),
                        ).length
                      }
                    </small>
                  )}
                </button>
              ))}
              {!i && primary.includes(page) && (
                <button
                  className="library"
                  aria-expanded={library}
                  onClick={() => expand(!library)}
                >
                  {library ? "− Close library" : "+ More practice & settings"}
                </button>
              )}
            </div>
          ))}
        </nav>
        <button className="edition" onClick={() => go("analytics")}>
          <small>The 60-day edition</small>
          <Bar value={p.percent} />
          <span className="spread">
            DAY {pad(p.current)} / 60 <span>{p.percent}%</span>
          </span>
        </button>
      </aside>
      <div className="shell">
        <header>
          <button
            className="menu"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
          <div>
            <small>{date}</small>
            <h2>A little better, every day.</h2>
          </div>
          <div className="row sync">
            <button
              className="status"
              onClick={() =>
                book.status.includes("failed") ? book.sync() : go("settings")
              }
            >
              <i />
              {book.status}
            </button>
            <button className="link" onClick={() => go("backup")}>
              Backup / restore
            </button>
          </div>
        </header>
        <main id="content" tabIndex={-1}>
          {book.error && (
            <p role="alert" className="panel">
              {book.error}
            </p>
          )}
          {book.conflict && (
            <div className="panel">
              <h2>Two versions need your attention</h2>
              <p>
                Both copies will be saved on this device. Merging keeps this
                device’s settings and preserves conflicting drafts separately.
              </p>
              <div className="row">
                {(["merge", "cloud", "local"] as const).map((v) => (
                  <button key={v} onClick={() => book.resolve(v)}>
                    {v === "merge" ? "Merge both" : "Keep " + v + " version"}
                  </button>
                ))}
              </div>
            </div>
          )}
          {page !== "quotebook" &&
            (page !== "overview" || day !== p.current) && (
              <div className="spread daynav">
                <button
                  className="link"
                  onClick={() => go("overview", p.current)}
                >
                  ← Current day
                </button>
                <select
                  aria-label="Practice day"
                  value={day}
                  onChange={(e) => go(page, +e.target.value)}
                >
                  {days.map((n) => (
                    <option value={n} key={n}>
                      Day {pad(n)}
                      {p.complete.includes(n)
                        ? " ✓"
                        : n > p.current
                          ? " · Preview"
                          : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}
          {page !== "overview" && <h1>{labels[page]}</h1>}
          <div key={book.user + page + day}>{content}</div>
        </main>
      </div>
      {notice && (
        <button role="status" className="toast" onClick={() => notify("")}>
          {notice}
        </button>
      )}
    </App.Provider>
  );
}
export function Bar({ value }: { value: number }) {
  return (
    <div className="bar">
      <div style={{ width: value + "%" }} />
    </div>
  );
}
const actions: Partial<Record<Page, string>> = {
  vocab: "Learn today’s words",
  writing: "Write to today’s prompt",
  speaking: "Speak for one minute",
  pron: "Practise five words",
  idiom: "Explore ten expressions",
  quiz: "Recall today’s material",
};
export function Streak({ d }: { d: Data }) {
  const dates = Object.keys(d.activity).sort();
  let longest = 0,
    current = 0,
    last = 0;
  for (const t of dates) {
    const stamp = Date.parse(t);
    current = stamp - last === 86400000 ? current + 1 : 1;
    longest = Math.max(longest, current);
    last = stamp;
  }
  if (Date.parse(dayKey(d.prefs.zone)) - last > 86400000) current = 0;
  return (
    <span>
      {current} day streak · Best {longest}
    </span>
  );
}
function Dashboard() {
  const { p, items, d, go, day } = useApp();
  const learned = items.filter(
    (x) => x.kind === "vocab" && d.memory[x.id]?.studied,
  );
  const reviews = items.filter((x) => d.memory[x.id] && due(d.memory[x.id]));
  const q = Object.values(d.sessions)
    .filter((s) => s.day === day && ["quiz", "extended"].includes(s.key))
    .sort((a, b) => b.at - a.at)[0];
  const card = (k: Page, i: number) => (
    <button className="task" onClick={() => go(k)} key={k}>
      <em>{pad(i + 1)}</em>
      <div>
        <h3>{labels[k]}</h3>
        {actions[k] && <span>{actions[k]}</span>}
      </div>
      <b className={p.done.has(k + day) ? "checked" : ""}>
        {p.done.has(k + day) ? "✓" : "→"}
      </b>
    </button>
  );
  return (
    <>
      <div className="hero">
        <section className="lead">
          <small>A 60-day practice in expression</small>
          <h1>
            Say what you mean.
            <br />
            Mean what you say.
          </h1>
          <p>
            A quiet, consistent practice in finding better words, writing with
            clarity and speaking with confidence.
          </p>
        </section>
        <section className="current">
          <div>
            <strong>{pad(p.current)}</strong> / 60
            <small>Your current day</small>
          </div>
          <div>
            <Bar value={p.percent} />
            <div className="spread">
              {p.percent}% programme tasks{" "}
              <span>{p.complete.length} days complete</span>
            </div>
          </div>
        </section>
      </div>
      <div className="metrics">
        {[
          [p.complete.length, "Days completed"],
          [learned.length, "Words learned"],
          [p.percent + "%", "Overall progress"],
        ].map(([v, k], i) => (
          <button key={k} onClick={() => go(i === 1 ? "vocab" : "analytics")}>
            <strong>
              {v}
              {!i && <span> / 60</span>}
            </strong>
            <small>{k}</small>
          </button>
        ))}
      </div>
      <div className="spread section">
        <div>
          <h2>
            {day === p.current
              ? "Today’s practice"
              : "Day " + pad(day) + " practice"}
          </h2>
          <p>Six small steps. Complete them in any order.</p>
        </div>
        <small>Day {pad(day)}</small>
      </div>
      <div className="two">{core.map(card)}</div>
      {p.complete.includes(day) && (
        <button
          className="primary section"
          onClick={() =>
            go(p.complete.length === 60 ? "analytics" : "overview", p.current)
          }
        >
          {p.complete.length === 60
            ? "View your programme report"
            : "Continue to day " + pad(p.current)}{" "}
          →
        </button>
      )}
      <div className="two section">
        <section className="panel">
          <small>Retain</small>
          <h2>Today’s Quiz</h2>
          <p>
            {q
              ? stats(q).mastered +
                " mastered · " +
                q.pending.length +
                " pending · " +
                new Set(
                  stats(q)
                    .wrong.filter((a) => q.pending.includes(a.item))
                    .map((a) => a.item),
                ).size +
                " to retry"
              : items.filter(
                  (i) =>
                    core.includes(i.kind) &&
                    study.some((k) => k === i.kind) &&
                    i.day === day,
                ).length + " new questions"}
          </p>
          <div className="row">
            <button onClick={() => go("quiz")}>Open quiz</button>
            <button onClick={() => go("review")}>
              {reviews.length} reviews due
            </button>
          </div>
        </section>
        <section className="panel">
          <small>Progress</small>
          <h2>
            <Streak d={d} />
          </h2>
          <p>
            {
              learned.filter((i) =>
                ["Retained", "Mastered"].includes(stage(d.memory[i.id])),
              ).length
            }{" "}
            words retained ·{" "}
            {learned.filter((i) => stage(d.memory[i.id]) === "Mastered").length}{" "}
            mastered
          </p>
          <div className="row">
            <button onClick={() => go("assessment")}>
              {benchmarks.includes(day) ? "Take assessment" : "Assessments"}
            </button>
            <button onClick={() => go("analytics")}>View report</button>
          </div>
        </section>
      </div>
      <QuotebookView compact />
      <div className="spread section">
        <h2>Extended practice</h2>
        <button className="link" onClick={() => go("settings")}>
          Edit routine
        </button>
      </div>
      <div className="two">{[...optional, "debate" as const].map(card)}</div>
      <div className="section">
        <h2>Your 60-day journey</h2>
        <p>
          Wine marks completed days. A dot shows activity and an underline marks
          reviews due.
        </p>
      </div>
      <div className="calendar">
        {days.map((n) => (
          <button
            key={n}
            aria-label={"Day " + n}
            className={[
              p.complete.includes(n) ? "finished" : "",
              n === p.current ? "today" : "",
              reviews.some((i) => i.day === n) ? "owed" : "",
            ].join(" ")}
            onClick={() => go("overview", n)}
          >
            {pad(n)}
            {p.partial.has(n) && " ·"}
          </button>
        ))}
      </div>
      <footer>
        <button className="link" onClick={() => go("settings")}>
          Account & settings
        </button>{" "}
        · <a href="/sources.html">Content credits</a>
      </footer>
    </>
  );
}
