import { useState } from "react";
import { useApp, Bar } from "./Notebook";
import {
  Item,
  active,
  stage,
  learn,
  labels,
  stats,
  answer,
  makeSession,
  pool,
  due,
  uid,
  benchmarks,
  study,
  shuffle,
  Personal as Entry,
  Session,
  dayKey,
} from "../lib/model";
import { download } from "../lib/storage";
import { benchmarkResults } from "../lib/analysis";
import { Application, evaluate } from "./Studio";

export function Study() {
  const { items, day, page, d, change, say, notify, go } = useApp();
  const [all, setAll] = useState(false),
    [filter, setFilter] = useState(""),
    [level, setLevel] = useState(""),
    [register, setRegister] = useState(""),
    [search, setSearch] = useState(""),
    [selected, select] = useState(""),
    [list, showList] = useState(false);
  const category = items.filter((i) => i.kind === page);
  const results = category.filter((i) => {
    const m = d.memory[i.id],
      flag = d.flags[i.id];
    return (
      (all || i.day === day) &&
      (!level || i.level === level) &&
      (!register || i.register === register) &&
      (!filter ||
        (filter === "Saved"
          ? flag?.saved
          : filter === "Difficult"
            ? flag?.hard || m?.failures
            : filter === "Learned"
              ? !!m?.studied
              : filter === "Unlearned"
                ? !m?.studied
                : stage(m) === filter)) &&
      (i.term + " " + i.meaning)
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );
  });
  const index = Math.max(
      0,
      results.findIndex((i) => i.id === selected),
    ),
    item = results[index];
  const learned = results.filter((i) => d.memory[i.id]?.studied).length;
  const registers = [
    ...new Set(category.map((i) => i.register).filter(Boolean)),
  ];
  const flag = d.flags[item?.id] || { saved: false, hard: false, note: "" };
  const mark = (v: Partial<typeof flag>) =>
    change((o) => ({
      ...o,
      flags: { ...o.flags, [item.id]: { ...flag, ...v } },
    }));
  const m = d.memory[item?.id];
  const attempts = Object.values(d.sessions)
    .flatMap((s) => s.attempts)
    .filter((a) => a.item === item?.id)
    .sort((a, b) => b.at - a.at);
  return (
    <>
      <div className="row filters">
        <select
          aria-label="Scope"
          value={all ? "all" : "today"}
          onChange={(e) => {
            setAll(e.target.value === "all");
            select("");
          }}
        >
          <option value="today">Day {day}</option>
          <option value="all">All days</option>
        </select>
        <input
          type="search"
          placeholder="Search terms or meanings"
          aria-label="Search terms or meanings"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            select("");
          }}
        />
        {page === "vocab" && (
          <select
            aria-label="Level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="">All levels</option>
            <option>C1</option>
            <option>C2</option>
          </select>
        )}
        {registers.length > 0 && (
          <select
            aria-label="Register"
            value={register}
            onChange={(e) => setRegister(e.target.value)}
          >
            <option value="">All registers</option>
            {registers.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        )}
        <select
          aria-label="Learning state"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All states</option>
          {[
            "Unlearned",
            "Learned",
            "Saved",
            "Difficult",
            "Familiar",
            "Recognised",
            "Retained",
            "Mastered",
          ].map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <button onClick={() => showList(!list)}>
          {list ? "Study view" : "List view"}
        </button>
      </div>
      {!item ? (
        <p>No matches. Try fewer filters or choose all days.</p>
      ) : (
        <>
          <div className="spread">
            <small>
              {learned} of {results.length} studied
            </small>
            {!list && (
              <small>
                {index + 1} / {results.length}
              </small>
            )}
          </div>
          <Bar value={(100 * learned) / results.length} />
          {list ? (
            <div className="list">
              {results.map((i) => (
                <button
                  key={i.id}
                  className="spread"
                  onClick={() => {
                    select(i.id);
                    showList(false);
                    window.scrollTo(0, 0);
                  }}
                >
                  {i.term}
                  <small>
                    Day {i.day} · {stage(d.memory[i.id])}
                  </small>
                </button>
              ))}
            </div>
          ) : (
            <section className="panel word">
              <div className="spread">
                <small>
                  Day {item.day} · {stage(m)}{" "}
                  {item.level && " · " + item.level + " estimate"}{" "}
                  {item.pos && " · " + item.pos}{" "}
                  {item.register && " · " + item.register}
                </small>
                <div className="row">
                  <button
                    aria-pressed={flag.saved}
                    onClick={() => mark({ saved: !flag.saved })}
                  >
                    {flag.saved ? "Saved" : "Save"}
                  </button>
                  <button
                    aria-pressed={flag.hard}
                    onClick={() => mark({ hard: !flag.hard })}
                  >
                    Difficult
                  </button>
                </div>
              </div>
              <h2>{item.term}</h2>
              <div className="row">
                <button onClick={() => say(item.term)}>▶ Listen</button>
                <span>
                  {(d.prefs.accent === "en-GB" ? item.uk : item.us) || item.ipa}
                </span>
                {!item.guide && item.syllables}
              </div>
              {item.ipa && (
                <p>
                  ˈ marks primary stress. ˌ marks secondary stress.{" "}
                  {item.uk &&
                    item.us &&
                    item.uk !== item.us &&
                    "UK " + item.uk + " · US " + item.us}
                </p>
              )}
              {page !== "precision" && (
                <p>{page === "pair" ? item.detail : item.meaning}</p>
              )}
              {item.examples?.map((e, i) => (
                <blockquote key={i}>{e}</blockquote>
              ))}
              {item.collocations?.length ? (
                <p>Word partners · {item.collocations.join(" · ")}</p>
              ) : null}
              {item.misuse && <blockquote>{item.misuse}</blockquote>}
              {item.guide && (
                <p>
                  {item.guide} · Stress syllable {item.stress}
                </p>
              )}
              {item.syn?.length ? (
                <p>Related language · {item.syn.join(", ")}</p>
              ) : null}
              {item.ant?.length ? (
                <p>Contrasts · {item.ant.join(", ")}</p>
              ) : null}
              {item.forms?.length ? (
                <p>Forms · {item.forms.join(", ")}</p>
              ) : null}
              {page === "precision" && (
                <div className="answer">
                  <small>In context · {item.target}</small>
                  <p>{item.meaning}</p>
                  {item.detail}
                </div>
              )}
              {item.detail && page !== "pair" && page !== "precision" && (
                <p>Further sense · {item.detail}</p>
              )}
              {page === "pron" && (
                <p>
                  Listen, identify the stressed syllable and repeat at half
                  speed. Then say the word in a sentence.
                </p>
              )}
              <div className="spread section">
                <button
                  disabled={!index}
                  onClick={() => select(results[index - 1]?.id)}
                >
                  ← Previous
                </button>
                <button
                  className="primary"
                  disabled={!!m?.studied}
                  onClick={() => {
                    change((old) =>
                      active({
                        ...old,
                        memory: {
                          ...old.memory,
                          [item.id]: m ? { ...m, studied: true } : learn(),
                        },
                      }),
                    );
                    const next = [
                      ...results.slice(index + 1),
                      ...results.slice(0, index),
                    ].find((i) => !d.memory[i.id]?.studied);
                    if (next) select(next.id);
                    else notify("All matching items studied.");
                  }}
                >
                  {m?.studied ? "Learned ✓" : "Mark learned"}
                </button>
                {index === results.length - 1 ? (
                  <button onClick={() => go("overview")}>Overview →</button>
                ) : (
                  <button onClick={() => select(results[index + 1].id)}>
                    Next →
                  </button>
                )}
              </div>
              <Application key={item.id} item={item} />
              <label>
                Personal notes
                <textarea
                  value={flag.note}
                  onChange={(e) => mark({ note: e.target.value })}
                />
              </label>
              <details className="section">
                <summary>Review history · {attempts.length} attempts</summary>
                <p>
                  {m
                    ? "Next review " + new Date(m.card.due).toLocaleString()
                    : "Study this item to schedule a review."}
                </p>
                {attempts.map((a) => (
                  <p key={a.id}>
                    {new Date(a.at).toLocaleString()} ·{" "}
                    {a.ok ? "Correct" : "Missed"} · {a.input}{" "}
                    {a.retry && "· Retry"}
                  </p>
                ))}
              </details>
              <a href="/sources.html">{item.source}</a>
            </section>
          )}
        </>
      )}
    </>
  );
}
export function Quiz({
  mode = "quiz",
  selection,
}: {
  mode?: string;
  selection?: Item[];
}) {
  const { items, d, day, change, go, say } = useApp();
  const [key, setKey] = useState(mode),
    [input, setInput] = useState(""),
    [response, setResponse] = useState(""),
    [lock, setLock] = useState(false);
  const sessions = Object.values(d.sessions)
    .filter(
      (s) =>
        s.key === key && (["review", "weak"].includes(key) || s.day === day),
    )
    .sort((a, b) => b.at - a.at);
  const s = sessions.find((v) => !v.ended) || sessions[0];
  const selected = selection || pool(items, day, key);
  function start() {
    const next = makeSession(key, day, selected, items, d);
    change((prev) => ({
      ...prev,
      sessions: { ...prev.sessions, [next.id]: next },
    }));
    setResponse("");
    setLock(false);
    setInput("");
  }
  const q = s?.questions.find((q) => q.item === s.pending[0]);
  const submit = (value: string) => {
    if (!s || !q || lock || !value.trim()) return;
    const next = answer(d, s.id, s.attempts.length, value);
    if (next === d) return;
    const last = next.sessions[s.id].attempts.at(-1)!;
    setLock(true);
    setResponse(
      (last.ok
        ? "Correct. "
        : "Try again later. The answer is “" + q.answer + "”. ") + q.hint,
    );
    change((old) => answer(old, s.id, s.attempts.length, value, last.at));
  };
  const latest = s?.attempts.at(-1);
  const options = q ? [...q.options] : [];
  if (q && s.attempts.some((a) => a.item === q.item) && options.length > 1)
    options.push(
      ...options.splice(0, 1 + (s.attempts.length % (options.length - 1))),
    );
  return (
    <div className="question">
      {mode === "quiz" && (
        <div className="row filters">
          {["quiz", "extended"].map((k) => (
            <button
              key={k}
              aria-pressed={k === key}
              onClick={() => {
                setKey(k);
                setResponse("");
                setLock(false);
                setInput("");
              }}
            >
              {k === "quiz" ? "Core" : "Extended"} ·{" "}
              {pool(items, day, k).length}
            </button>
          ))}
        </div>
      )}
      {!s ? (
        <section className="panel">
          <h2>
            {selected.length
              ? selected.length + " questions"
              : "Nothing waiting"}
          </h2>
          <p>
            {selected.length
              ? "Missed items return until every answer is correct. Leave whenever you like and continue where you stopped."
              : "Your next practice session will appear here."}
          </p>
          {!!selected.length && (
            <button className="primary" onClick={start}>
              Start session
            </button>
          )}
        </section>
      ) : (
        <section className="panel">
          <div className="spread">
            <small>
              {stats(s).mastered} / {s.questions.length} mastered
            </small>
            <small>{s.pending.length} remaining</small>
          </div>
          <Bar value={(100 * stats(s).mastered) / s.questions.length} />
          <p>
            {s.attempts.length} attempts · {stats(s).accuracy} first-attempt
            accuracy · {stats(s).wrong.length} misses
          </p>
          {response && (
            <div
              role="status"
              className={"answer " + (latest?.ok ? "correct" : "")}
            >
              {response}
            </div>
          )}
          {s.ended ? (
            <>
              <h2>Every answer, mastered.</h2>
              <p>
                Session complete. Long-term mastery requires delayed recall and
                independent use.
              </p>
              <Misses s={s} />
              <p>Next review · {nextDue(s, d.memory)}</p>
              <div className="row">
                <button onClick={() => go("overview")}>Overview</button>
                {!!selected.length && (
                  <button className="primary" onClick={start}>
                    {selection ? "Start another session" : "Retake"}
                  </button>
                )}
              </div>
            </>
          ) : lock ? (
            <button
              className="primary"
              autoFocus
              onClick={() => {
                setInput("");
                setLock(false);
                setResponse("");
              }}
            >
              Continue →
            </button>
          ) : (
            q && (
              <>
                <small>
                  {
                    labels[
                      items.find(
                        (i) => i.id === q.item || i.previousId === q.item,
                      )?.kind || "review"
                    ]
                  }{" "}
                  · Attempt{" "}
                  {1 + s.attempts.filter((a) => a.item === q.item).length}
                </small>
                <h2>{q.ask}</h2>
                {q.mode === "audio" && (
                  <div className="row">
                    <button onClick={() => say(q.answer)}>▶ Play audio</button>
                    <button
                      className="link"
                      onClick={() =>
                        setResponse(
                          items.find((i) => i.id === q.item)?.ipa || "",
                        )
                      }
                    >
                      Use IPA instead
                    </button>
                  </div>
                )}
                {["type", "gap"].includes(q.mode) ? (
                  <form
                    className="stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      submit(input);
                    }}
                  >
                    <input
                      aria-label="Your answer"
                      placeholder="Your answer"
                      required
                      autoFocus
                      autoComplete="off"
                      spellCheck={false}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                    />
                    <button className="primary" disabled={!input.trim()}>
                      Check answer
                    </button>
                  </form>
                ) : (
                  <div className="list">
                    {options.map((o) => (
                      <button key={o} onClick={() => submit(o)}>
                        {o}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )
          )}
        </section>
      )}
      {sessions.length > 0 && (
        <details>
          <summary>Session history</summary>
          {sessions.map((t) => (
            <p key={t.id}>
              {new Date(t.at).toLocaleString()} · {stats(t).accuracy} first
              attempt · {t.ended ? "Complete" : t.pending.length + " pending"}
            </p>
          ))}
        </details>
      )}
    </div>
  );
}
function nextDue(s: Session, mem: ReturnType<typeof useApp>["d"]["memory"]) {
  const times = s.questions
    .map((q) => mem[q.item]?.card.due)
    .filter(Boolean)
    .sort();
  return times[0]
    ? new Date(times[0]).toLocaleDateString()
    : "No items scheduled";
}
function Misses({ s }: { s: Session }) {
  return (
    <p>
      {[...new Set(stats(s).wrong.map((a) => a.item))]
        .map(
          (k) =>
            s.questions.find((q) => q.item === k)?.answer +
            " × " +
            stats(s).wrong.filter((a) => a.item === k).length,
        )
        .join(" · ")}
    </p>
  );
}
export function Review() {
  const { items, d, page } = useApp(),
    weak = page === "weak";
  const selected = items
    .filter((i) => {
      const m = d.memory[i.id];
      return weak ? d.flags[i.id]?.hard || m?.miss : m && due(m);
    })
    .sort((a, b) => {
      const x = d.memory[a.id],
        y = d.memory[b.id];
      return (
        (weak
          ? (y?.miss || 0) - (x?.miss || 0)
          : Date.parse(x.card.due) - Date.parse(y.card.due)) ||
        (y?.failures || 0) - (x?.failures || 0)
      );
    });
  return (
    <>
      <p>
        {selected.length} items · Up to {d.prefs.size} per session
      </p>
      <Quiz mode={page} selection={selected.slice(0, d.prefs.size)} />
      {selected.map((i) => (
        <details key={i.id}>
          <summary>
            {i.term} · {d.memory[i.id]?.miss || 0} misses
          </summary>
          <p>
            {i.meaning} · {stage(d.memory[i.id])}
          </p>
          <p>{i.examples?.[0]}</p>
          {Object.values(d.sessions)
            .flatMap((s) => s.attempts)
            .filter((a) => a.item === i.id && !a.ok)
            .map((a) => (
              <p key={a.id}>
                {new Date(a.at).toLocaleDateString()} · {a.input}
              </p>
            ))}
          <p>Recall the phrase, then use it in an original sentence.</p>
        </details>
      ))}
      {weak &&
        Object.values(d.work)
          .filter((w) => w.feedback?.weaknesses.length)
          .map((w) => (
            <section className="panel" key={w.id}>
              {w.feedback!.weaknesses.join(" ")}
              <p>{w.feedback!.exercise}</p>
            </section>
          ))}
    </>
  );
}
export function Assessments() {
  const { day, go, d, items } = useApp();
  const [sample] = useState(() =>
    study.flatMap((k) =>
      shuffle(
        items.filter((i) => i.kind === k && (day === 1 || i.day < day)),
      ).slice(0, 3),
    ),
  );
  return (
    <>
      <div className="row filters">
        {benchmarks.map((n) => (
          <button
            key={n}
            aria-pressed={day === n}
            onClick={() => go("assessment", n)}
          >
            Day {n}
            {benchmarkResults(d).some((t) => t.day === n && t.complete)
              ? " ✓"
              : ""}
          </button>
        ))}
      </div>
      {benchmarks.includes(day) ? (
        <>
          <h2>
            {day === 1
              ? "Initial benchmark"
              : day === 30
                ? "Midpoint"
                : day === 60
                  ? "Final assessment"
                  : "Cumulative assessment"}
          </h2>
          <p>
            Complete the recall sample and both production tasks. Compare your
            first attempts and revisions in the progress report.
          </p>
          <div className="row">
            {(["writing", "speaking"] as const).map((k) => (
              <button key={k} onClick={() => go(k)}>
                {labels[k]}{" "}
                {Object.values(d.work).some(
                  (w) => w.kind === k && w.day === day,
                )
                  ? "✓"
                  : ""}
              </button>
            ))}
          </div>
          <Quiz mode="assessment" selection={sample} />
        </>
      ) : (
        <p>Select an assessment day to begin.</p>
      )}
    </>
  );
}
const empty: Entry = {
  id: "",
  term: "",
  meaning: "",
  category: "Vocabulary",
  context: "",
  example: "",
  source: "",
  tags: "",
  pronunciation: "",
  notes: "",
  at: 0,
};
export function Personal() {
  const { d, change, say, notify } = useApp(),
    [entry, edit] = useState(empty),
    [query, search] = useState("");
  const entries = Object.values(d.entries);
  const [busy, loading] = useState(false);
  async function suggest() {
    const original = entry.term;
    loading(true);
    try {
      const result = await evaluate({
        id: uid(),
        at: Date.now(),
        day: 1,
        kind: "personal",
        prompt: "Suggest a definition and one example. " + entry.category,
        text: original + " " + entry.context,
        targets: [original],
      });
      edit((o) =>
        o.term !== original
          ? o
          : {
              ...o,
              meaning: o.meaning || result.summary,
              example: o.example || result.exercise,
            },
      );
      notify("Check the suggested wording before saving.");
    } catch (e) {
      notify(String(e));
    } finally {
      loading(false);
    }
  }
  const save = () => {
    if (!entry.term.trim() || !entry.meaning.trim()) return;
    const e = { ...entry, id: entry.id || uid(), at: entry.at || Date.now() };
    change((o) =>
      active({
        ...o,
        entries: { ...o.entries, [e.id]: e },
        memory: { ...o.memory, [e.id]: o.memory[e.id] || learn() },
      }),
    );
    edit(empty);
    notify("Added to your review schedule.");
  };
  return (
    <>
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="fields">
          {Object.keys(empty)
            .filter((k) => !["id", "at"].includes(k))
            .map((k) => (
              <label key={k}>
                {k[0].toUpperCase() + k.slice(1)}
                {k === "category" ? (
                  <select
                    value={entry.category}
                    onChange={(e) =>
                      edit({ ...entry, category: e.target.value })
                    }
                  >
                    {["Vocabulary", "Idiom", "Collocation", "Expression"].map(
                      (v) => (
                        <option key={v}>{v}</option>
                      ),
                    )}
                  </select>
                ) : (
                  <input
                    required={["term", "meaning"].includes(k)}
                    value={entry[k as keyof Entry]}
                    onChange={(e) => edit({ ...entry, [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
        </div>
        <div className="row">
          <button className="primary">
            {entry.id ? "Save changes" : "Add entry"}
          </button>
          <button
            type="button"
            disabled={busy || !entry.term.trim()}
            onClick={suggest}
          >
            {busy ? "Checking…" : "Suggest missing fields with AI"}
          </button>
          {entry.id && (
            <button type="button" onClick={() => edit(empty)}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className="row filters">
        <input
          aria-label="Search personal lexicon"
          placeholder="Search terms, tags or category"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <button onClick={() => download("lexicon.json", entries)}>
          Export ({entries.length})
        </button>
      </div>
      {entries
        .filter((e) =>
          JSON.stringify(e).toLowerCase().includes(query.toLowerCase()),
        )
        .map((e) => (
          <section className="panel" key={e.id}>
            <small>
              {e.category} · {dayKey(d.prefs.zone, e.at)} ·{" "}
              {stage(d.memory[e.id])}
            </small>
            <h2>{e.term}</h2>
            <p>{e.meaning}</p>
            <p>
              {[
                e.pronunciation,
                e.context,
                e.example,
                e.notes,
                e.source,
                e.tags,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div className="row">
              <button onClick={() => say(e.term)}>Listen</button>
              <button
                onClick={() => {
                  edit(e);
                  window.scrollTo(0, 0);
                }}
              >
                Edit
              </button>
              <button
                onClick={() => {
                  if (
                    Object.values(d.sessions).some((s) =>
                      s.pending.includes(e.id),
                    )
                  )
                    return notify(
                      "Complete the open review before deleting this entry.",
                    );
                  if (confirm("Remove this entry and its review schedule?")) {
                    change((o) => {
                      const next = structuredClone(o);
                      delete next.entries[e.id];
                      delete next.memory[e.id];
                      delete next.flags[e.id];
                      return next;
                    });
                    edit(empty);
                  }
                }}
              >
                Delete
              </button>
            </div>
          </section>
        ))}
    </>
  );
}
