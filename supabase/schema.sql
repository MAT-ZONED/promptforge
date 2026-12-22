-- PromptForge accounts: run once in Supabase > SQL Editor. Safe to run again.
--
-- Signed-in people can read their own trial count but never change it.
-- Only the site's server (secret key) can claim or refund an AI prompt.

create table if not exists public.saved_prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  prompt text not null check (char_length(prompt) between 1 and 40000),
  tags text[] not null default '{}' check (coalesce(array_length(tags, 1), 0) <= 10),
  source text not null check (source in ('improver', 'builder')),
  created_at timestamptz not null default now()
);
create index if not exists saved_prompts_user_created on public.saved_prompts (user_id, created_at desc);

create table if not exists public.ai_usage (
  user_id uuid primary key references auth.users (id) on delete cascade,
  used integer not null default 0 check (used >= 0)
);

-- One row per UTC day, for the whole site. Caps what the AI can cost in a day.
create table if not exists public.ai_daily (
  day date primary key,
  used integer not null default 0
);

-- People who pressed "Get more prompts".
create table if not exists public.upgrade_interest (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.saved_prompts enable row level security;
alter table public.ai_usage enable row level security;
alter table public.ai_daily enable row level security;
alter table public.upgrade_interest enable row level security;

revoke all on public.saved_prompts, public.ai_usage, public.ai_daily, public.upgrade_interest from anon, authenticated;
grant select, insert, delete on public.saved_prompts to authenticated;
grant update (title, tags) on public.saved_prompts to authenticated;
grant select on public.ai_usage to authenticated;
grant select, insert on public.upgrade_interest to authenticated;
grant select, insert, update, delete on public.saved_prompts, public.ai_usage, public.ai_daily, public.upgrade_interest to service_role;

drop policy if exists "own prompts" on public.saved_prompts;
create policy "own prompts" on public.saved_prompts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "read own usage" on public.ai_usage;
create policy "read own usage" on public.ai_usage for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "read own interest" on public.upgrade_interest;
create policy "read own interest" on public.upgrade_interest for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "add own interest" on public.upgrade_interest;
create policy "add own interest" on public.upgrade_interest for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- At most 500 saved prompts each, so one account can't fill the free database.
create or replace function public.check_prompt_limit() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.saved_prompts where user_id = new.user_id) >= 500 then
    raise exception 'prompt_limit';
  end if;
  return new;
end $$;
drop trigger if exists saved_prompts_limit on public.saved_prompts;
create trigger saved_prompts_limit before insert on public.saved_prompts
  for each row execute function public.check_prompt_limit();

-- Takes one AI prompt from a person's trial. Returns 'ok', 'trial_used' or 'daily_limit'.
-- The row lock means two clicks at once can't both use the last prompt.
create or replace function public.claim_ai_prompt(p_user uuid, p_trial_limit integer, p_daily_limit integer) returns text
language plpgsql set search_path = '' as $$
declare
  v_used integer;
begin
  insert into public.ai_usage (user_id) values (p_user) on conflict (user_id) do nothing;
  select used into v_used from public.ai_usage where user_id = p_user for update;
  if v_used >= p_trial_limit then
    return 'trial_used';
  end if;
  if p_daily_limit < 1 then
    return 'daily_limit';
  end if;

  insert into public.ai_daily as d (day, used) values ((now() at time zone 'utc')::date, 1)
    on conflict (day) do update set used = d.used + 1 where d.used < p_daily_limit;
  if not found then
    return 'daily_limit';
  end if;

  update public.ai_usage set used = used + 1 where user_id = p_user;
  return 'ok';
end $$;

-- Gives a prompt back when the AI failed. The daily count stays, because a failed call may still have cost money.
create or replace function public.refund_ai_prompt(p_user uuid) returns void
language sql set search_path = '' as $$
  update public.ai_usage set used = greatest(used - 1, 0) where user_id = p_user;
$$;

revoke execute on function public.claim_ai_prompt(uuid, integer, integer) from public, anon, authenticated;
revoke execute on function public.refund_ai_prompt(uuid) from public, anon, authenticated;
grant execute on function public.claim_ai_prompt(uuid, integer, integer) to service_role;
grant execute on function public.refund_ai_prompt(uuid) to service_role;
