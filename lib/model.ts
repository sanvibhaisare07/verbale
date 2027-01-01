import { quoteSchema, emptyQuotes } from "./quotes";
import { z } from "zod";
import { fsrs, createEmptyCard, Rating } from "ts-fsrs";
export const labels = {
  overview: "Overview",
  vocab: "Vocabulary",
  writing: "Writing",
  speaking: "Speaking",
  pron: "Pronunciation",
  quiz: "Today’s Quiz",
  idiom: "Idioms",
  pair: "Collocations",
  precision: "Lexical precision",
  phrase: "Articulate expressions",
  literary: "Literary expression",
  refine: "Sentence refinement",
  impromptu: "Impromptu",
  elocution: "Elocution",
  review: "Daily review",
  weak: "Weakness bank",
  personal: "Personal lexicon",
  debate: "Debate",
  assessment: "Assessments",
  analytics: "Progress & report",
  settings: "Settings",
  backup: "Backup / restore",
  quotebook:"The Quotebook",
};
export type Page = keyof typeof labels;
export const study = [
  "vocab",
  "idiom",
  "pron",
  "pair",
  "precision",
  "phrase",
] as const;
export const core: Page[] = [
  "vocab",
  "writing",
  "speaking",
  "pron",
  "idiom",
  "quiz",
];
export const optional: Page[] = [
  "pair",
  "precision",
  "phrase",
  "literary",
  "refine",
  "impromptu",
  "elocution",
];
export const days = Array.from({ length: 60 }, (_, i) => i + 1);
export const benchmarks = [1, 7, 14, 21, 28, 30, 35, 42, 49, 56, 60];
export const pad = (n: number) => String(n).padStart(2, "0");
export type Item = {
  previousId?: string;
  id: string;
  day: number;
  kind: Page;
  term: string;
  meaning: string;
  examples?: string[];
  ipa?: string;
  uk?: string;
  us?: string;
  level?: string;
  register?: string;
  pos?: string;
  forms?: string[];
  syn?: string[];
  ant?: string[];
  syllables?: string;
  stress?: number;
  source?: string;
  collocations?: string[];
  misuse?: string;
  guide?: string;
  detail?: string;
  options?: string[];
  target?: string;
};
export const uid = () => crypto.randomUUID();
export const dayKey = (zone: string, t = Date.now()) =>
  new Date(t).toLocaleDateString("sv-SE", { timeZone: zone });
const time = z.number().int().nonnegative();
const day = z.number().int().min(1).max(60);
const str = z.string();
const id = str
  .min(1)
  .max(220)
  .regex(/^[a-zA-Z0-9_-]+$/)
  .refine((s) => !(s in Object.prototype));
