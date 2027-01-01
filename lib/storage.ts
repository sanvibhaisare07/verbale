import { mergeQuotes } from "./quotes";
import { get, set, update } from "idb-keyval";
import { createClient } from "@supabase/supabase-js";
import { Data, fresh, validate, Item, uid } from "./model";
export const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const cloud = url && key ? createClient(url, key) : null;
export const local = "guest";
export type Snapshot = {
  data: Data;
  revision: number;
  dirty: boolean;
  token: string;
};
export const storageKey = (user: string) => "verbale:2:" + user;
export async function read(user: string, items: Item[]): Promise<Snapshot> {
  const cached: Snapshot | undefined = await get(storageKey(user));
  if (cached) return { ...cached, data: validate(cached.data, items) };
  return { data: fresh(), revision: 0, dirty: false, token: "" };
}
export async function write(user: string, previous: string, value: Snapshot) {
  let stale = false;
  await update<Snapshot>(storageKey(user), (old) => {
    if ((old?.token || "") !== previous) {
      stale = true;
      return old!;
    }
    return value;
  });
  if (stale) {
    await set("recovery:" + user, value.data);
    throw Error(
      "Another tab has saved changes. Reload and use Backup to recover this tab’s edits.",
    );
  }
}
export function download(name: string, value: unknown) {
  const blob =
    value instanceof Blob
      ? value
      : new Blob([JSON.stringify(value, null, 2)], {
          type: "application/json",
        });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "verbale-" + name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function merge(current: Data, other: Data) {
  const result = structuredClone(current);
  for (const [k, v] of Object.entries(other.drafts)) {
    if (result.drafts[k] && result.drafts[k] !== v) {
      if (v) result.drafts[k + "_copy_" + uid()] = v;
    } else result.drafts[k] = v;
  }
  for (const [k, v] of Object.entries(other.sessions)) {
    const s = result.sessions[k];
    if (
      !s ||
      s.attempts.every(
        (a, i) => JSON.stringify(a) === JSON.stringify(v.attempts[i]),
      )
    )
      result.sessions[k] = v;
    else if (
      !v.attempts.every(
        (a, i) => JSON.stringify(a) === JSON.stringify(s.attempts[i]),
      )
    ) {
      const id = uid();
      result.sessions[id] = { ...v, id };
    }
  }
  for (const [k, v] of Object.entries(other.memory)) {
    const m = result.memory[k];
    result.memory[k] = !m
      ? v
      : {
          ...((v.last || v.first) > (m.last || m.first) ? v : m),
          first: Math.min(m.first, v.first),
          studied: m.studied || v.studied,
          uses: [...new Set([...m.uses, ...v.uses])],
        };
  }
  for (const [k, v] of Object.entries(other.work))
    if (!result.work[k]?.feedback) result.work[k] = v;
  for (const k of ["entries", "flags", "activity", "audio"] as const)
    Object.assign(result[k], { ...other[k], ...current[k] });
  result.exports = [...new Set([...result.exports, ...other.exports])];
  result.quotes=mergeQuotes(current.quotes,other.quotes);
  result.started = Math.min(current.started, other.started);
  return result;
}
export async function remote(user: string, revision: number, items: Item[]) {
  const { data, error } = await cloud!
    .from("notebooks")
    .select("version,payload")
    .eq("owner", user)
    .gt("version", revision)
    .maybeSingle();
  if (error) throw error;
  return data
    ? { revision: data.version as number, data: validate(data.payload, items) }
    : null;
}
export async function publish(user: string, s: Snapshot) {
  const { data, error } = await cloud!.rpc("save_notebook", {
    subject: user,
    expected: s.revision,
    body: s.data,
  });
  if (error || !data) throw Error("Cloud version changed or save failed");
  return Number(data);
}
export async function token() {
  return (await cloud?.auth.getSession())?.data.session?.access_token;
}
