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
    await save(alice, 1);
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