const card = z.object({
  due: str.datetime(),
  stability: z.number(),
  difficulty: z.number(),
  scheduled_days: z.number(),
  learning_steps: z.number(),
  reps: z.number(),
  lapses: z.number(),
  state: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  last_review: str.datetime().optional(),
});
const memory = z.object({
  first: time,
  studied: z.boolean().default(true),
  card,
  recognition: z.number(),
  recall: z.number(),
  delayed: z.array(str),
  uses: z.array(str),
  miss: z.number(),
  failures: z.number(),
  last: time.optional(),
});
export type Memory = z.infer<typeof memory>;
export const feedbackSchema = z.object({
  summary: str,
  scores: z.array(
    z.object({ criterion: str, score: z.number().min(0).max(10) }),
  ),
  strengths: z.array(str),
  weaknesses: z.array(str),
  corrections: z.array(
    z.object({ original: str, suggestion: str, reason: str }),
  ),
  exercise: str,
  successfulTargets: z.array(str),
});
const submission = z.object({
  id,
  day,
  kind: z.enum(Object.keys(labels) as [Page, ...Page[]]),
  item: id.optional(),
  text: str.min(1),
  at: time,
  prompt: str,
  targets: z.array(str),
  feedback: feedbackSchema
    .extend({ at: time, model: str, rubric: str })
    .optional(),
});
export type Submission = z.infer<typeof submission>;
const personal = z.object({
  id,
  term: str.trim().min(1),
  meaning: str.trim().min(1),
  category: str,
  context: str,
  example: str,
  source: str,
  tags: str,
  pronunciation: str,
  notes: str,
  at: time,
});
export type Personal = z.infer<typeof personal>;
const question = z.object({
  item: id,
  ask: str,
  answer: str.min(1),
  options: z.array(str),
  mode: z.enum(["choice", "type", "audio", "gap"]),
  hint: str,
});
export type Question = z.infer<typeof question>;
const attempt = z.object({
  id,
  item: id,
  at: time,
  input: str,
  ok: z.boolean(),
  retry: z.boolean(),
  mode: question.shape.mode,
});
const modeSchema = z.enum(["quiz", "extended", "weak", "review", "assessment"]);
const session = z
  .object({
    id,
    key: modeSchema,
    day,
    at: time,
    questions: z.array(question).min(1),
    pending: z.array(id),
    attempts: z.array(attempt),
    ended: time.optional(),
  })
  .superRefine((s, ctx) => {
    const queue = s.questions.map((q) => q.item),
      seen = new Set<string>(),
      attempted = new Set<string>(),
      questions = new Map(s.questions.map((q) => [q.item, q]));
    if (new Set(queue).size !== queue.length)
      ctx.addIssue({ code: "custom", message: "Duplicate questions" });
    for (const a of s.attempts) {
      const q = questions.get(a.item);
      if (
        !q ||
        a.retry !== attempted.has(a.item) ||
        a.mode !== q.mode ||
        a.ok !== (norm(a.input) === norm(q.answer)) ||
        queue.shift() !== a.item ||
        seen.has(a.id)
      ) {
        ctx.addIssue({ code: "custom", message: "Invalid answer history" });
        return;
      }
      seen.add(a.id);
      attempted.add(a.item);
      if (!a.ok) queue.push(a.item);
    }
    if (queue.join() !== s.pending.join() || !!queue.length === !!s.ended)
      ctx.addIssue({ code: "custom", message: "Invalid pending queue" });
  });
