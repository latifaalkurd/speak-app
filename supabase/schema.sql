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

-- =====================================================================
-- Teachers and classes (added for the textbook units).
-- Safe to run again on an existing project: it only adds what's missing.
-- A teacher (signed in with email) creates a class and gets a short code.
-- Students join with the code; the teacher sees their practice and can
-- pick the unit the class should practice now.
-- =====================================================================

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  grade int not null check (grade in (10, 11, 12)),
  assigned_unit int,                    -- the unit the teacher wants practiced now
  created_at timestamptz not null default now()
);

create table if not exists public.class_members (
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);

alter table public.classes enable row level security;
alter table public.class_members enable row level security;

-- Helpers (security definer, so the two policies below don't loop into each other).
create or replace function public.is_class_member(p_class uuid) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from class_members where class_id = p_class and user_id = auth.uid());
$$;
create or replace function public.is_class_teacher(p_class uuid) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from classes where id = p_class and teacher_id = auth.uid());
$$;

-- Teachers read their own classes; students read the classes they joined.
drop policy if exists "read my classes" on public.classes;
create policy "read my classes" on public.classes for select using (
  teacher_id = auth.uid() or public.is_class_member(id)
);

drop policy if exists "read class members" on public.class_members;
create policy "read class members" on public.class_members for select using (
  user_id = auth.uid() or public.is_class_teacher(class_id)
);

-- Create a class. Only for teachers signed in with email (not quick accounts).
create or replace function public.create_class(p_name text, p_grade int)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_code text;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'need_email'; end if;
  if (select count(*) from classes where teacher_id = auth.uid()) >= 30 then raise exception 'too_many_classes'; end if;
  loop
    -- 6 letters/digits without look-alikes (0/O, 1/I).
    v_code := (select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
               from generate_series(1, 6));
    exit when not exists (select 1 from classes where code = v_code);
  end loop;
  insert into classes (code, teacher_id, name, grade)
  values (v_code, auth.uid(), left(trim(p_name), 60), p_grade);
  return v_code;
end $$;

-- Join a class with its code. Returns the class name.
create or replace function public.join_class(p_code text, p_name text)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_class classes;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into v_class from classes where code = upper(trim(p_code));
  if v_class.id is null then raise exception 'bad_code'; end if;
  insert into class_members (class_id, user_id, display_name)
  values (v_class.id, auth.uid(), left(trim(p_name), 40))
  on conflict (class_id, user_id) do update set display_name = excluded.display_name;
  return v_class.name;
end $$;

-- Teacher picks the unit the class should practice (null = none).
create or replace function public.set_class_unit(p_class uuid, p_unit int)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_ok boolean;
begin
  update classes set assigned_unit = p_unit
   where id = p_class and teacher_id = auth.uid()
   returning true into v_ok;
  return coalesce(v_ok, false);
end $$;

-- Teacher's view of the class: every finished session of every student.
create or replace function public.class_report(p_class uuid)
returns table (user_id uuid, display_name text, scenario_id text, turns int, used_words int, finished_at timestamptz)
language sql security definer set search_path = public stable as $$
  select m.user_id, m.display_name, s.scenario_id, s.turns,
         coalesce(jsonb_array_length(case when jsonb_typeof(s.feedback -> 'used') = 'array' then s.feedback -> 'used' end), 0),
         s.finished_at
    from class_members m
    join classes c on c.id = m.class_id and c.teacher_id = auth.uid()
    left join practice_sessions s on s.user_id = m.user_id and s.finished_at is not null
   where m.class_id = p_class
   order by m.display_name, s.finished_at desc;
$$;

revoke all on function public.create_class(text, int) from public, anon;
revoke all on function public.join_class(text, text) from public, anon;
revoke all on function public.set_class_unit(uuid, int) from public, anon;
revoke all on function public.class_report(uuid) from public, anon;
grant execute on function public.create_class(text, int) to authenticated;
grant execute on function public.join_class(text, text) to authenticated;
grant execute on function public.set_class_unit(uuid, int) to authenticated;
grant execute on function public.class_report(uuid) to authenticated;
