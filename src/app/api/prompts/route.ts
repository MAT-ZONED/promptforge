import { PROMPT_COLUMNS, SIGNED_OUT, promptsFail, promptsJson, rowsToPrompts } from "@/lib/account/prompts-api";
import { AddPromptsSchema } from "@/lib/account/schemas";
import { getSession } from "@/lib/account/session";
import { firstIssueMessage } from "@/lib/schemas";

export async function GET() {
  const session = await getSession();
  if (!session) return promptsFail(SIGNED_OUT, 401);
  const { data, error } = await session.db.from("saved_prompts").select(PROMPT_COLUMNS).order("created_at", { ascending: false });
  if (error) {
    console.error("[api/prompts] list:", error.message);
    return promptsFail("We couldn't load your prompts. Please try again.", 502);
  }
  return promptsJson(rowsToPrompts(data));
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return promptsFail(SIGNED_OUT, 401);
  const parsed = AddPromptsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return promptsFail(firstIssueMessage(parsed.error), 400);

  const rows = parsed.data.prompts.map(({ createdAt, ...p }) => ({ ...p, created_at: createdAt ?? new Date().toISOString() }));
  const { data, error } = await session.db.from("saved_prompts").insert(rows).select(PROMPT_COLUMNS);
  if (error) {
    if (error.message.includes("prompt_limit")) return promptsFail("Your library is full (500 prompts). Delete some to make room.", 409);
    console.error("[api/prompts] add:", error.message);
    return promptsFail("We couldn't save that. Please try again.", 502);
  }
  return promptsJson(rowsToPrompts(data));
}
