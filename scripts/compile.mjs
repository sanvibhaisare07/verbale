import fs from "node:fs";
import { checkAssignments } from "./assignments.mjs";
import { enrich } from "./enrich.mjs";
import { review } from "./review.mjs";
const read = (f) => fs.readFileSync(f, "utf8").trim(),
  lines = (n) => read("content/" + n + ".txt").split(/\r?\n/);
const lex = read(".cache/lex.jsonl").split("\n").map(JSON.parse);
const dictionary = new Map(),
  wn = new Map();
for (const x of lex) {
  if (!dictionary.has(x.w)) dictionary.set(x.w, []);
  dictionary.get(x.w).push(x);
}
for (const p of ["noun", "verb", "adj", "adv"])
  for (const l of read("node_modules/wordnet-db/dict/data." + p).split("\n")) {
    if (!/^\d{8} /.test(l)) continue;
    const [a, b] = l.split(" | "),
      fields = a.split(" "),
      names = [];
    for (let j = 0; j < parseInt(fields[3], 16); j++)
      names.push(fields[4 + j * 2].replaceAll("_", " ").replace(/\(.+\)$/, ""));
    for (const w of names) {
      if (!wn.has(w)) wn.set(w, []);
      wn.get(w).push({
        p,
        d: b.split(/;? "/)[0],
        e: Array.from(b.matchAll(/"([^"]+)"/g), (m) => m[1]).filter((e) =>
          e.toLowerCase().includes(w),
        ),
        y: names.filter((n) => n !== w),
      });
    }
  }
const ipa = ["UK", "US"].map(
  (region) =>
    new Map(
      read(".cache/en_" + region + ".txt")
        .split(/\r?\n/)
        .map((l) => l.split("\t")),
    ),
);
const first = lines("advanced")[0].split(" ");
const overrides = { epitome: 0, anathema: 0, inchoate: 0, quixotic: 0 };
const lookup = (w, pos) => {
  if (w === "denouement")
    return {
      term: w,
      ipa: ipa[1].get(w),
      meaning:
        "The final resolution of the strands of a narrative or a complicated series of events.",
      pos: "noun",
      examples: [
        "The denouement reveals why the witness changed her name.",
        "Few readers saw the quiet denouement coming.",
      ],
      source: "Verbalé editorial · ipa-dict",
    };
  const arr =
    dictionary.get(w) || dictionary.get(w.replace(/is(e|ing)$/, "iz$1")) || [];
  if (
    !pos &&
    "foment accost denigrate undulate illuminate gyrate attenuate conflate vituperate enervate ruminate capitulate fulminate"
      .split(" ")
      .includes(w)
  )
    pos = "verb";
  if (!pos && "demagogue".split(" ").includes(w)) pos = "noun";
  const v =
    arr.find((a) => a.p === pos) || arr.find((a) => a.p !== "verb") || arr[0];
  if (!v) return;
  const s = v.s[overrides[w] || 0],
    ii = v.i || [],
    uk = ii.find((a) => /UK|British|Received/.test(a[1]))?.[0],
    us = ii.find((a) => /US|American/.test(a[1]))?.[0];
  const ph =
    (w === "elaborate"
      ? ipa[1].get(w)?.split(", ")[1]
      : w === "peripheral"
        ? ipa[1].get(w)?.split(", ")[0]
        : null) ||
    uk ||
    us ||
    ii[0]?.[0] ||
    ipa[1].get(w)?.split(",")[0] ||
    ipa[0].get(w)?.split(",")[0];
  const extra = wn.get(w)?.filter((a) => a.p === v.p) || [];
  const examples = [...new Set([...(s.e || []), ...extra.flatMap((a) => a.e)])]
    .filter((t) => !t.includes("["))
    .slice(0, 4);
  const meaning =
    w === "poignant"
      ? "Evoking a sharp sense of sadness or regret."
      : (s.d.match(
            /^(?:Alternative|British|Standard|Nonstandard|Synonym|Dated|Misspelling|Obsolete|Abbreviation|Common|US|American|Variant).*(?: of | for )/i,
          ) ||
            s.d.startsWith("The act or process of")) &&
          extra.length
        ? extra[0].d
        : s.d;
  return {
    term: w,
    meaning,
    pos: v.p,
    ipa: ph,
    uk,
    us,
    syllables: v.h,
    forms: v.f,
    examples,
    syn: s.y || extra[0]?.y,
    ant: s.a,
    detail: v.s[1]?.d,
    register: s.t?.find((t) =>
      [
        "formal",
        "informal",
        "literary",
        "poetic",
        "academic",
        "rhetoric",
      ].includes(t),
    ),
    source: "English Wiktionary · WordNet · ipa-dict",
  };
};
let seed = 3271;
function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const advanced = lines("advanced").join(" ").split(/\s+/);
const sets = lines("precision").map((l) => l.split(" "));
const old = JSON.parse(read("server/data/vocabulary.json"));
const supplied = old
  .filter((x) => !x.ipa.includes("verified"))
  .map((x) => x.word.toLowerCase());
