-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- It creates the table that keeps each student's practice sessions,
-- and the functions that enforce the daily limit (so the AI bill stays small).

create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scenario_id text not null,
  turns int not null default 0,      -- how many sentences the student sent
  extras int not null default 0,     -- help / translate requests
  feedback jsonb,                    -- the gentle report at the end
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists practice_sessions_user_created
  on public.practice_sessions (user_id, created_at desc);

alter table public.practice_sessions enable row level security;

-- Students can only read their own sessions. They cannot write directly:
-- all writes go through the functions below, which check the limits.
drop policy if exists "read own sessions" on public.practice_sessions;
create policy "read own sessions" on public.practice_sessions
  for select using (auth.uid() = user_id);

-- Start a session, unless today's limit is reached. Returns the new session id.
create or replace function public.start_session(p_scenario text, p_daily_limit int)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_count int;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select count(*) into v_count from practice_sessions
   where user_id = auth.uid()
     and created_at >= (date_trunc('day', now() at time zone 'Asia/Hebron') at time zone 'Asia/Hebron');
  if v_count >= p_daily_limit then raise exception 'daily_limit'; end if;
  insert into practice_sessions (user_id, scenario_id) values (auth.uid(), p_scenario) returning id into v_id;
  return v_id;
end $$;

-- Count one use inside a session. p_kind = 'turn' or 'extra'.
-- Returns false when the session is over its limit, finished, or not yours.
create or replace function public.use_session(p_id uuid, p_kind text, p_max int)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_ok boolean;
begin
  if p_kind = 'turn' then
    update practice_sessions set turns = turns + 1
     where id = p_id and user_id = auth.uid() and finished_at is null and turns < p_max
     returning true into v_ok;
  else
    update practice_sessions set extras = extras + 1
     where id = p_id and user_id = auth.uid() and finished_at is null and extras < p_max
     returning true into v_ok;
  end if;
  return coalesce(v_ok, false);
end $$;

-- Finish a session and keep its feedback. Returns false if already finished.
create or replace function public.finish_session(p_id uuid, p_feedback jsonb)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_ok boolean;
begin
  update practice_sessions set finished_at = now(), feedback = p_feedback
   where id = p_id and user_id = auth.uid() and finished_at is null
   returning true into v_ok;
  return coalesce(v_ok, false);
end $$;

revoke all on function public.start_session(text, int) from public, anon;
revoke all on function public.use_session(uuid, text, int) from public, anon;
revoke all on function public.finish_session(uuid, jsonb) from public, anon;
grant execute on function public.start_session(text, int) to authenticated;
grant execute on function public.use_session(uuid, text, int) to authenticated;
grant execute on function public.finish_session(uuid, jsonb) to authenticated;
