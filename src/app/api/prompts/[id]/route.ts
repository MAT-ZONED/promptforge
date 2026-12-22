import { z } from "zod";
import { PROMPT_COLUMNS, SIGNED_OUT, promptsFail, promptsJson, rowsToPrompts } from "@/lib/account/prompts-api";
import { UpdatePromptSchema } from "@/lib/account/schemas";
import { getSession } from "@/lib/account/session";
import { firstIssueMessage } from "@/lib/schemas";

const NOT_FOUND = "That prompt no longer exists.";

export async function PATCH(request: Request, { params }: RouteContext<"/api/prompts/[id]">) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return promptsFail(NOT_FOUND, 404);
  const session = await getSession();
  if (!session) return promptsFail(SIGNED_OUT, 401);
  const parsed = UpdatePromptSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return promptsFail(firstIssueMessage(parsed.error), 400);

  const { data, error } = await session.db.from("saved_prompts").update(parsed.data).eq("id", id.data).select(PROMPT_COLUMNS);
  if (error) {
    console.error("[api/prompts] update:", error.message);
    return promptsFail("We couldn't save your changes. Please try again.", 502);
  }
  return data.length ? promptsJson(rowsToPrompts(data)) : promptsFail(NOT_FOUND, 404);
}

export async function DELETE(_request: Request, { params }: RouteContext<"/api/prompts/[id]">) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return promptsFail(NOT_FOUND, 404);
  const session = await getSession();
  if (!session) return promptsFail(SIGNED_OUT, 401);
  const { error } = await session.db.from("saved_prompts").delete().eq("id", id.data);
  if (error) {
    console.error("[api/prompts] delete:", error.message);
    return promptsFail("We couldn't delete that. Please try again.", 502);
  }
  return promptsJson([]);
}