const more = old
  .filter(
    (x) =>
      x.register === "academic" ||
      /ous$|ent$|ism$|ity$|ence$|ive$|ate$|ant$|ial$|tic$|ine$|ify$|ory$/.test(
        x.id,
      ),
  )
  .map((x) => x.id);
const banned = new Set(
  "improve explain generous brave happy sad beautiful difficult important interesting amazing intelligent confident honest curious ambitious quinoa ophthalmology sunny nervous terrifying contemporary hostility informal smile problem general simple different bad great common ordinary anxious wise belief possible cause power severe point critic gloomy bitter speaker corrupt diverse elementary normal complicated tense serious original silent basic secret approval abuse daily famous liberty nature harmless fragile approval proof honest voice famous friendly naive cautious access".split(
    " ",
  ),
);
const list = [...new Set([...advanced, ...sets.flat(), ...more, ...supplied])]
  .filter((w) => !banned.has(w))
  .map((w) => lookup(w))
  .filter(
    (v) =>
      v &&
      v.ipa &&
      !/^(Alternative|Misspelling|Synonym|Obsolete|Abbreviation|plural of|simple past)/i.test(
        v.meaning,
      ),
  );
const get = (w) => list.find((x) => x.term === w) || lookup(w);
const C2 = new Set([
  ...advanced.slice(0, advanced.indexOf("aberration")),
  ...more.filter((w) => !advanced.includes(w)),
]);
const hard = list.filter((x) => C2.has(x.term));
const other = list.filter((x) => !C2.has(x.term));
const c1 = other.slice(0, 384),
  c2 = [...hard, ...other.slice(384)].slice(0, 616);
console.log(
  "available",
  list.length,
  hard.length,
  other.length,
  c1.length,
  c2.length,
);
const vocab = [
  ...shuffle(c1.map((x) => ({ ...x, level: "C1" }))),
  ...shuffle(c2.map((x) => ({ ...x, level: "C2" }))),
];
const order = [
  "perspicacious",
  "obsequious",
  "equanimity",
  "intransigent",
  "specious",
  "ephemeral",
  "eloquent",
  "lucid",
  "assuage",
  "nuance",
  "circumspect",
  "concede",
  "poignant",
  "pragmatic",
  "meticulous",
  "clemency",
  "ambivalent",
];
const vv = [
  ...order.map((w) => vocab.find((x) => x.term === w)).filter(Boolean),
  ...shuffle(vocab.filter((v) => !order.includes(v.term))),
];
const pp = [
  ...new Set([
    ...first,
    ...advanced.slice(20, 40),
    ...shuffle(
      vv
        .filter((x) => x.ipa.includes("ˈ") && x.ipa.length >= 10)
        .map((x) => x.term),
    ),
  ]),
]
  .map(get)
  .filter((x) => x?.ipa)
  .slice(0, 300);
