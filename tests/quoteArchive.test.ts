import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { archiveQuotes, obsolete, openArchive } from "../lib/quoteArchive";
import { emptyQuotes } from "../lib/quotes";
test("independent encrypted archive restores private entries and fails closed", async () => {
  const user = randomUUID(),
    k = randomBytes(32),
    q = emptyQuotes(),
    id = randomUUID();
  q.personal[id] = {
    text: "My original line",
    author: "Author",
    source: "Notebook",
    genre: "Friendship",
    at: 3,
  };
  q.saved[id] = { on: true, at: 4 };
  q.collections[randomUUID()] = {
    name: "First",
    deleted: false,
    at: 6,
    members: q.saved,
  };
  q.notes[id] = { text: "Private annotation", at: 7 };
  q.history["2026-01-01"] = "q_09a24e8b763e1341";
  const root = await mkdtemp(join(tmpdir(), "verbale-quotes-"));
  const when = new Date("2026-01-01T10:00Z");
  const version = await archiveQuotes(root, k, user, 3, q, when);
  assert.equal(version, await archiveQuotes(root, k, user, 3, q, when));
  const bytes = await readFile(
    join(root, user, "2026-01-01_" + version + ".vqb"),
  );
  assert.ok(!bytes.includes("Private annotation"));
  assert.deepEqual(openArchive(k, user, bytes).quotes, q);
  assert.throws(() => openArchive(k, randomUUID(), bytes));
  assert.throws(() => openArchive(k, user, bytes.subarray(0, -5)));
  await assert.rejects(
    archiveQuotes(root, k, user, 4, {}, new Date("2026-01-02")),
  );
  assert.equal((await readdir(join(root, user))).length, 1);
  const files = Array.from(
    { length: 410 },
    (_, i) =>
      new Date(Date.UTC(2025, 0, i + 1)).toISOString().slice(0, 10) +
      "_" +
      randomUUID() +
      ".vqb",
  );
  const removed = obsolete(files);
  assert.ok(removed.length > 350);
  assert.ok(!files.slice(-30).some((f) => removed.includes(f)));
  assert.equal(
    new Set(files.filter((f) => !removed.includes(f)).map((f) => f.slice(0, 7)))
      .size,
    12,
  );
});
