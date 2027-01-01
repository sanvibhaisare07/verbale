// Server runner only. Never import this module from a browser entry point.
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";
import {
  mkdir,
  readFile,
  readdir,
  rename,
  unlink,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { quoteSchema } from "./quotes";

const record = z.object({
  format: z.literal("verbale-quotebook-1"),
  owner: z.uuid(),
  revision: z.number().int().positive(),
  created: z.iso.datetime(),
  id: z.uuid(),
  complete: z.literal(true),
  quotes: quoteSchema,
  checksum: z.string().length(64),
});
const digest = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
const pattern = /^\d{4}-\d\d-\d\d_[a-f0-9-]{36}\.vqb$/;
export function openArchive(key: Buffer, owner: string, bytes: Buffer) {
  const decipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
  decipher.setAAD(Buffer.from(owner));
  decipher.setAuthTag(bytes.subarray(12, 28));
  const raw = Buffer.concat([
    decipher.update(bytes.subarray(28)),
    decipher.final(),
  ]);
  const r = record.parse(JSON.parse(raw.toString("utf8")));
  if (r.owner !== owner || digest(r.quotes) !== r.checksum)
    throw Error("Archive integrity check failed");
  return r;
}
export function obsolete(files: string[]) {
  // One point per UTC date, Monday week and calendar month. Periods may share a file.
  const days = new Set(),
    weeks = new Set(),
    months = new Set(),
    remove: string[] = [];
  for (const name of files
    .filter((n) => pattern.test(n))
    .sort()
    .reverse()) {
    const date = name.slice(0, 10),
      d = new Date(date);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const week = d.toISOString().slice(0, 10),
      month = date.slice(0, 7);
    if (
      (days.has(date) || days.size >= 30) &&
      (weeks.has(week) || weeks.size >= 12) &&
      (months.has(month) || months.size >= 12)
    )
      remove.push(name);
    days.add(date);
    weeks.add(week);
    months.add(month);
  }
  return remove;
}
export async function archiveQuotes(
  root: string,
  key: Buffer,
  owner: string,
  revision: number,
  value: unknown,
  now = new Date(),
) {
  const quotes = quoteSchema.parse(value);
  const r = record.parse({
    format: "verbale-quotebook-1",
    owner,
    revision,
    created: now.toISOString(),
    id: randomUUID(),
    complete: true,
    checksum: digest(quotes),
    quotes,
  });
  const folder = join(root, r.owner),
    date = r.created.slice(0, 10);
  await mkdir(folder, { recursive: true, mode: 0o700 });
  const files = await readdir(folder);
  const sameDay = files.filter((n) => pattern.test(n) && n.startsWith(date));
  for (const file of sameDay) {
    try {
      const previous = openArchive(
        key,
        owner,
        await readFile(join(folder, file)),
      );
      if (previous.created.startsWith(date)) return previous.id;
    } catch {
      /* Keep damaged points until a replacement verifies. */
    }
  }
  const finalName = date + "_" + r.id + ".vqb",
    path = join(folder, finalName);
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(owner));
  const payload = Buffer.concat([
    cipher.update(JSON.stringify(r)),
    cipher.final(),
  ]);
  await writeFile(
    path + ".part",
    Buffer.concat([iv, cipher.getAuthTag(), payload]),
    { flag: "wx", mode: 0o600 },
  );
  const verified = openArchive(key, owner, await readFile(path + ".part"));
  if (verified.id !== r.id) throw Error("Read-back failed");
  await rename(path + ".part", path);
  const previous = files.filter((n) => pattern.test(n) && !n.startsWith(date));
  // Do not prune a vault whose existing key or integrity is uncertain.
  const last = previous.sort().at(-1);
  if (last) openArchive(key, owner, await readFile(join(folder, last)));
  for (const f of obsolete([...previous, finalName]))
    await unlink(join(folder, f));
  return r.id;
}