export type Session = z.infer<typeof session>;
const dict = <T extends z.ZodType>(v: T) => z.record(id, v);
export const schema = z.object({
  version: z.literal(2),
  started: time,
  prefs: z.object({
    zone: str.refine((v) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: v });
        return true;
      } catch {
        return false;
      }
    }),
    accent: z.enum(["en-GB", "en-US"]),
    rate: z.number().min(0.5).max(1.5),
    size: z.number().int().min(1).max(100),
    extras: z
      .array(z.enum(optional as [Page, ...Page[]]))
      .refine(
        (a) =>
          a.every((k) => optional.includes(k)) && new Set(a).size === a.length,
      ),
  }),
  memory: dict(memory),
  flags: dict(z.object({ saved: z.boolean(), hard: z.boolean(), note: str })),
  sessions: dict(session),
  drafts: dict(str),
  work: dict(submission),
  entries: dict(personal),
  activity: dict(time),
  audio: dict(
    z.object({
      kind: str,
      day,
      at: time,
      type: z.enum(["audio/webm", "audio/mp4", "audio/ogg"]),
      uploaded: z.boolean(),
    }),
  ),
  exports: z.array(time),
  quotes:quoteSchema.default(emptyQuotes),
});
export type Data = z.infer<typeof schema>;
export function fresh(): Data {
  return {
    version: 2,
    started: Date.now(),
    prefs: {
      zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      accent: "en-GB",
      size: 15,
      rate: 1,
      extras: [],
    },
    memory: {},
    flags: {},
    sessions: {},
    drafts: {},
    work: {},
    entries: {},
    activity: {},
    audio: {},
    exports: [],
    quotes:emptyQuotes(),
  };
}
export const toItem = (e: Personal): Item => ({
  id: e.id,
  kind: "personal",
  day: 0,
  term: e.term,
  meaning: e.meaning,
  examples: [e.example, e.context].filter(Boolean),
  detail: e.notes,
  ipa: e.pronunciation,
  register: e.category,
  source: e.source,
});
export function validate(raw: unknown, items: Item[]) {
  const d = schema.parse(raw),
    ids = new Set([
      ...items.filter((i) => i.kind !== "personal").map((i) => i.id),
      ...Object.keys(d.entries),
      ...items.flatMap((i) => (i.previousId ? [i.previousId] : [])),
    ]);
  if (Object.keys(d.entries).some((k) => !z.uuid().safeParse(k).success))
    throw Error("Invalid personal identifier");
  for (const group of [d.entries, d.sessions, d.work])
    for (const [k, v] of Object.entries(group))
      if (k !== v.id) throw Error("Record identifier mismatch");
  for (const key of Object.keys(d.memory))
    if (!ids.has(key)) throw Error("Unknown learning record");
  for (const s of Object.values(d.sessions)) {
    if (s.pending.some((k) => !ids.has(k))) throw Error("Unknown quiz item");
    if (["quiz", "extended"].includes(s.key)) {
      const archived = new Map(
        items.filter((i) => i.previousId).map((i) => [i.previousId, i.id]),
      );
      const expected = pool(items, s.day, s.key)
        .map((i) => i.id)
        .sort();
      if (
        expected.join() !==
        s.questions
          .map((q) => archived.get(q.item) || q.item)
          .sort()
          .join()
      )
        throw Error("Incomplete daily quiz");
    }
  }
  return d;
}
const scheduler = fsrs({ enable_fuzz: false, enable_short_term: false });
export function learn(t = Date.now()): Memory {
  const c = createEmptyCard(new Date(t));
  return {
    first: t,
    studied: true,
    card: {
      ...c,
      last_review: undefined,
      due: new Date(t + 86400000).toISOString(),
    },
    recognition: 0,
    recall: 0,
    delayed: [],
    uses: [],
    miss: 0,
    failures: 0,
  };
}
export function grade(
  m: Memory,
  a: z.infer<typeof attempt>,
  zone: string,
): Memory {
  const { ok, at } = a,
    today = dayKey(zone, at);
  if (a.retry) return { ...m, miss: m.miss + Number(!ok) };
  const typed = a.mode === "type";
  const separated =
    at - (m.last || m.first) >= 20 * 3600000 &&
    dayKey(zone, m.last || m.first) !== today;
  const independent = separated || !m.last;
  const c =
    !ok || separated
      ? scheduler.next(m.card, new Date(at), ok ? Rating.Good : Rating.Again)
          .card
      : null;
  const card = c
    ? {
        ...c,
        due: c.due.toISOString(),
        last_review: c.last_review?.toISOString(),
      }
    : m.card;
  if (!ok) {
    const next = Date.parse(m.card.due);
    card.due = new Date(
      next > at ? Math.min(next, at + 86400000) : at + 86400000,
    ).toISOString();
  }
  return {
    ...m,
    card,
    last: independent || !ok ? at : m.last,
    recognition: m.recognition + Number(ok && !typed && independent),
    recall: m.recall + Number(ok && typed && independent),
    delayed: ok
      ? typed && separated && !m.delayed.includes(today)
        ? [...m.delayed, today]
        : m.delayed
      : m.delayed.slice(1),
    miss: m.miss + Number(!ok),
    failures: ok && independent ? 0 : m.failures + Number(!ok),
  };
}
export const stage = (m?: Memory) =>
  !m
    ? "Unlearned"
    : m.failures >= 2
      ? "Familiar"
      : m.delayed.length >= 3 && m.uses.length && !m.failures
        ? "Mastered"
        : m.delayed.length >= 2 && !m.failures
          ? "Retained"
          : m.recognition + m.recall
            ? "Recognised"
            : "Familiar";