console.log(
  "first",
  pp
    .slice(0, 20)
    .map((x) => x.term)
    .join(" "),
);
const rows = [];
function push(kind, v, i, count) {
  const id =
    kind +
    "_" +
    v.term
      .normalize("NFD")
      .replace(/[^a-zA-Z0-9 ]/g, "")
      .trim()
      .toLowerCase()
      .replace(/ +/g, "_");
  rows.push({
    ...v,
    kind,
    day: count ? Math.floor(i / count) + 1 : Math.floor((i * 60) / 1000) + 1,
    id,
  });
}
vv.forEach((x, i) =>
  push(
    "vocab",
    {
      ...x,
      register:
        x.register ||
        (/(ism|logy|ical|tion|sis)$/.test(x.term)
          ? "Academic"
          : more.includes(x.term)
            ? "Literary"
            : "Formal"),
    },
    i,
  ),
);
pp.forEach((x, i) => push("pron", x, i, 5));
const contrasts = lines("contrasts");
sets.forEach((a, i) => {
  const pos = i < 90 ? "adj" : i < 130 ? "verb" : "noun";
  const vs = a.map((w) => lookup(w, pos)).filter(Boolean);
  const target = vs[i % vs.length];
  const [answer, scene, reason] = contrasts[i].split("|");
  if (answer !== target.term) throw Error("Mismatched contrast " + i);
  push(
    "precision",
    {
      term: a.join(" · "),
      meaning: scene,
      target: answer,
      detail: reason,
      options: vs.map((v) => v.term),
      examples: vs.map(
        (v) => v.term + " — " + (v.term === answer ? reason : v.meaning),
      ),
      source: "Verbalé · English Wiktionary · WordNet",
    },
    i,
    3,
  );
});
const contexts = lines("contexts-a").concat(lines("contexts-b"));
const pairs = lines("pairs").concat(
  "unfounded allegation suspicion|without adequate evidence",
);
for (let i = 0; i < 600; i++) {
  const [pair, def] = pairs[i % 300].split("|"),
    [adj, a, b] = pair.split(" "),
    noun = i < 300 ? a : b;
  const term = adj + " " + noun;
  const context = contexts[i % 300]
    .split("|")
    [Math.floor(i / 300)].replace("~", term);
  if (!context.includes(term)) throw Error("Missing context for " + term);
  push(
    "pair",
    {
      term,
      examples: [context],
      meaning:
        "Complete “_____ " +
        noun +
        "” with an adjective meaning “" +
        def +
        "”.",
      pos: "adjective + noun",
      register: "Formal",
      detail: adj + " describes " + noun + " as " + def + ".",
      source: "Verbalé editorial",
    },
    i,
    10,
  );
}
const phrases = lines("expressions"),
  situations = lines("situations").map((s) => s.split("|"));
if (situations.length !== 10 || situations.some((s) => s.length !== 30))
  throw Error("Expected 300 contexts");
for (let i = 0; i < 300; i++) {
  const g = i % 10,
    line = phrases[g * 2 + 1].split("|")[Math.floor(i / 10)];
  push(
    "phrase",
    {
      term: line,
      meaning: situations[g][Math.floor(i / 10)],
      register: phrases[g * 2],
      source: "Verbalé editorial",
    },
    i,
    5,
  );
}
const names = [
  "writing",
  "literary",
  "speaking",
  "impromptu",
  "refine",
  "elocution",
];
lines("studio").forEach((line, i) =>
  line
    .split(/\s*\|\s*/)
    .slice(0, 6)
    .forEach((term, k) =>
      rows.push({
        kind: names[k],
        id: names[k] + "_" + (i + 1),
        day: i + 1,
        term: k === 5 ? line.split("|").slice(5).join("|").trim() : term,
        meaning: "",
        source: "Verbalé editorial",
      }),
    ),
);
const chosen = new Set();
const blocked =
  /sex|shit|cock|piss|breast|bitch|fuck|penis|vagina|bastard|damn|hell|porn|vulgar|obsolete|slang|derogatory|offensive|idiot|archaic|informal,|^alternative|^synonym|^variant|^abbreviation|^ellipsis|\b(ass|arse|god|jesus|butt|gun|stoned|drunk|kill|hatred|gay|negro|nigger|rape)\b/i;
