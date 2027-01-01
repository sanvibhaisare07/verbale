import { createClient } from "@supabase/supabase-js";
import { readFile, writeFile, realpath } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { z } from "zod";
import { archiveQuotes, openArchive } from "../lib/quoteArchive";

async function main() {
  const key = Buffer.from(
    z
      .string()
      .regex(/^[a-f0-9]{64}$/i)
      .parse(process.env.QUOTE_ARCHIVE_KEY),
    "hex",
  );
  const [, , mode, owner, file, out] = process.argv;
  const outside = async (path: string) => {
    const root = await realpath(resolve("."));
    if ((path + sep).toLowerCase().startsWith((root + sep).toLowerCase()))
      throw Error();
  };
  if (mode === "recover") {
    const r = openArchive(key, z.uuid().parse(owner), await readFile(file));
    await outside(resolve(out));
    await writeFile(out, JSON.stringify({ quotations: [], quotes: r.quotes }), {
      mode: 0o600,
      flag: "wx",
    });
    console.log("Verified recovery export created.");
    return;
  }
  if (mode !== "save") throw Error();
  const root = await realpath(
    z.string().min(1).parse(process.env.QUOTE_ARCHIVE_DIR),
  );
  await outside(root);
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  let cursor = "",
    count = 0,
    failed = 0;
  for (;;) {
    let request = admin
      .from("notebooks")
      .select("owner,version,quotes:payload->quotes")
      .order("owner")
      .limit(100);
    if (cursor) request = request.gt("owner", cursor);
    const { data, error } = await request;
    if (error) throw error;
    if (!data.length) break;
    for (const row of data) {
      cursor = row.owner;
      if (!row.quotes) continue;
      try {
        await archiveQuotes(root, key, cursor, row.version, row.quotes);
        count++;
      } catch {
        failed++;
      }
    }
  }
  console.log("Verified Quotebook archives:", count, "failures:", failed);
  if (failed) process.exitCode = 1;
}
main().catch(() => {
  console.error(
    "Archive operation failed. Check credentials, mount, available space, edition and key.",
  );
  process.exitCode = 1;
});
