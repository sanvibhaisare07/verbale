import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fresh, validate } from "../lib/model";
const migration = readFileSync("supabase/migrations/001_verbale.sql", "utf8");
const alice = "11111111-1111-4111-8111-111111111111";
const bob = "22222222-2222-4222-8222-222222222222";
test("Postgres migration, role isolation, compare-and-set, storage policies and quota", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth; create schema storage;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('${alice}'),('${bob}');
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(bucket_id text,name text);
 create function storage.foldername(text) returns text[] language sql immutable as $$select string_to_array($1,'/')$$;
 alter table storage.objects enable row level security;
 grant usage on schema storage,auth to authenticated;
 grant select,insert,delete on storage.objects to authenticated;`);
    await db.exec(migration);
    const quoteMigration = readFileSync(
      "supabase/migrations/002_quotebook.sql",
      "utf8",
    );
    await db.exec(quoteMigration);
    await db.exec(quoteMigration);
    const data = fresh();
    data.drafts.writing_1 = "Only Alice can read this.";
    const switchUser = (id: string) =>
      db.exec(`reset role;set role authenticated;set test.uid='${id}';`);
    const save = (owner: string, revision: number) =>
      db.query("select public.save_notebook($1,$2,$3)", [
        owner,
        revision,
        JSON.stringify(data),
      ]);
    await switchUser(alice);
    await save(alice, 0);
    await assert.rejects(save(alice, 0), /Conflict/);
    const qid = "q_09a24e8b763e1341";
    data.quotes.saved[qid] = { on: true, at: 2 };
    data.quotes.collections["33333333-3333-4333-8333-333333333333"] = {
      at: 2,
      name: "First",
      deleted: false,
      members: { [qid]: { on: true, at: 2 } },
    };
    await save(alice, 1);
    const history = async () =>
      (
        await db.query<{ payload: typeof data.quotes }>(
          "select payload from quotebook_versions order by version",
        )
      ).rows;
    assert.equal((await history()).length, 2);
    await assert.rejects(
      db.exec("delete from quotebook_versions"),
      /permission denied/,
    );
    await assert.rejects(save(alice, 1), /Conflict/);
    await assert.rejects(
      db.exec("update notebooks set version=5"),
      /permission denied/,
    );
    await assert.rejects(
      db.exec(`select public.take_ai_call('${alice}',100)`),
      /permission denied/,
    );
    await db.exec(
      `insert into storage.objects values('recordings','${alice}/example.webm')`,
    );
    await assert.rejects(
      db.exec(
        `insert into storage.objects values('recordings','${alice}/invalid.exe')`,
      ),
      /row-level security/,
    );
    await switchUser(bob);
    assert.deepEqual(await history(), []);
    await assert.rejects(save(alice, 2), /Invalid notebook/);
    assert.equal((await db.query("select * from notebooks")).rows.length, 0);
    assert.equal(
      (await db.query("select * from storage.objects")).rows.length,
      0,
    );
    await assert.rejects(
      db.exec(
        `insert into storage.objects values('recordings','${alice}/example.webm')`,
      ),
      /row-level security/,
    );
    await db.exec("delete from storage.objects");
    await db.exec("reset role");
    await db.exec(migration);
    await switchUser(alice);
    assert.equal(
      (await db.query("select * from storage.objects")).rows.length,
      1,
    );
    const row = (
      await db.query<{ payload: unknown }>("select payload from notebooks")
    ).rows[0];
    assert.equal(
      validate(row.payload, []).drafts.writing_1,
      data.drafts.writing_1,
    );
    // Second session reads the exact collection, changes it, then restores an earlier version.
    const synced = validate(row.payload, []);
    assert.deepEqual(synced.quotes, data.quotes);
    data.quotes.saved = {};
    await save(alice, 2);
    data.quotes = (await history())[1].payload;
    await save(alice, 3);
    assert.deepEqual(
      validate(
        (await db.query<{ payload: unknown }>("select payload from notebooks"))
          .rows[0].payload,
        [],
      ).quotes,
      synced.quotes,
    );
    const legacy = JSON.parse(JSON.stringify(data));
    delete legacy.quotes;
    await db.query("select public.save_notebook($1,4,$2)", [
      alice,
      JSON.stringify(legacy),
    ]);
    assert.deepEqual(
      (await db.query("select payload->'quotes' as q from notebooks")).rows[0],
      { q: synced.quotes },
    );
    for (let i = 5; i < 68; i++) {
      data.quotes.notes[qid] = { text: "version " + i, at: i };
      await save(alice, i);
    }
    assert.equal((await history()).length, 60);
    await db.exec("reset role;set role anon");
    await assert.rejects(
      db.query("select * from notebooks"),
      /permission denied/,
    );
    await assert.rejects(save(alice, 2), /permission denied/);
    await db.exec("reset role;set role service_role");
    for (const expected of [true, true, false]) {
      const row = await db.query<{ allowed: boolean }>(
        "select public.take_ai_call($1,2) as allowed",
        [alice],
      );
      assert.equal(row.rows[0].allowed, expected);
    }
  } finally {
    await db.close();
  }
});