const short = lex.filter(
  (v) =>
    v.w.split(" ").length >= 3 &&
    v.w.length >= 14 &&
    v.w.length < 42 &&
    v.s[0].e?.length &&
    v.s[0].d.length >= 28 &&
    v.s[0].d.length < 200 &&
    !blocked.test(JSON.stringify(v.s[0])) &&
    !blocked.test(v.w) &&
    !/^(the |a |an )?(one|someone)'s /.test(v.w),
);
const groups = [
  [
    "Literary",
    150,
    /wind|water|sea|river|tide|stone|light|sword|blood|storm|fire|heaven|bird|night|gold|sun|dust|star|hand|heart|forest|wolf|wood|horse|shadow|wall|rain|earth|thorn|moon|tree|sand|fruit|silver|grave|ship|cloud|tail|garden|bush|feather|horizon|bridge|wing|leaf|wall|rose|dream|road|lion|cloud|cross|seed|ground|book|candle|death|dog|fish|bell|wheel|lion|iron|mountain|sky|rock|gate|crown|stone/,
  ],
  [
    "Professional",
    100,
    /work|table|court|ball|deal|line|business|job|pay|money|bank|market|trade|check|office|bill|cards|game|cost|company|agreement|opportunity|negotiat|profit|price|project|effort|problem|success|complete|fail|advantage|task|responsibility|compete|position|manage|control|duty|decision/,
  ],
  [
    "Social & emotional",
    100,
    /friend|love|feel|person|mood|angry|emotion|annoy|embarrass|surprise|offend|relationship|fear|behav|disappoint|dislike|worry|emotional|anger|happy|upset|face|heart|mind|pain|trust|envy|anxi|afraid|shock|comfort|sympathy|nervous/,
  ],
  [
    "Rhetorical",
    100,
    /word|speak|say|argue|point|talk|question|answer|mean|idea|truth|fact|know|suggest|reason|understand|obvious|opinion|explain|believ|conversation|subject|statement|critici|refer|argument|logic|mention|express|discuss|deny|evidence|think|consider|attent|advice|listen|assert|information|detail/,
  ],
  ["Conversational", 150, /./],
];
console.log("idiom candidates", short.length);
const idioms = [];
for (const [register, n, re] of groups) {
  const pool = shuffle(short).sort((a, b) => b.s[0].e.length - a.s[0].e.length);
  const top =
    register === "Literary"
      ? [
          "poisoned chalice",
          "gild the lily",
          "sword of Damocles",
          "Pyrrhic victory",
          "tilt at windmills",
          "grasp the nettle",
          "throw down the gauntlet",
          "feet of clay",
          "thin end of the wedge",
          "cut the Gordian knot",
          "sow the wind and reap the whirlwind",
          "make a virtue of necessity",
          "carry coals to Newcastle",
          "cast pearls before swine",
          "fly in the face of",
          "ride roughshod over",
          "a storm in a teacup",
        ]
      : [];
  let k = 0;
  for (const v of [
    ...top.map((w) => dictionary.get(w)?.[0]).filter(Boolean),
    ...pool.filter((v) => re.test(v.w + " " + v.s[0].d)),
    ...pool,
  ]) {
    const normalized = v.w
      .toLowerCase()
      .replace(/\b(a|an|the|one's|someone's)\b/g, "")
      .replace(/ /g, "");
    if (chosen.has(normalized) || chosen.has(v.s[0].d)) continue;
    chosen.add(normalized);
    chosen.add(v.s[0].d);
    idioms.push({
      term: v.w,
      meaning: v.s[0].d,
      examples: v.s[0].e || [],
      register,
      forms: v.f,
      syn: v.s[0].y,
      pos: v.p,
      source: "English Wiktionary",
    });
    if (++k === n) break;
  }
  console.log(register, k);
}
const mixed = shuffle(idioms.slice(5));
idioms
  .slice(0, 5)
  .concat(mixed)
  .forEach((x, i) => push("idiom", x, i, 10));
enrich(rows);
review(rows);
checkAssignments(rows);
fs.writeFileSync("public/course.json", JSON.stringify(rows));
console.log(
  rows.length,
  rows
    .filter((x) => !x.term || (!x.meaning && x.examples))
    .map((v) => v.id)
    .slice(0, 10),
);
