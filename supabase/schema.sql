create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  streak_count integer not null default 0,
  last_completed_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_puzzles (
  date_key date primary key,
  puzzle jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.puzzle_runs (
  user_id uuid not null references auth.users(id) on delete cascade,
  date_key date not null references public.daily_puzzles(date_key) on delete cascade,
  time_ms integer not null check (time_ms > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, date_key)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists puzzle_runs_updated_at on public.puzzle_runs;
create trigger puzzle_runs_updated_at
before update on public.puzzle_runs
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.daily_puzzles enable row level security;
alter table public.puzzle_runs enable row level security;

drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read"
on public.profiles for select
using (true);

drop policy if exists "profiles_owner_write" on public.profiles;
create policy "profiles_owner_write"
on public.profiles for all
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "daily_puzzles_public_read" on public.daily_puzzles;
create policy "daily_puzzles_public_read"
on public.daily_puzzles for select
using (true);

drop policy if exists "daily_puzzles_service_insert" on public.daily_puzzles;
create policy "daily_puzzles_service_insert"
on public.daily_puzzles for insert
with check (auth.role() = 'service_role');

drop policy if exists "daily_puzzles_service_update" on public.daily_puzzles;
create policy "daily_puzzles_service_update"
on public.daily_puzzles for update
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "runs_public_read" on public.puzzle_runs;
create policy "runs_public_read"
on public.puzzle_runs for select
using (true);

drop policy if exists "runs_owner_insert" on public.puzzle_runs;
create policy "runs_owner_insert"
on public.puzzle_runs for insert
with check (auth.uid() = user_id);

drop policy if exists "runs_owner_update" on public.puzzle_runs;
create policy "runs_owner_update"
on public.puzzle_runs for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
