import { useEffect, useRef, useState } from "react";
import { del, get, set } from "idb-keyval";
import { useApp } from "./Notebook";
import { active, Item, Data, due, labels, Submission, uid } from "../lib/model";
import { cloud, download, local, token } from "../lib/storage";

export async function evaluate(w: Submission) {
  const bearer = await token();
  if (!bearer)
    throw Error("AI unavailable. Connect your account to request feedback.");
  const r = await fetch("/api/feedback", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + bearer,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      kind: w.kind,
      text: w.text,
      prompt: w.prompt,
      targets: w.targets,
    }),
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error || "Evaluation failed. Please retry.");
  return result as NonNullable<Submission["feedback"]>;
}
export function Application({ item }: { item: Item }) {
  const { d, change, notify } = useApp();
  const [kind, mode] = useState("Sentence"),
    [waiting, busy] = useState("");
  const key = "apply_" + item.id;
  const current = d.drafts[key] || "";
  const history = Object.values(d.work)
    .filter((w) => w.item === item.id)
    .sort((a, b) => b.at - a.at);
  async function check(w: Submission) {
    busy(w.id);
    try {
      const feedback = await evaluate(w);
      change((o) => {
        if (!o.work[w.id]) return o;
        const m = o.memory[item.id];
        const applied =
          m &&
          w.prompt.startsWith("Sentence") &&
          feedback.successfulTargets.some(
            (t) =>
              w.targets.includes(t) &&
              w.text.toLowerCase().includes(t.toLowerCase()),
          );
        const memory = applied
          ? {
              ...o.memory,
              [item.id]: { ...m, uses: [...new Set([...m.uses, w.id])] },
            }
          : o.memory;
        return {
          ...o,
          memory,
          work: { ...o.work, [w.id]: { ...w, feedback } },
        };
      });
    } catch (e) {
      notify(String(e));
    } finally {
      busy("");
    }
  }
  function submit() {
    const id = uid(),
      w = {
        id,
        item: item.id,
        kind: item.kind,
        day: item.day,
        prompt: kind + " · " + item.term + " · " + item.meaning,
        text: current,
        targets: item.options || [item.term],
        at: Date.now(),
      };
    change((o) =>
      active({
        ...o,
        work: { ...o.work, [id]: w },
        drafts: { ...o.drafts, [key]: "" },
      }),
    );
  }
  return (
    <details>
      <summary>Practise using this language · {history.length} saved</summary>
      <div className="stack">
        <div className="row">
          {["Sentence", "Definition"].map((k) => (
            <button key={k} aria-pressed={kind === k} onClick={() => mode(k)}>
              {k}
            </button>
          ))}
        </div>
        <label>
          {kind === "Sentence"
            ? "Use the expression in an original context."
            : "Explain the meaning in your own words."}
          <textarea
            value={current}
            onChange={(e) => {
              const v = e.target.value;
              change((o) => ({ ...o, drafts: { ...o.drafts, [key]: v } }));
            }}
          />
        </label>
        <button disabled={!current.trim()} onClick={submit}>
          Save response
        </button>
        {history.map((w) => (
          <div key={w.id}>
            <small>
              {w.prompt.split(" · ")[0]} · {new Date(w.at).toLocaleDateString()}
            </small>
            <p>{w.text}</p>
            {w.feedback ? (
              <>
                <p>{w.feedback.summary}</p>
                {w.feedback.corrections.map((c, i) => (
                  <p key={i}>
                    {c.original} → {c.suggestion} · {c.reason}
                  </p>
                ))}
                <p>{w.feedback.exercise}</p>
              </>
            ) : (
              <button disabled={!!waiting} onClick={() => check(w)}>
                {waiting === w.id ? "Checking…" : "Check with AI"}
              </button>
            )}
          </div>
        ))}
      </div>
    </details>
  );
}
export function Studio() {
  const { items, day, page, d, change, notify, say, go, book } = useApp();
  const spoken = ["speaking", "impromptu", "elocution"].includes(page),
    surprise = page === "impromptu";
  const prompt = items.find((i) => i.day === day && i.kind === page)!.term,
    key = page + "_" + day;
  const [start, begin] = useState(!surprise || !!d.drafts[key]),
    [timer, time] = useState<number | null>(null),
    [paused, pause] = useState(false),
    [busy, setBusy] = useState("");
  const text = d.drafts[key] || "";
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const history = Object.values(d.work)
    .filter((w) => w.day === day && w.kind === page)
    .sort((a, b) => b.at - a.at);
  const targets = items
    .filter(
      (i) =>
        ["vocab", "idiom", "pair", "phrase"].includes(i.kind) && d.memory[i.id],
    )
    .map((i) => {
      const m = d.memory[i.id];
      return {
        term: i.term,
        score:
          m.failures * 5 +
          Number(due(m)) * 3 +
          Number(!!d.flags[i.id]?.hard) * 2 -
          m.uses.length +
          Number(
            i.meaning
              .toLowerCase()
              .split(/\W+/)
              .some((w) => w.length > 5 && prompt.toLowerCase().includes(w)),
          ) *
            2,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.term);
  useEffect(() => {
    if (!timer || paused) return;
    const t = setInterval(() => time((n) => (n ? n - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [timer, paused]);
  const draft = (v: string) =>
    change((o) => ({ ...o, drafts: { ...o.drafts, [key]: v } }));
  function submit() {
    if (!text.trim()) return;
    const id = uid(),
      w = { id, day, kind: page, at: Date.now(), text, prompt, targets };
    change((o) => active({ ...o, work: { ...o.work, [id]: w } }));
    notify("Submission added to history. You can keep revising.");
  }
  async function assess(w: Submission) {
    setBusy(w.id);
    try {
      const feedback = await evaluate(w);
      change((o) => {
        if (!o.work[w.id]) return o;
        const memory = { ...o.memory };
        for (const term of feedback.successfulTargets) {
          const item = items.find((i) => i.term === term && memory[i.id]);
          if (
            !item ||
            !w.targets.includes(term) ||
            !w.text.toLowerCase().includes(term.toLowerCase())
          )
            continue;
          const m = memory[item.id];
          memory[item.id] = { ...m, uses: [...new Set([...m.uses, w.id])] };
        }
        return {
          ...o,
          memory,
          work: { ...o.work, [w.id]: { ...w, feedback } },
        };
      });
    } catch (e) {
      notify(String(e));
    } finally {
      setBusy("");
    }
  }
  if (!start)
    return (
      <section className="panel">
        <h2>A minute without a script</h2>
        <p>
          The topic appears when you begin. You’ll have 15 seconds to prepare
          and 60 seconds to speak.
        </p>
        <button
          className="primary"
          onClick={() => {
            begin(true);
            time(75);
          }}
        >
          Reveal topic & start
        </button>
      </section>
    );
  return (
    <>
      <section className="panel">
        <small>
          {page === "writing"
            ? "250–350 words · Take a position and answer an objection"
            : page === "refine"
              ? "Refine without changing the intended meaning"
              : page === "literary"
                ? "Shape the rhythm and preserve your voice"
                : page === "elocution"
                  ? "Stress starred words · Pause at each bar"
                  : "15 seconds to prepare · 60 seconds to speak"}
        </small>
        <h2>{prompt}</h2>
        {page === "elocution" && (
          <div className="row">
            <button onClick={() => say(prompt)}>▶ Model reading</button>Listen
            for consonants, pauses and emphasis in your playback.
          </div>
        )}
        {!!targets.length && (
          <p>Use only where natural · {targets.join(" · ")}</p>
        )}
        {spoken && (
          <>
            <div className="row">
              <div className="timer" aria-live="off">
                {timer === null
                  ? "01:00"
                  : timer > 60
                    ? "Prepare " + (timer - 60) + "s"
                    : timer === 0
                      ? "Time’s up"
                      : timer + "s"}
              </div>
              <button
                onClick={() => {
                  time(75);
                  pause(false);
                }}
              >
                {timer === null ? "Start timer" : "Restart timer"}
              </button>
              {!!timer && (
                <button onClick={() => pause(!paused)}>
                  {paused ? "Resume timer" : "Pause timer"}
                </button>
              )}
            </div>
            <Recorder
              append={(s) =>
                change((o) => ({
                  ...o,
                  drafts: {
                    ...o.drafts,
                    [key]: ((o.drafts[key] || "") + " " + s).trim(),
                  },
                }))
              }
            />
          </>
        )}
        <label>
          {spoken ? "Editable transcript or practice notes" : "Your draft"}
          <textarea
            className="editor"
            placeholder={
              spoken ? "Type or paste your transcript here…" : "Begin writing…"
            }
            value={text}
            onChange={(e) => draft(e.target.value)}
          />
        </label>
        <div className="spread">
          <small>
            {words} words · {book.status}
          </small>
          <div className="row">
            <button
              disabled={!text.trim()}
              onClick={() =>
                download(key + ".txt", new Blob([text], { type: "text/plain" }))
              }
            >
              Export
            </button>
            <button
              className="primary"
              disabled={!text.trim()}
              onClick={submit}
            >
              {history.length ? "Submit revision" : "Submit"}
            </button>
          </div>
        </div>
        <p>
          AI feedback is optional.{" "}
          {book.email
            ? "Request it from a saved submission."
            : "Sign in and configure AI to evaluate saved work."}{" "}
          {spoken &&
            "Only transcript text is evaluated. No pronunciation or accent score."}
        </p>
      </section>
      <div className="spread section">
        <h2>Submission history · {history.length}</h2>
        <button className="link" onClick={() => go("backup")}>
          Export history
        </button>
      </div>
      {history.map((w, index) => (
        <section className="panel" key={w.id}>
          <small>
            Revision {history.length - index} ·{" "}
            {new Date(w.at).toLocaleString()}
          </small>
          <p className="pre">{w.text}</p>
          <div className="row">
            <button
              onClick={() => {
                if (
                  !text ||
                  text === w.text ||
                  confirm("Replace the current draft with this revision?")
                )
                  draft(w.text);
              }}
            >
              Use as draft
            </button>
            {!w.feedback && (
              <button disabled={!!busy} onClick={() => assess(w)}>
                {busy === w.id ? "Evaluating…" : "Request feedback"}
              </button>
            )}
          </div>
          {history[index + 1] && (
            <details className="section">
              <summary>Compare revisions</summary>
              <div className="two">
                <p className="pre">{history[index + 1].text}</p>
                <p className="pre">{w.text}</p>
              </div>
            </details>
          )}
          {w.feedback && (
            <>
              <small>
                {spoken ? "Transcript · " : ""}
                {w.feedback.model} · {w.feedback.rubric}
              </small>
              <h3>{w.feedback.summary}</h3>
              <p>
                {w.feedback.scores
                  .map((s) => s.criterion + " " + s.score + "/10")
                  .join(" · ")}
              </p>
              <p>{w.feedback.strengths.join(" ")}</p>
              <p>{w.feedback.weaknesses.join(" ")}</p>
              {w.feedback.corrections.map((c, i) => (
                <blockquote key={i}>
                  {c.original} → {c.suggestion}
                  <br />
                  {c.reason}
                </blockquote>
              ))}
              <h3>Next exercise</h3>
              <p>{w.feedback.exercise}</p>
            </>
          )}
        </section>
      ))}
    </>
  );
}
type Recognition = {
  lang: string;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: (e: {
    resultIndex: number;
    results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
  }) => void;
  onerror: () => void;
  onend: () => void;
};
function Recorder({ append }: { append: (text: string) => void }) {
  const { day, page, change, book, notify } = useApp();
  const [mode, setMode] = useState("idle"),
    [dictating, dictate] = useState(false);
  const mr = useRef<MediaRecorder | null>(null),
    sr = useRef<Recognition | null>(null),
    live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      sr.current?.stop();
      if (mr.current && mr.current.state !== "inactive") mr.current.stop();
      mr.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  async function record() {
    let stream: MediaStream | undefined;
    try {
      setMode("request");
      const type = (["audio/webm", "audio/mp4", "audio/ogg"] as const).find(
        (t) => window.MediaRecorder?.isTypeSupported(t),
      );
      if (!type || !navigator.mediaDevices) throw Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!live.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const rec = new MediaRecorder(stream, { mimeType: type }),
        chunks: Blob[] = [];
      mr.current = rec;
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = async () => {
        stream?.getTracks().forEach((t) => t.stop());
        setMode("idle");
        const blob = new Blob(chunks, { type }),
          id = uid();
        if (!blob.size || blob.size > 10485760)
          return notify(
            "Recording is empty or exceeds 10 MB. Try a shorter take.",
          );
        try {
          await set(book.user + id, blob);
          change((o) =>
            active({
              ...o,
              audio: {
                ...o.audio,
                [id]: {
                  at: Date.now(),
                  type,
                  day,
                  kind: page,
                  uploaded: false,
                },
              },
            }),
          );
          notify("Recording saved locally.");
        } catch {
          notify("Recording could not be stored. Check device storage.");
        }
      };
      rec.start();
      setMode("recording");
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      setMode("idle");
      notify(
        "No microphone access or supported recording format. Enter a transcript manually.",
      );
    }
  }
  function recognise() {
    if (dictating) {
      sr.current?.stop();
      return;
    }
    const host = window as unknown as {
      SpeechRecognition?: new () => Recognition;
      webkitSpeechRecognition?: new () => Recognition;
    };
    const Ctor = host.SpeechRecognition || host.webkitSpeechRecognition;
    if (!Ctor)
      return notify("Dictation unavailable. Type or paste a transcript.");
    try {
      const s = new Ctor();
      sr.current = s;
      s.lang = book.data!.prefs.accent;
      s.continuous = true;
      s.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++)
          if (e.results[i].isFinal) append(e.results[i][0].transcript);
      };
      s.onerror = () =>
        notify("Dictation unavailable. You can type a transcript.");
      s.onend = () => dictate(false);
      s.start();
      dictate(true);
    } catch {
      notify("Could not start dictation.");
    }
  }
  return (
    <>
      <div className="row">
        {mode === "idle" || mode === "request" ? (
          <button disabled={mode === "request"} onClick={record}>
            {mode === "request" ? "Waiting for permission…" : "● Record"}
          </button>
        ) : (
          <>
            <button
              onClick={() => {
                if (mode === "recording") {
                  mr.current!.pause();
                  setMode("paused");
                } else {
                  mr.current!.resume();
                  setMode("recording");
                }
              }}
            >
              {mode === "paused" ? "Resume" : "Pause"}
            </button>
            <button onClick={() => mr.current?.stop()}>Stop & save</button>
          </>
        )}
        <button onClick={recognise}>
          {dictating ? "Stop dictation" : "Dictate transcript"}
        </button>
      </div>
      <p>
        Recordings stay on this device until uploaded. Browser dictation may
        send speech to your browser provider.
      </p>
      <Recordings here />
    </>
  );
}
type Recording = Data["audio"][string];
const path = (user: string, id: string, a: Recording) =>
  user + "/" + id + "." + a.type.split("/")[1];
export function Recordings({ here = false }) {
  const { book, d, day, page, notify, change } = useApp();
  const [source, setSource] = useState(""),
    [busy, working] = useState(false);
  useEffect(
    () => () => {
      if (source) URL.revokeObjectURL(source);
    },
    [source],
  );
  const records = Object.entries(d.audio).filter(
    ([, a]) => !here || (a.kind === page && a.day === day),
  );
  async function action(id: string, a: Recording, op: string) {
    const bucket = cloud?.storage.from("recordings"),
      key = book.user + id,
      name = path(book.user, id, a);
    working(true);
    try {
      if (op === "Delete") {
        if (
          !confirm(
            "Delete this recording from this device and any uploaded copy?",
          )
        )
          return;
        if (a.uploaded && bucket) {
          const { error } = await bucket.remove([name]);
          if (error) throw error;
        }
        await del(key);
        setSource("");
        change((o) => {
          const audio = { ...o.audio };
          delete audio[id];
          return { ...o, audio };
        });
        return;
      }
      let blob = await get<Blob>(key);
      if (!blob && bucket && a.uploaded) {
        const result = await bucket.download(name);
        if (result.error) throw result.error;
        blob = result.data;
        await set(key, blob);
      }
      if (!blob) throw Error("Audio is on the original recording device.");
      if (op === "Upload" && bucket) {
        const { error } = await bucket.upload(name, blob, {
          contentType: a.type,
        });
        if (error) throw error;
        change((o) => ({
          ...o,
          audio: { ...o.audio, [id]: { ...a, uploaded: true } },
        }));
      }
      if (op === "Play") setSource(URL.createObjectURL(blob));
      if (op === "Download") download(name.split("/")[1], blob);
    } catch (e) {
      notify(String(e));
    } finally {
      working(false);
    }
  }
  if (!records.length) return here ? null : <p>No recordings yet.</p>;
  return (
    <div className="stack">
      {records.map(([id, a]) => (
        <div className="row" key={id}>
          <small>
            {a.kind} · Day {a.day} · {new Date(a.at).toLocaleString()} ·{" "}
            {a.uploaded ? "Uploaded" : "Local"}
          </small>
          {[
            "Play",
            "Download",
            ...(!a.uploaded && book.user !== local ? ["Upload"] : []),
            "Delete",
          ].map((op) => (
            <button key={op} disabled={busy} onClick={() => action(id, a, op)}>
              {op}
            </button>
          ))}
        </div>
      ))}
      {source && <audio src={source} controls autoPlay />}
    </div>
  );
}
export function Debate() {
  const { d, change, items, day, notify } = useApp();
  const prompt = items.find((i) => i.kind === "writing" && i.day === day)!.term;
  const key = "debate_" + day,
    [busy, setBusy] = useState(false);
  const text = d.drafts[key] || "",
    history = Object.values(d.work)
      .filter((w) => w.kind === "debate" && w.day === day)
      .sort((a, b) => a.at - b.at);
  async function send(end: boolean, previous?: Submission) {
    const id = previous?.id || uid(),
      w: Submission = previous || {
        id,
        at: Date.now(),
        text,
        day,
        prompt: (end ? "Closing · " : "Round · ") + prompt,
        targets: [],
        kind: "debate",
      };
    if (!previous)
      change((o) =>
        active({
          ...o,
          work: { ...o.work, [id]: w },
          drafts: { ...o.drafts, [key]: "" },
        }),
      );
    setBusy(true);
    try {
      const feedback = await evaluate({
        ...w,
        prompt:
          (end
            ? "Evaluate the complete debate. "
            : "Argue the opposing position and pose a probing question in the summary. ") +
          prompt,
        text:
          history
            .filter((h) => h.at < w.at)
            .map(
              (h) =>
                "Learner: " +
                h.text +
                "\nOpponent: " +
                (h.feedback?.summary || ""),
            )
            .join("\n")
            .slice(-Math.max(1, 13950 - w.text.length)) +
          "\nLearner: " +
          w.text,
      });
      change((o) =>
        o.work[id]
          ? { ...o, work: { ...o.work, [id]: { ...w, feedback } } }
          : o,
      );
    } catch (e) {
      notify(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <small>AI debate · Select a day to change the motion</small>
      <h2>{prompt}</h2>
      {history.map((w) => (
        <div key={w.id}>
          <p>{w.text}</p>
          <blockquote>
            {w.feedback?.summary || (
              <button
                disabled={busy}
                onClick={() => send(w.prompt.startsWith("Closing"), w)}
              >
                Retry evaluation
              </button>
            )}
          </blockquote>
          {w.feedback && (
            <p>
              {w.feedback.scores
                .map((x) => x.criterion + " " + x.score + "/10")
                .join(" · ")}{" "}
              {w.feedback.weaknesses.join(" ")} {w.feedback.exercise}
            </p>
          )}
        </div>
      ))}
      <Recorder
        append={(s) =>
          change((o) => ({
            ...o,
            drafts: {
              ...o.drafts,
              [key]: ((o.drafts[key] || "") + " " + s).trim(),
            },
          }))
        }
      />
      <label>
        Your argument
        <textarea
          value={text}
          onChange={(e) => {
            const v = e.target.value;
            change((o) => ({ ...o, drafts: { ...o.drafts, [key]: v } }));
          }}
        />
      </label>
      <div className="row">
        <button disabled={busy || !text.trim()} onClick={() => send(false)}>
          Send argument
        </button>
        <button disabled={busy || !text.trim()} onClick={() => send(true)}>
          Submit closing argument
        </button>
      </div>
      <p>
        {busy
          ? "Waiting for feedback…"
          : "Requires a connected account and configured AI. Your argument is saved before evaluation."}
      </p>
    </section>
  );
}
