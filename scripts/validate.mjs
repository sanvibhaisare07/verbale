import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const course = JSON.parse(readFileSync("public/course.json", "utf8"));
import { checkAssignments } from "./assignments.mjs";
checkAssignments(course);
const counts = {
  vocab: 1000,
  idiom: 600,
  pair: 600,
  pron: 300,
  precision: 180,
  phrase: 300,
  writing: 60,
  literary: 60,
  speaking: 60,
  impromptu: 60,
  refine: 60,
  elocution: 60,
};
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]/g, "");
assert.equal(course.length, 3340);
assert.equal(new Set(course.map((x) => x.id)).size, 3340);
const audit = [];
for (const [kind, total] of Object.entries(counts)) {
  const rows = course.filter((x) => x.kind === kind);
  assert.equal(rows.length, total);
  assert.equal(new Set(rows.map((x) => norm(x.term))).size, total, kind);
  for (const x of rows) {
    assert(x.term.trim() && x.source && x.id && /^[a-z0-9_]+$/.test(x.id));
    assert(
      !/verified_|placeholder|lorem ipsum|example \d+|study \d+/i.test(
        JSON.stringify(x),
      ),
      x.id,
    );
    if (total > 60) assert(x.meaning?.trim());
    if (["pron", "vocab"].includes(kind))
      assert(x.ipa?.includes("/") && x.pos, x.id);
    if (["vocab", "idiom"].includes(kind))
      assert(x.examples?.length >= 2, x.id);
    if (kind === "pron")
      assert(
        x.stress > 0 && x.examples?.length && x.guide && x.syllables,
        x.id,
      );
    if (kind === "pair")
      assert(
        x.examples?.some((e) => e.includes(x.term)),
        x.id,
      );
    if (kind === "precision")
      assert(
        x.detail &&
          x.options.includes(x.target) &&
          new Set(x.options).size === 4,
        x.id,
      );
    if (total === 60)
      for (const b of rows.filter((b) => b.day < x.day)) {
        const a = new Set(x.term.toLowerCase().split(/\W+/)),
          c = new Set(b.term.toLowerCase().split(/\W+/));
        if (
          [...a].filter((w) => c.has(w)).length / new Set([...a, ...c]).size >
          0.66
        )
          audit.push([x.id, b.id]);
      }
  }
  const daily = Array.from(
    { length: 60 },
    (_, i) => rows.filter((x) => x.day === i + 1).length,
  );
  if (kind === "vocab") {
    assert.equal(daily.filter((n) => n === 17).length, 40);
    assert.equal(daily.filter((n) => n === 16).length, 20);
    for (const [l, n] of [
      ["C1", 384],
      ["C2", 616],
    ])
      assert.equal(rows.filter((x) => x.level === l).length, n);
  } else
    assert(
      daily.every((n) => n === total / 60),
      kind,
    );
  if (kind === "idiom")
    assert.deepEqual(
      [...new Set(rows.map((x) => x.register))]
        .map((r) => rows.filter((x) => x.register === r).length)
        .sort(),
      [100, 100, 100, 150, 150],
    );
  if (kind === "pron")
    assert.equal(
      rows
        .slice(0, 20)
        .map((x) => x.term)
        .join(" "),
      "anathema epitome synecdoche sesquipedalian perspicacious obsequious inchoate lachrymose quixotic vicissitude idiosyncrasy machination concomitant esoteric ubiquitous deleterious equivocate chicanery denouement hegemony",
    );
  console.log(kind, total, "unique, daily allocation OK");
}
console.log("Near duplicate prompt flags:", audit);
const gaps = Object.fromEntries(
  Object.entries({
    vocab: ["syllables", "examples", "syn", "collocations", "misuse"],
    pron: ["syllables", "examples", "guide"],
    idiom: ["examples", "misuse"],
    pair: ["examples"],
  }).map(([k, fields]) => [
    k,
    Object.fromEntries(
      fields.map((f) => [
        f,
        course.filter(
          (x) =>
            x.kind === k &&
            (!x[f]?.length ||
              (f === "examples" && k !== "pron" && x[f].length < 2)),
        ).length,
      ]),
    ),
  ]),
);
console.log(
  "Editorial gaps (two examples per entry, one for pronunciation)",
  gaps,
);
if (process.argv.includes("--release")) {
  assert(
    !Object.values(gaps).some((g) => Object.values(g).some(Boolean)),
    "Editorial checks outstanding",
  );
  for (const x of course) {
    if (x.kind === "pair") {
      assert.equal(new Set(x.examples.map(norm)).size, 2, x.term);
      assert(
        x.examples.every((e) => e.includes(x.term) && !e.includes("~")),
        x.term,
      );
    }
    if (["vocab", "pron"].includes(x.kind)) {
      for (const ipa of [x.ipa, x.uk, x.us].filter(Boolean))
        assert(!ipa.includes("-"), x.term);
      if (!x.guide) assert.equal(norm(x.syllables), norm(x.term), x.term);
    }
    if (x.kind === "vocab") {
      assert(
        x.collocations.some((p) => p.split(" ").includes(x.term)),
        x.term,
      );
      assert(!x.syn.includes(x.term), x.term);
    }
  }
}
