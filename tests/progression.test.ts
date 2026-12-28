import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import {
  answer,
  days,
  progress,
  fresh,
  Item,
  makeSession,
  pool,
  learn,
  validate,
  uid,
} from "../lib/model";
const items: Item[] = JSON.parse(readFileSync("public/course.json", "utf8"));
test("each day requires study, writing, speaking and a finished quiz", () => {
  let d = fresh();
  for (const day of days) {
    const selected = pool(items, day, "quiz");
    const session = makeSession("quiz", day, selected, items, d);
    d.sessions[session.id] = session;
    for (const [i, q] of session.questions.entries())
      d = answer(d, session.id, i, q.answer);
    for (const kind of ["writing", "speaking"] as const) {
      const id = uid();
      d.work[id] = {
        kind,
        id,
        day,
        text: "Submission",
        prompt: "Exercise",
        targets: [],
        at: Date.now(),
      };
    }
    assert.equal(progress(d, items).current, day);
    assert(!progress(d, items).complete.includes(day));
    for (const item of selected) d.memory[item.id].studied = true;
    assert(progress(d, items).complete.includes(day));
  }
  assert.equal(progress(d, items).percent, 100);
  d.prefs.extras = ["pair"];
  assert.equal(progress(d, items).complete.length, 0);
  for (const item of items.filter((i) => i.kind === "pair" && i.day === 1))
    d.memory[item.id] = learn();
  assert.equal(progress(d, items).current, 2);
  assert.equal(Object.keys(validate(d, items).sessions).length, 60);
});
test("reject a backup whose submitted answer contradicts its recorded result", () => {
  const d = fresh(),
    s = makeSession("quiz", 1, pool(items, 1, "quiz"), items, d);
  d.sessions[s.id] = s;
  const n = answer(d, s.id, 0, s.questions[0].answer);
  n.sessions[s.id].attempts[0].input = "deliberately wrong";
  assert.throws(() => validate(n, items));
});

test("archived idiom questions survive a course revision without transferring memory", () => {
  const next = items.find((i) => i.previousId)!;
  const older = items.map((i) =>
    i.previousId ? { ...i, id: i.previousId, previousId: undefined } : i,
  );
  const d = fresh();
  d.memory[next.previousId!] = learn();
  const session = makeSession(
    "quiz",
    next.day,
    pool(older, next.day, "quiz"),
    older,
    d,
  );
  d.sessions[session.id] = session;
  const restored = validate(JSON.parse(JSON.stringify(d)), items);
  assert(restored.sessions[session.id].pending.includes(next.previousId!));
  assert.equal(restored.memory[next.id], undefined);
  assert(restored.memory[next.previousId!].studied);
});
