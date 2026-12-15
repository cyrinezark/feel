-- Feel: each person's saved settings (budget, reminders, language...), one row per key.
-- Health data is NOT stored here yet; it will be encrypted on the phone first (ADR 0008).

create table public.user_data (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null check (char_length(key) between 1 and 100),
  value jsonb not null,
  updated_at timestamptz not null,
  primary key (user_id, key)
);

-- Row-level security: a person can only ever see and change their own rows.
alter table public.user_data enable row level security;

create policy "Read own data" on public.user_data
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Add own data" on public.user_data
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Change own data" on public.user_data
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Delete own data" on public.user_data
  for delete to authenticated using ((select auth.uid()) = user_id);