export const due = (m: Memory, t = Date.now()) => Date.parse(m.card.due) <= t;
export function pool(items: Item[], day: number, key: string) {
  const set = key === "extended" ? study : study.slice(0, 3);
  return items.filter((i) => i.day === day && set.some((k) => k === i.kind));
}
export function shuffle<T>(arr: T[]) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export function makeSession(
  key: string,
  day: number,
  selected: Item[],
  items: Item[],
  d: Data,
): Session {
  if (!selected.length) throw Error("Nothing to review");
  const questions = shuffle(selected).map((i, n): Question => {
    const peers = shuffle(
      items.filter(
        (j) =>
          j.kind === i.kind && j.id !== i.id && (!i.pos || i.pos === j.pos),
      ),
    );
    const typed = ["review", "weak", "assessment"].includes(key) || n % 6 === 2;
    const hint =
      i.kind === "precision"
        ? i.target + " · " + i.detail
        : [i.term, i.meaning, i.examples?.[0]].filter(Boolean).join(" · ");
    const q = (
      ask: string,
      answer: string,
      choices: string[] = [],
      mode: Question["mode"] = "choice",
    ): Question => ({
      ask,
      answer,
      mode,
      options: shuffle(
        [...new Set(choices.filter((x) => x && x !== answer))]
          .slice(0, 3)
          .concat(answer),
      ),
      hint,
      item: i.id,
    });
    if (i.kind === "precision")
      return q(
        "Choose the most precise word. " + i.meaning,
        i.target!,
        i.options,
      );
    if (i.kind === "pron") {
      const ipa = (v: Item) =>
        (d.prefs.accent === "en-GB" ? v.uk : v.us) || v.ipa || "";
      if (typed) return q("Spell the word · " + ipa(i), i.term, [], "type");
      if (n % 5 === 0 && i.stress && i.syllables) {
        const options = i.syllables.split(" · ").map((_, j) => String(j + 1));
        return q(
          "Which syllable carries the main stress in our reading of “" +
            i.term +
            "”?",
          String(i.stress),
          options,
        );
      }
      if (n % 3 === 0)
        return q(
          "Choose the transcription for “" + i.term + "”",
          ipa(i),
          peers.map(ipa),
        );
      if (
        n % 3 === 1 &&
        typeof window !== "undefined" &&
        window.speechSynthesis
      )
        return q(
          "Listen and identify the word",
          i.term,
          peers.map((v) => v.term),
          "audio",
        );
      return q(
        "Which word is pronounced " + ipa(i) + "?",
        i.term,
        peers.map((v) => v.term),
      );
    }
    if (i.kind === "phrase" && typed)
      return q(
        "Recall the full expression. " +
          i.meaning +
          " · " +
          i.term.split(" ").slice(0, 2).join(" ") +
          "…",
        i.term,
        [],
        "type",
      );
    if (typed || peers.length < 3)
      return q(
        "Recall the exact entry · " +
          i.meaning +
          " (" +
          i.term
            .split(/\s+/)
            .map((w) => w.length)
            .join(", ") +
          ")",
        i.term,
        [],
        "type",
      );
    if (i.kind === "pair" || (i.kind === "idiom" && n % 2 === 1)) {
      const parts = i.term.split(" "),
        x =
          i.kind === "pair"
            ? 0
            : parts.reduce(
                (k, w, j) => (w.length > parts[k].length ? j : k),
                0,
              ),
        word = parts[x];
      parts[x] = "_____";
      const context =
        i.kind === "pair" && i.examples?.[0]
          ? i.examples[0].replace(i.term, parts.join(" "))
          : parts.join(" ");
      return q(context + " · " + i.meaning, word, [], "gap");
    }
    if (
      n % 7 === 0 &&
      i.kind === "vocab" &&
      i.ant?.length &&
      i.ant[0] !== i.term
    ) {
      const ant = i.ant[0];
      return q(
        "Which term contrasts with “" +
          i.term +
          "” in the sense of " +
          i.meaning,
        ant,
        peers.filter((p) => !i.ant?.includes(p.term)).map((p) => p.term),
      );
    }
    if (n % 5 === 0 && i.kind === "vocab" && i.syn?.length) {
      return q(
        "Which word is related in sense to “" + i.syn[0] + "”? " + i.meaning,
        i.term,
        peers.filter((p) => !i.syn?.includes(p.term)).map((p) => p.term),
      );
    }
    const example = i.examples?.find((e) =>
      e.toLowerCase().includes(i.term.toLowerCase()),
    );
    if (n % 4 === 0 && example)
      return q(
        example.replaceAll(
          new RegExp(i.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"),
          "_____",
        ) +
          " · " +
          i.meaning,
        i.term,
        peers.map((j) => j.term),
      );
    if (i.kind === "phrase")
      return q(
        i.meaning,
        i.term,
        peers.filter((j) => j.register !== i.register).map((j) => j.term),
      );
    if (n % 2 === 0)
      return q(
        i.meaning,
        i.term,
        peers.filter((j) => j.meaning !== i.meaning).map((j) => j.term),
      );
    return q(
      "Which meaning fits “" + i.term + "”?",
      i.meaning,
      peers.map((j) => j.meaning),
    );
  });
  return {
    id: uid(),
    at: Date.now(),
    day,
    key: modeSchema.parse(key),
    questions,
    pending: questions.map((q) => q.item),
    attempts: [],
  };
}
export const norm = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[.,?!;:]+$/, "")
    .replace(/\s+/g, " ")
    .replace(
      /\b(organ|critic|rational|minim|scrutin|hypothes|apolog|patron|author|emphas|recogn|real|priorit|character)iz(e|ed|ing|ation)\b/g,
      "$1is$2",
    )
    .replace(/\b(color|honor|favor|behavior|fervor|ardor)\b/g, "$1")
    .replace(/\b(col|hon|fav|behavi|ferv|ard)our\b/g, "$1or");
