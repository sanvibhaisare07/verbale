import { authenticate, fail } from "../../../lib/admin";
export async function DELETE(r: Request) {
  const auth = await authenticate(r);
  if (!auth) return fail("Authentication required", 401);
  const { admin, user } = auth;
  if (
    !user.last_sign_in_at ||
    Date.now() - Date.parse(user.last_sign_in_at) > 300000
  )
    return fail("Sign in again", 403);
  const files = await admin.storage
    .from("recordings")
    .list(user.id, { limit: 1 });
  if (files.error || files.data?.length)
    return fail("Remove uploaded recordings first", 409);
  const { error } = await admin.auth.admin.deleteUser(user.id);
  return error
    ? fail("Could not delete account", 503)
    : Response.json({ ok: true });
}
