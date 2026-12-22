import { PRIVATE_HEADERS, getSession } from "@/lib/account/session";

/** Records that a signed-in person would like more AI prompts than the trial gives. */
export async function POST() {
  const session = await getSession();
  if (!session) return Response.json({ ok: false }, { status: 401, headers: PRIVATE_HEADERS });
  const { error } = await session.db.from("upgrade_interest").upsert({ user_id: session.user.id }, { ignoreDuplicates: true });
  if (error) console.error("[api/upgrade-interest]", error.message);
  return Response.json({ ok: !error }, { status: error ? 502 : 200, headers: PRIVATE_HEADERS });
}
