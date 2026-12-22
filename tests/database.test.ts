import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

/** Runs supabase/schema.sql on a real Postgres engine, with Supabase's roles and its permissive default grants. */
const ANA = "00000000-0000-4000-8000-00000000000a";
const BEN = "00000000-0000-4000-8000-00000000000b";
const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
let db: PGlite;

type Role = "anon" | "authenticated" | "service_role";

async function as<T>(role: Role, user: string | null, sql: string, params: unknown[] = []): Promise<T[]> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${role}`);
    return (await tx.query<T>(sql, params)).rows;
  });
}

async function claim(user: string, trial = 5, daily = 200) {
  const [row] = await as<{ r: string }>("service_role", null, "select public.claim_ai_prompt($1, $2, $3) as r", [user, trial, daily]);
  return row.r;
}

async function used(user: string) {
  const [row] = await as<{ used: number }>("service_role", null, "select used from public.ai_usage where user_id = $1", [user]);
  return row?.used ?? 0;
}

const addPrompt = (user: string, owner = user) =>
  as("authenticated", user, "insert into public.saved_prompts (user_id, title, prompt, source) values ($1, 'T', 'P', 'improver')", [owner]);

beforeAll(async () => {
  db = await PGlite.create();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  `);
  await db.exec(schema);
  await db.exec(schema); // must be safe to run twice
}, 30_000);

beforeEach(async () => {
  await db.exec("delete from auth.users; delete from public.ai_daily;");
  await db.query("insert into auth.users values ($1), ($2)", [ANA, BEN]);
});

describe("AI trial", () => {
  it("gives each person 5 prompts, then stops", async () => {
    for (let i = 0; i < 5; i++) expect(await claim(ANA)).toBe("ok");
    expect(await claim(ANA)).toBe("trial_used");
    expect(await used(ANA)).toBe(5);
    expect(await claim(BEN)).toBe("ok");
  });

  it("stops the whole site at the daily limit without charging the person", async () => {
    expect(await claim(ANA, 5, 1)).toBe("ok");
    expect(await claim(BEN, 5, 1)).toBe("daily_limit");
    expect(await used(BEN)).toBe(0);
    expect(await claim(BEN, 5, 0)).toBe("daily_limit");
  });

  it("refunds a failed prompt, never below zero, and keeps the daily count", async () => {
    await claim(ANA);
    for (let i = 0; i < 2; i++) await as("service_role", null, "select public.refund_ai_prompt($1)", [ANA]);
    expect(await used(ANA)).toBe(0);
    expect(await claim(BEN, 5, 1)).toBe("daily_limit");
  });

  it.each(["anon", "authenticated"] as const)("can't be changed by %s", async (role) => {
    await claim(ANA);
    for (const sql of [
      "update public.ai_usage set used = 0",
      "delete from public.ai_usage",
      "insert into public.ai_usage values (auth.uid(), 0)",
      "update public.ai_daily set used = 0",
      "select * from public.ai_daily",
      `select public.refund_ai_prompt('${ANA}')`,
      `select public.claim_ai_prompt('${ANA}', 999, 999)`,
    ]) {
      await expect(as(role, ANA, sql), sql).rejects.toThrow(/permission denied/);
    }
    expect(await used(ANA)).toBe(1);
  });

  it("lets people read only their own count", async () => {
    await claim(ANA);
    await claim(BEN);
    expect(await as("authenticated", ANA, "select user_id, used from public.ai_usage")).toEqual([{ user_id: ANA, used: 1 }]);
  });
});

describe("saved prompts", () => {
  it("are private to their owner", async () => {
    await addPrompt(ANA);
    expect(await as("authenticated", ANA, "select id from public.saved_prompts")).toHaveLength(1);
    expect(await as("authenticated", BEN, "select id from public.saved_prompts")).toHaveLength(0);
    expect(await as("authenticated", BEN, "update public.saved_prompts set title = 'x' returning id")).toHaveLength(0);
    expect(await as("authenticated", BEN, "delete from public.saved_prompts returning id")).toHaveLength(0);
    await expect(as("anon", null, "select * from public.saved_prompts")).rejects.toThrow(/permission denied/);
  });

  it("can't be added to, or moved into, someone else's account", async () => {
    await expect(addPrompt(ANA, BEN)).rejects.toThrow(/row-level security/);
    await addPrompt(ANA);
    await expect(as("authenticated", ANA, "update public.saved_prompts set user_id = $1", [BEN])).rejects.toThrow(/permission denied/);
  });

  it("stop at 500, even in one big insert", async () => {
    const add = "insert into public.saved_prompts (title, prompt, source) select 'T', 'P', 'improver' from generate_series(1, $1::int)";
    await expect(as("authenticated", ANA, add, [501])).rejects.toThrow(/prompt_limit/);
    await as("authenticated", ANA, add, [500]);
    await expect(addPrompt(ANA)).rejects.toThrow(/prompt_limit/);
    await addPrompt(BEN);
  });

  it("are deleted with the account", async () => {
    await addPrompt(ANA);
    await claim(ANA);
    await db.query("delete from auth.users where id = $1", [ANA]);
    expect((await db.query("select 1 from public.saved_prompts union all select 1 from public.ai_usage")).rows).toHaveLength(0);
  });
});
