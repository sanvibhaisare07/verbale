import { z } from "zod";

export const genres = [
  "Love & Romance",
  "Life & Living",
  "Philosophy",
  "Academia & Knowledge",
  "Literature & Poetry",
  "Ambition & Success",
  "Time & Mortality",
  "Solitude & Loneliness",
  "Friendship",
  "Heartbreak & Loss",
  "Courage & Resilience",
  "Growth & Change",
  "Power & Politics",
  "Morality & Ethics",
  "Human Nature",
  "Art & Creativity",
  "Dreams & Hope",
  "Identity & Self-discovery",
  "Wit & Satire",
  "Wisdom & Reflection",
] as const;
export type Genre = (typeof genres)[number];
export type Quote = {
  id: string;
  text: string;
  author: string;
  source: string;
  genre: Genre;
  tags?: string[];
  year?: number | null;
  reference?: string;
  rights?: string;
  edition?: string;
  note?: string;
};
const id = z.string().regex(/^q_[a-f0-9]{16}$/);
const quoteKey = z.union([id, z.uuid()]);
const stamp = z.number().int().nonnegative();
const mark = z.object({ at: stamp, on: z.boolean() });
const membership = z.record(quoteKey, mark);
const entry = z.object({
  text: z.string().trim().min(1).max(6000),
  author: z.string().trim().min(1).max(150),
  source: z.string().max(300),
  genre: z.enum(genres),
  at: stamp,
});
const fields = z.object({
  version: z.literal(1),
  saved: membership,
  notes: z.record(
    quoteKey,
    z.object({ at: stamp, text: z.string().max(30000) }),
  ),
  personal: z.record(z.uuid(), entry),
  collections: z.record(
    z.uuid(),
    z.object({
      name: z.string().trim().min(1).max(80),
      at: stamp,
      deleted: z.boolean(),
      members: membership,
    }),
  ),
  preferences: z.object({ at: stamp, genres: z.array(z.enum(genres)).max(20) }),
  history: z.record(z.iso.date(), id),
});
export type Quotebook = z.infer<typeof fields>;
export function emptyQuotes(): Quotebook {
  return {
    version: 1,
    saved: {},
    notes: {},
    personal: {},
    collections: {},
    preferences: { at: 0, genres: [] },
    history: {},
  };
}
export const quoteSchema = fields.superRefine((q, ctx) => {
  for (const map of [
    q.saved,
    q.notes,
    ...Object.values(q.collections).map((c) => c.members),
  ])
    for (const key of Object.keys(map))
      if (!key.startsWith("q_") && !q.personal[key])
        ctx.addIssue({ code: "custom", message: "Missing personal quote" });
});
const newest = <T extends { at: number }>(first: T, second: T) =>
  first.at >= second.at ? first : second;
function combine<T extends { at: number }>(
  left: Record<string, T>,
  right: Record<string, T>,
) {
  const result = { ...left };
  for (const [id, value] of Object.entries(right))
    result[id] = result[id] ? newest(result[id], value) : value;
  return result;
}
export function mergeQuotes(a: Quotebook, b: Quotebook): Quotebook {
  const collections = combine(a.collections, b.collections);
  for (const [id, c] of Object.entries(collections)) {
    collections[id] = {
      ...c,
      members: combine(
        a.collections[id]?.members || {},
        b.collections[id]?.members || {},
      ),
    };
  }
  return {
    version: 1,
    collections,
    preferences: newest(a.preferences, b.preferences),
    personal: combine(a.personal, b.personal),
    notes: combine(a.notes, b.notes),
    saved: combine(a.saved, b.saved),
    history: { ...b.history, ...a.history },
  };
}
export function dailyQuote(pool: Quote[], q: Quotebook, date: string) {
  const recorded = pool.find((x) => x.id === q.history[date]);
  if (recorded) return recorded;
  const allowed = q.preferences.genres;
  const eligible = pool.filter(
    (x) => !allowed.length || allowed.includes(x.genre),
  );
  // Select among the least recently shown. A genre change never resets the history.
  const last = new Map<string, string>();
  for (const [when, id] of Object.entries(q.history))
    if (when < date && when > (last.get(id) || "")) last.set(id, when);
  let oldest = date;
  const choices: Quote[] = [];
  for (const item of eligible) {
    const used = last.get(item.id) || "";
    if (used < oldest) {
      oldest = used;
      choices.length = 0;
    }
    if (used === oldest) choices.push(item);
  }
  const ordinal = Math.floor(Date.parse(date) / 86400000);
  return choices[Math.abs(Math.imul(ordinal, 2654435761)) % choices.length];
}
export const formatQuote = (v: Quote) =>
  v.text + "\n— " + v.author + (v.source ? ", " + v.source : "");
export function bookmark(
  q: Quotebook,
  id: string,
  on: boolean,
  at = Date.now(),
): Quotebook {
  return { ...q, saved: { ...q.saved, [id]: { on, at } } };
}
export function toggleMember(
  q: Quotebook,
  collection: string,
  id: string,
  on: boolean,
): Quotebook {
  const c = q.collections[collection],
    at = Date.now();
  if (!c || c.deleted) return q;
  return {
    ...(on ? bookmark(q, id, true, at) : q),
    collections: {
      ...q.collections,
      [collection]: { ...c, members: { ...c.members, [id]: { at, on } } },
    },
  };
}
export function editCollection(
  q: Quotebook,
  id: string,
  name: string,
  deleted = false,
): Quotebook {
  const title = name.trim();
  if (!title || title.length > 80) return q;
  return {
    ...q,
    collections: {
      ...q.collections,
      [id]: {
        name: title,
        at: Date.now(),
        deleted,
        members: q.collections[id]?.members || {},
      },
    },
  };
}
export function personalList(q: Quotebook): Quote[] {
  return Object.entries(q.personal)
    .map(([id, v]) => ({ ...v, id }))
    .sort((a, b) => b.at - a.at);
}
export function filterQuotes(
  list: Quote[],
  q: Quotebook,
  query: string,
  genre: string,
  author: string,
  source: string,
  saved: string,
) {
  const words = query.toLocaleLowerCase().trim().split(/\s+/);
  return list.filter(
    (x) =>
      (!genre || x.genre === genre || x.tags?.includes(genre)) &&
      (!author || x.author === author) &&
      (!source || x.source === source) &&
      (!saved || !!q.saved[x.id]?.on === (saved === "saved")) &&
      words.every((word) =>
        [
          x.text,
          x.author,
          x.source,
          x.genre,
          ...(x.tags || []),
          q.notes[x.id]?.text || "",
        ]
          .join(" ")
          .toLocaleLowerCase()
          .includes(word),
      ),
  );
}
