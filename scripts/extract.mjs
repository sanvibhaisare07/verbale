import { createReadStream, createWriteStream } from "node:fs";
import { createGunzip } from "node:zlib";
import { createInterface } from "node:readline";
const out = createWriteStream(".cache/lex.jsonl");
for await (const line of createInterface({
  input: createReadStream(".cache/english.gz").pipe(createGunzip()),
})) {
  const {
    word: w,
    pos: p,
    senses,
    sounds,
    hyphenation,
    hyphenations,
    forms,
    synonyms,
  } = JSON.parse(line);
  if (
    !/^[a-zA-Z' -]+$/.test(w) ||
    !["adj", "verb", "noun", "adv", "phrase", "prep", "proverb"].includes(p)
  )
    continue;
  const idiom = w.includes(" ");
  if (!idiom && (w.length < 3 || w.toLowerCase() !== w)) continue;
  const ss = senses.filter(
    (s) =>
      s.glosses &&
      !s.form_of &&
      !s.alt_of &&
      !s.tags?.some((t) =>
        /obsolete|archaic|vulgar|offensive|derogatory|slur|rare|dated|nonstandard|historical/.test(
          t,
        ),
      ) &&
      (!idiom || s.tags?.includes("idiomatic")),
  );
  if (!ss.length) continue;
  let ex = (s) =>
    s.examples
      ?.filter((e) => !e.ref && !e.english && !e.roman && e.text?.length < 200)
      .map((e) => e.text)
      .slice(0, 4);
  const row = {
    w,
    p,
    h: hyphenations?.[0]?.parts?.join("·") || hyphenation,
    i: sounds
      ?.filter((s) => s.ipa?.startsWith("/") && !s.ipa.includes("("))
      .map((s) => [s.ipa, s.tags?.join(" ") || ""])
      .slice(0, 8),
    f: forms
      ?.filter(
        (f) =>
          !f.tags?.includes("canonical") &&
          f.form.length < 35 &&
          !f.form.includes(" or "),
      )
      .map((f) => f.form)
      .slice(0, 5),
    s: ss
      .slice(0, 7)
      .map((s) => ({
        d: s.glosses.at(-1),
        e: ex(s),
        t: s.tags,
        y: (s.synonyms || synonyms)?.map((x) => x.word).slice(0, 5),
        a: s.antonyms?.map((x) => x.word).slice(0, 4),
      })),
  };
  out.write(JSON.stringify(row) + "\n");
}
out.end();
