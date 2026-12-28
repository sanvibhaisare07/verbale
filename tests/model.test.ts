import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  Item,
  grade,
  dayKey,
  fresh,
  answer,
  stats,
  learn,
  stage,
  due,
  progress,
  makeSession,
  pool,
  validate,
} from "../lib/model";
import { merge } from "../lib/storage";
import { POST } from "../app/api/feedback/route";
import { DELETE } from "../app/api/account/route";
const items: Item[] = JSON.parse(readFileSync("public/course.json", "utf8"));
function begin(key = "quiz", day = 1) {
  const d = fresh(),
    s = makeSession(key, day, pool(items, day, key), items, d);
  d.sessions[s.id] = s;
  return { d, id: s.id };
}
test("all 120 daily pools are exhaustive", () => {
  for (let day = 1; day <= 60; day++) {
    const q = pool(items, day, "quiz");
    assert([31, 32].includes(q.length));
    assert.equal(pool(items, day, "extended").length, q.length + 18);
    assert.equal(q.filter((i) => i.kind === "pron").length, 5);
    assert.equal(q.filter((i) => i.kind === "idiom").length, 10);
  }
});
for (const misses of [0, 1, 4, 72])
  test("persistent extended queue with " + misses + " misses", () => {
    const { d, id } = begin("extended");
    let data = d;
    for (let i = 0; i < misses + 50; i++) {
      const s = data.sessions[id];
      assert(!s.ended);
      const q = s.questions.find((q) => q.item === s.pending[0])!;
      const next = answer(
        data,
        id,
        i,
        i < misses ? "wrong" : q.answer.toUpperCase().trim() + "  ",
      );
      assert.equal(answer(next, id, i, "wrong"), next);
      if (i < misses) assert.equal(next.sessions[id].pending.at(-1), q.item);
      data = validate(JSON.parse(JSON.stringify(next)), items);
    }
    const s = data.sessions[id];
    assert.equal(s.pending.length, 0);
    assert(s.ended);
    assert.equal(stats(s).wrong.length, misses);
    assert.equal(stats(s).mastered, 50);
    assert.equal(progress(data, items).current, 1);
    const retake = makeSession(
      "extended",
      1,
      pool(items, 1, "extended"),
      items,
      data,
    );
    assert.notEqual(retake.id, id);
    assert.equal(s.attempts.length, misses + 50);
  });
test("malformed or prematurely completed sessions rejected", () => {
  const { d, id } = begin();
  d.sessions[id].pending.pop();
  assert.throws(() => validate(d, items));
  assert.throws(() => validate({}, items));
});
test("same-session answers never grant delayed mastery", () => {
  const t = Date.UTC(2025, 1, 1);
  let m = learn(t);
  const a = {
    id: "a",
    item: "x",
    ok: true,
    mode: "type" as const,
    at: t,
    input: "x",
    retry: false,
  };
  assert.equal(stage(m), "Familiar");
  assert(!due(m, t));
  assert(due(m, t + 86400000));
  m = grade(m, { ...a, mode: "choice" }, "UTC");
  assert.equal(stage(m), "Recognised");
  assert.equal(m.recall, 0);
  for (let j = 0; j < 12; j++) m = grade(m, { ...a, retry: true }, "UTC");
  assert.equal(m.delayed.length, 0);
  assert.equal(m.card.reps, 0);
  for (const n of [1, 9, 67])
    m = grade(m, { ...a, at: t + 86400000 * n }, "UTC");
  assert.equal(stage(m), "Retained");
  assert.equal(m.recall, 3);
  assert(m.card.scheduled_days > 1);
  m.uses.push("essay");
  assert.equal(stage(m), "Mastered");
  m = grade(m, { ...a, at: t + 86400000 * 70, ok: false }, "UTC");
  assert.notEqual(stage(m), "Mastered");
  assert(due(m, t + 86400000 * 72));
});
test("merge preserves divergent drafts and sessions", () => {
  const { d, id } = begin();
  const a = answer(d, id, 0, "one"),
    b = answer(structuredClone(d), id, 0, "two");
  a.drafts.writing_1 = "First";
  b.drafts.writing_1 = "Second";
  const next = validate(merge(a, b), items);
  assert.deepEqual(Object.values(next.drafts), ["First", "Second"]);
  assert.equal(Object.keys(next.sessions).length, 2);
});
test("time zones and completion", () => {
  assert.equal(
    dayKey("America/New_York", Date.UTC(2025, 2, 4, 1)),
    "2025-03-03",
  );
  assert.equal(progress(fresh(), items).percent, 0);
});
test("unauthenticated account deletion and evaluation cannot run", async () => {
  const r = new Request("https://example.test/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  assert.equal((await DELETE(r)).status, 401);
  assert([401, 503].includes((await POST(r)).status));
});
