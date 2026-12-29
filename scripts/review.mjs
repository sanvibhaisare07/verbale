import assert from "node:assert/strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { checkAssignments } from "./assignments.mjs";

const lines = (name) =>
  fs
    .readFileSync("content/" + name + ".txt", "utf8")
    .trim()
    .split(/\r?\n/);
const senses = new Map(
  lines("senses").map((line) => {
    const [term, ...fields] = line.split("|");
    return [term, fields];
  }),
);
// Select complete pronunciations for the chosen senses from the licensed IPA lists.
const readings = {
  abjure: ["uk", "/ɐbdʒjˈɔː/"],
  aplomb: ["us", "/əˈpɫɑm/"],
  initiate: ["us", "/ˌɪˈnɪʃiˌeɪt/", "ih-NISH-ee-ayt"],
  pontificate: ["us", "/pɑnˈtɪfəˌkeɪt/", "pon-TIF-uh-kayt"],
};
function pronunciation(row) {
  for (const region of ["uk", "us"])
    if (row[region]?.includes("-")) delete row[region];
  if (readings[row.term]) {
    const [region, ipa, guide] = readings[row.term];
    delete row.uk;
    delete row.us;
    row.ipa = row[region] = ipa;
    if (guide) {
      row.guide = "Approximate reading · " + guide;
      row.syllables = guide.replaceAll("-", " · ");
      row.stress = 2;
    }
  }
  if (row.ipa.includes("-")) row.ipa = row.uk || row.us;
  assert(row.ipa && !row.ipa.includes("-"), row.term);
}
const clean = (values, term) => [
  ...new Set(
    (values || []).filter(
      (s) =>
        s && s.toLowerCase() !== term && !/no-table-tags|\[|\]|^[-—]$/.test(s),
    ),
  ),
];

export function review(rows) {
  const words = rows
    .filter((r) => r.kind === "vocab")
    .sort((a, b) => a.term.localeCompare(b.term, "en"));
  const usage = [..."abcde"].flatMap((letter) => lines("usage-" + letter));
  assert.equal(usage.length, words.length);
  const notes = new Map();
  words.forEach(({ term }, i) => {
    const [partner, syn, note] = usage[i].split("|");
    const spelling = partner
      .split(" ")
      .find((w) => w.replaceAll(".", "") === term);
    assert(spelling && syn && note, term + " / " + usage[i]);
    notes.set(term, {
      partner: partner.replaceAll(".", ""),
      syn,
      note: note + ".",
      syllables: spelling.replaceAll(".", "·"),
    });
  });
  for (const r of rows) {
    if (r.kind !== "vocab" && r.kind !== "pron") continue;
    const t = r.term;
    pronunciation(r);
    if (senses.has(t)) {
      const [pos, meaning, ...examples] = senses.get(t);
      if (examples.length) {
        r.examples = examples;
        r.source = r.source.replace(/ · Tatoeba [^·]+?(?= · |$)/, "");
      }
      if (pos !== r.pos) {
        delete r.forms;
        delete r.ant;
      }
      r.pos = pos;
      r.meaning = meaning;
      delete r.detail;
      delete r.syn;
    }
    if (r.forms) r.forms = clean(r.forms, t);
    if (r.ant) r.ant = clean(r.ant, t);
    const n = notes.get(t);
    if (n) {
      r.syllables ||= n.syllables;
      r.syn = [n.syn];
      r.collocations = clean(
        [
          n.partner,
          ...(r.collocations || []).filter(
            (p) => p.split(" ").includes(t) && !senses.has(t),
          ),
        ],
        t,
      ).slice(0, 4);
      r.misuse ||= n.note;
      if (!r.source.includes("Verbalé usage notes"))
        r.source += " · Verbalé usage notes";
    }
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const file = "public/course.json";
  const rows = JSON.parse(fs.readFileSync(file, "utf8"));
  review(rows);
  checkAssignments(rows);
  fs.writeFileSync(file, JSON.stringify(rows));
}
