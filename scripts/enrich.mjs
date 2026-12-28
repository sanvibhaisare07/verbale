import { readFileSync } from "node:fs";
const read = (name) => readFileSync(name, "utf8").trim();
const authored = new Map(
  read("content/first-day.txt")
    .split(/\r?\n/)
    .map((line) => {
      const [word, ...fields] = line.split("|");
      return [word, fields];
    }),
);
const samples = JSON.parse(read(".cache/examples.json"));
const near = (a, b) => {
  const x = new Set(a.toLowerCase().split(/\W+/)),
    y = new Set(b.toLowerCase().split(/\W+/));
  return (
    [...x].filter((w) => y.has(w)).length / Math.min(x.size, y.size) > 0.72
  );
};
const excluded =
  /^(?:synonym|alternative|see |antonym|hypernym|near-synonym|related term|compare|coordinate term|hyponym|collocation)|thesaurus:|\b(?:fuck|shit|sex|sexy|bitch|cock|nigger|penis|vagina|asshole|porn|pornography|sexually|slut|piss)\b/i;
export function enrich(rows) {
  const additional = new Map(
    read("content/extra-usage.txt")
      .split(/\r?\n/)
      .map((line) => {
        const [term, ...examples] = line.split("|");
        return [term, examples];
      }),
  );
  const other = new Map(
    ["second-vocab", "idiom-lines"].flatMap((name) =>
      read("content/" + name + ".txt")
        .split(/\r?\n/)
        .map((line) => {
          const [key, ...fields] = line.split("|");
          return [key, fields];
        }),
    ),
  );
  const pairs = rows.filter((v) => v.kind === "pair");
  const oral = Object.fromEntries(
    read("content/sound-guide.txt")
      .split(/\r?\n/)
      .map((row) => row.split("|")),
  );
  const spoken = Object.fromEntries(
    read("content/reading-lines.txt")
      .split(/\r?\n/)
      .map((row) => row.split("|")),
  );
  for (const v of rows) {
    if (!["vocab", "pron", "idiom", "pair"].includes(v.kind)) continue;
    if (v.kind === "pair") continue;
    const x = authored.get(v.term);
    if (x) {
      v.examples = x.slice(0, 2);
      v.collocations = [x[2]];
      v.misuse = x[3];
      v.source += " · Verbalé usage notes";
    } else {
      const examples = [],
        credits = [];
      const add = (e) => {
        if (!e || excluded.test(e) || examples.some((a) => near(e, a)))
          return false;
        examples.push(e);
        return true;
      };
      for (const e of v.examples || [])
        if (/[.!?]$/.test(e) && e.split(" ").length > 3) add(e);
      for (const e of samples[v.term] || []) {
        if (examples.length >= 2) break;
        if (add(e.sentence)) credits.push(e.user + " #" + e.id);
      }
      if (credits.length) v.source += " · Tatoeba " + credits.join(", ");
      const fragments = (v.examples || []).filter(
        (e) =>
          !excluded.test(e) &&
          !/[.?!]$/.test(e) &&
          e.split(" ").length <= 5 &&
          e.toLowerCase().split(" ").includes(v.term),
      );
      v.examples = examples.slice(0, 3);
      if (v.kind === "vocab") {
        const partners = [
          ...new Set([
            ...pairs
              .filter((p) => p.term.split(" ").includes(v.term))
              .map((p) => p.term),
            ...fragments,
          ]),
        ];
        if (partners.length) v.collocations = partners.slice(0, 4);
      }
    }
    if (additional.has(v.term) && ["vocab", "idiom"].includes(v.kind)) {
      v.examples.push(...additional.get(v.term));
      v.source += " · Verbalé examples";
    }
    if (other.has(v.term) && ["vocab", "idiom"].includes(v.kind)) {
      const [value, meaning, ...examples] = other.get(v.term);
      if (value.startsWith("!")) {
        const term = value.slice(1),
          previousId = v.id;
        const id =
          "idiom_" +
          term
            .toLowerCase()
            .replace(/[^a-z ]/g, "")
            .replace(/ +/g, "_");
        const { kind, day, register } = v;
        for (const key of Object.keys(v)) delete v[key];
        Object.assign(v, {
          term,
          id,
          previousId,
          day,
          register,
          meaning,
          kind,
          examples,
          source: "Verbalé editorial",
        });
      } else {
        v.examples.push(value);
        v.source += " · Verbalé examples";
      }
    }
    if (v.ipa && oral[v.term]) {
      const guide = oral[v.term];
      v.guide = "Approximate reading · " + guide;
      v.syllables = guide.split("-").join(" · ");
      v.stress = guide.split("-").findIndex((s) => s === s.toUpperCase()) + 1;
      if (v.kind === "pron" && spoken[v.term]) v.examples = [spoken[v.term]];
      if (
        v.kind === "vocab" &&
        spoken[v.term] &&
        !v.examples.includes(spoken[v.term])
      )
        v.examples.unshift(spoken[v.term]);
    }
    if (v.kind === "pron" && !v.stress) throw Error("No guide for " + v.term);
    if (v.kind === "idiom" || v.kind === "vocab") {
      if (v.forms)
        v.forms = v.forms.filter((w) => !excluded.test(w) && !w.includes("¹"));
      if (v.syn) v.syn = v.syn.filter((w) => !excluded.test(w));
    }
  }
}
