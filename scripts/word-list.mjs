import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const words = JSON.parse(readFileSync("public/course.json", "utf8"))
  .filter((row) => row.kind === "vocab")
  .sort((a, b) => a.term.localeCompare(b.term, "en"));
assert.equal(words.length, 1000);
const quote = (value) => {
  const text = String(value).replace(/\s+/gu, " ").trim();
  assert(
    text && !/^[=+@-]/.test(text),
    "Empty or unsafe spreadsheet field: " + text,
  );
  return '"' + text.replaceAll('"', '""') + '"';
};
const data = [
  [
    "Word",
    "Day",
    "Estimated level",
    "Part of speech",
    "Meaning",
    "IPA",
    "Syllables",
    "Related language",
    "Word partners",
    "Usage note",
    "Example 1",
    "Example 2",
    "Sources",
  ],
  ...words.map((w) => [
    w.term,
    w.day,
    w.level,
    w.pos,
    w.meaning,
    w.ipa,
    w.syllables,
    w.syn.join(" · "),
    w.collocations.join(" · "),
    w.misuse,
    w.examples[0],
    w.examples[1],
    w.source,
  ]),
];
const csv =
  "\uFEFF" + data.map((row) => row.map(quote).join(",")).join("\n") + "\n";
const file = "public/vocabulary.csv";
if (process.argv.includes("--check")) {
  assert(
    readFileSync(file, "utf8").replaceAll("\r\n", "\n") === csv,
    "Run npm run words to refresh the word list",
  );
} else writeFileSync(file, csv);
