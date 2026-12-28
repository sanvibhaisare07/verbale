import fs from "node:fs";
import { createInterface } from "node:readline";
const course = JSON.parse(fs.readFileSync("public/course.json", "utf8"));
const terms = new Set(course.flatMap((i) => i.term.split(" · ")));
const entries = {};
for await (const row of createInterface({
  input: fs.createReadStream(".cache/examples.tsv"),
})) {
  const [id, , sentence, user] = row.split("\t");
  if (
    !user ||
    user === "\\N" ||
    !sentence ||
    sentence.length < 30 ||
    sentence.length > 155 ||
    !/^[A-Z][^<>[\]{}]+[.?]$/.test(sentence) ||
    /\b(fuck|cock|slut|shit|ass|sex|sexual|kill|nazi|rapist|murder|rape|penis|prostitute|jews|nigger|bitch|slave)\b/i.test(
      sentence,
    )
  )
    continue;
  const words = sentence.toLowerCase().match(/[a-z'-]+/g) || [];
  for (let k = 0; k < words.length; k++) {
    for (let n = 1; n <= Math.min(words.length - k, 7); n++) {
      const term = words.slice(k, k + n).join(" ");
      if (!terms.has(term)) continue;
      const list = (entries[term] ||= []);
      if (list.length < 6 && !list.some((x) => x.sentence === sentence))
        list.push({ sentence, id, user });
    }
  }
}
fs.writeFileSync(".cache/examples.json", JSON.stringify(entries));
console.log("Tatoeba coverage", Object.keys(entries).length);
