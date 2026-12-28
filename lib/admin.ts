import { createClient } from "@supabase/supabase-js";
export async function authenticate(r: Request) {
  const token = r.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!token || !url || !secret) return;
  const admin = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await admin.auth.getUser(token);
  if (!error && data.user) return { admin, user: data.user };
}
export const fail = (error: string, status: number) =>
  Response.json({ error }, { status });
