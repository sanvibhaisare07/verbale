import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  bookmark,
  dailyQuote,
  genres,
  emptyQuotes,
  editCollection,
  filterQuotes,
  mergeQuotes,
  quoteSchema,
  toggleMember,
  type Quote,
} from "../lib/quotes";
import { fresh, validate, uid, dayKey, progress } from "../lib/model";
import { merge } from "../lib/storage";

const pool: Quote[] = JSON.parse(
  readFileSync("public/quotations.json", "utf8"),
);
test("quotation roster, rights, IDs and duplicate detection", () => {
  assert.equal(pool.length, 1000);
  assert.equal(genres.length, 20);
  for (const g of genres)
    assert.equal(pool.filter((v) => v.genre === g).length, 50);
  assert.equal(new Set(pool.map((v) => v.id)).size, 1000);
  assert.equal(
    new Set(
      pool.map((v) =>
        v.text
          .toLowerCase()
          .normalize("NFKD")
          .replace(/[^a-z]/g, ""),
      ),
    ).size,
    1000,
  );
  for (const v of pool) {
    assert.equal(
      v.id,
      "q_" +
        createHash("sha256")
          .update(v.author + "|" + v.text)
          .digest("hex")
          .slice(0, 16),
    );
    assert.ok(v.author && v.source && v.edition && v.text);
    assert.match(
      v.reference!,
      /^https:\/\/www\.gutenberg\.org\/(ebooks\/\d+|cache\/epub\/27889\/pg27889-images\.html#Pg_\d+)$/,
    );
    assert.equal(v.rights, "Public domain in the USA");
    assert.ok(v.year === null || v.year! < 1930);
    assert.ok(
      v.tags?.every((t) => genres.some((g) => t === g && g !== v.genre)),
    );
  }
});
test("rotation uses calendar days across DST and exhausts the eligible set before repeating", () => {
  for (const chosen of [[], [genres[7]], [genres[0], genres[1]]]) {
    const q = emptyQuotes();
    q.preferences.genres = chosen;
    const seen = new Set();
    for (let n = 0; n < (chosen.length || 20) * 50; n++) {
      const day = new Date(Date.UTC(2026, 2, 1 + n)).toISOString().slice(0, 10);
      const v = dailyQuote(pool, q, day);
      assert.ok(!chosen.length || q.preferences.genres.includes(v.genre));
      assert.ok(!seen.has(v.id));
      seen.add(v.id);
      q.history[day] = v.id;
      assert.equal(dailyQuote(pool, q, day), v);
    }
    const date = Object.keys(q.history)[0];
    q.preferences.genres = [genres[13]];
    assert.equal(dailyQuote(pool, q, date).id, q.history[date]);
  }
  const t = Date.parse("2026-03-08T04:59:59Z");
  assert.equal(dayKey("America/New_York", t), "2026-03-07");
  assert.equal(dayKey("America/New_York", t + 1000), "2026-03-08");
  assert.equal(dayKey("Asia/Kolkata", t), "2026-03-08");
});
test("legacy data, merging, deleting collections and restoring leave programme state unchanged", () => {
  const old = JSON.parse(JSON.stringify(fresh()));
  delete old.quotes;
  const d = validate(old, []);
  const x = pool[0],
    a = uid(),
    b = uid();
  let q = editCollection(d.quotes, a, "Poetry");
  q = toggleMember(q, a, x.id, true);
  q = editCollection(q, b, "Other");
  q = toggleMember(q, b, x.id, true);
  q = editCollection(q, a, "Reading");
  assert.equal(q.collections[a].name, "Reading");
  q = editCollection(q, a, "Reading", true);
  assert.ok(q.saved[x.id].on && q.collections[b].members[x.id].on);
  const disabled = bookmark(q, x.id, false, Date.now() + 100);
  assert.equal(mergeQuotes(disabled, q).saved[x.id].on, false);
  const copy = merge({ ...d, quotes: q }, d);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(copy)), []).quotes, q);
  assert.deepEqual(progress(d, []), progress(copy, []));
  assert.deepEqual(copy.activity, d.activity);
  assert.throws(() => quoteSchema.parse({ ...q, version: 2 }));
  assert.throws(() => quoteSchema.parse({ ...q, history: { bad: x.id } }));
  assert.equal(
    filterQuotes(
      pool,
      q,
      "true minds",
      x.genre,
      x.author,
      x.source,
      "saved",
    )[0],
    x,
  );
  assert.equal(
    filterQuotes(pool, q, "", x.genre, x.author, x.source, "other").length,
    0,
  );
});