export function answer(
  d: Data,
  sid: string,
  index: number,
  input: string,
  at = Date.now(),
) {
  const s = d.sessions[sid];
  if (!s || s.ended || s.attempts.length !== index || !input.trim()) return d;
  const [item, ...pending] = s.pending,
    q = s.questions.find((q) => q.item === item)!;
  const a = {
    id: s.id + "_" + index,
    item,
    at,
    input,
    mode: q.mode,
    ok: norm(q.answer) === norm(input),
    retry: s.attempts.some((a) => a.item === item),
  };
  if (!a.ok) pending.push(item);
  const next = {
    ...s,
    pending,
    attempts: [...s.attempts, a],
    ended: pending.length ? undefined : at,
  };
  return active(
    {
      ...d,
      sessions: { ...d.sessions, [sid]: next },
      memory: {
        ...d.memory,
        [item]: grade(
          d.memory[item] || { ...learn(at), studied: false },
          a,
          d.prefs.zone,
        ),
      },
    },
    at,
  );
}
export function active(d: Data, t = Date.now()) {
  return { ...d, activity: { ...d.activity, [dayKey(d.prefs.zone, t)]: t } };
}
export function progress(d: Data, items: Item[]) {
  const done = new Set<string>(),
    partial = new Set<number>();
  const sessions = Object.values(d.sessions);
  for (const s of sessions) {
    if (s.attempts.length) partial.add(s.day);
    if (s.ended) {
      done.add(s.key + s.day);
      if (s.key === "extended") done.add("quiz" + s.day);
    }
  }
  for (const w of Object.values(d.work)) {
    if (
      !w.item &&
      [
        "writing",
        "literary",
        "refine",
        "speaking",
        "impromptu",
        "elocution",
      ].includes(w.kind)
    )
      done.add(w.kind + w.day);
    partial.add(w.day);
  }
  const routine = [...core, ...d.prefs.extras];
  const totals = days.map((day) => {
    const list = items.filter((i) => i.day === day);
    for (const k of study) {
      const set = list.filter((i) => i.kind === k);
      if (
        set.length &&
        set.every(
          (i) =>
            d.memory[i.id]?.studied ||
            (i.previousId && d.memory[i.previousId]?.studied),
        )
      )
        done.add(k + day);
      if (set.some((i) => d.memory[i.id])) partial.add(day);
    }
    return routine.filter((k) => done.has(k + day)).length;
  });
  const complete = days.filter((day) => totals[day - 1] === routine.length);
  const current = days.find((day) => !complete.includes(day)) || 60;
  return {
    complete,
    current,
    done,
    partial,
    routine,
    percent: Math.round(
      (100 * totals.reduce((a, b) => a + b, 0)) / (routine.length * 60),
    ),
  };
}
export function stats(s: Session) {
  const first = s.attempts.filter((a) => !a.retry),
    wrong = s.attempts.filter((a) => !a.ok);
  return {
    accuracy: first.length
      ? Math.round((100 * first.filter((a) => a.ok).length) / first.length) +
        "%"
      : "—",
    wrong,
    mastered: s.questions.length - s.pending.length,
  };
}
