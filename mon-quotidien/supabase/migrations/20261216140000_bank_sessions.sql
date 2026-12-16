-- Bank connections through Enable Banking (spec 016). One row per bank a person linked.
-- Only ids and dates: balances and transactions are never stored on the server.

create table public.bank_sessions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  session_id text not null check (char_length(session_id) between 1 and 100),
  bank text not null check (char_length(bank) between 1 and 100),
  country text not null check (char_length(country) = 2),
  account_uids text[] not null default '{}',
  valid_until timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (user_id, session_id)
);

alter table public.bank_sessions enable row level security;

create policy "Read own bank sessions" on public.bank_sessions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own bank sessions" on public.bank_sessions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Delete own bank sessions" on public.bank_sessions
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, delete on table public.bank_sessions to authenticated;
