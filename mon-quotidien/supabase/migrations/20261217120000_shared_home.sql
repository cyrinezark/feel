-- Feel: sharing the home with up to 2 people who live with you (spec 030).
-- Shared: the grocery list and pantry ('food.pantry.v1') and the chores ('home.v1').
-- Nothing else, and never health data. Joining needs a code the owner gives in person;
-- every table is closed to non-members by row-level security.

create table public.shares (
  id uuid primary key default gen_random_uuid(),
  -- Kept when the person who started it deletes their account: the others keep sharing.
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.share_members (
  share_id uuid not null references public.shares (id) on delete cascade,
  -- One shared home per person.
  user_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  joined_at timestamptz not null default now(),
  primary key (share_id, user_id)
);

create table public.share_invites (
  code text primary key check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  share_id uuid not null references public.shares (id) on delete cascade,
  created_by uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null
);

create table public.shared_data (
  share_id uuid not null references public.shares (id) on delete cascade,
  key text not null check (key in ('food.pantry.v1', 'home.v1')),
  value jsonb not null,
  updated_at timestamptz not null,
  updated_by uuid default auth.uid() references auth.users (id) on delete set null,
  primary key (share_id, key)
);

-- The shared home of the signed-in person, or null.
create or replace function public.my_share()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select share_id from public.share_members where user_id = auth.uid()
$$;

revoke all on function public.my_share() from public, anon;
grant execute on function public.my_share() to authenticated;

alter table public.shares enable row level security;
alter table public.share_members enable row level security;
alter table public.share_invites enable row level security;
alter table public.shared_data enable row level security;

create policy "Members see their share" on public.shares
  for select to authenticated using (id = (select public.my_share()));

create policy "Members see each other" on public.share_members
  for select to authenticated using (share_id = (select public.my_share()));

-- Invites: no policy at all, so only the functions below can read or write them.

create policy "Members read shared data" on public.shared_data
  for select to authenticated using (share_id = (select public.my_share()));

create policy "Members add shared data" on public.shared_data
  for insert to authenticated with check (share_id = (select public.my_share()));

create policy "Members change shared data" on public.shared_data
  for update to authenticated
  using (share_id = (select public.my_share()))
  with check (share_id = (select public.my_share()));

grant select on table public.shares, public.share_members to authenticated;
grant select, insert, update on table public.shared_data to authenticated;

-- A new code for someone to join (8 characters, no look-alikes such as 0/O or 1/I),
-- valid 48 hours. Starts the shared home if there is none yet. One live code at a time.
create or replace function public.create_share_invite(my_name text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  sid uuid;
  people int;
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea;
  new_code text := '';
begin
  if me is null then
    raise exception 'not_signed_in';
  end if;
  sid := public.my_share();
  if sid is null then
    insert into public.shares default values returning id into sid;
    insert into public.share_members (share_id, user_id, name)
      values (sid, me, left(coalesce(nullif(trim(my_name), ''), 'Me'), 40));
  end if;
  select count(*) into people from public.share_members where share_id = sid;
  if people >= 3 then
    raise exception 'share_full';
  end if;
  delete from public.share_invites where share_id = sid or expires_at < now();
  -- 32 letters: each random byte modulo 32 is unbiased.
  bytes := extensions.gen_random_bytes(8);
  for i in 0..7 loop
    new_code := new_code || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
  end loop;
  insert into public.share_invites (code, share_id, created_by, expires_at)
    values (new_code, sid, me, now() + interval '48 hours');
  return new_code;
end;
$$;

-- Joins with a code. A code works once.
create or replace function public.join_share(invite text, my_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  sid uuid;
  people int;
begin
  if me is null then
    raise exception 'not_signed_in';
  end if;
  if public.my_share() is not null then
    raise exception 'already_shared';
  end if;
  select share_id into sid from public.share_invites
    where code = upper(trim(invite)) and expires_at > now();
  if sid is null then
    raise exception 'bad_code';
  end if;
  select count(*) into people from public.share_members where share_id = sid;
  if people >= 3 then
    raise exception 'share_full';
  end if;
  insert into public.share_members (share_id, user_id, name)
    values (sid, me, left(coalesce(nullif(trim(my_name), ''), 'Me'), 40));
  delete from public.share_invites where code = upper(trim(invite));
  return sid;
end;
$$;

-- Leaves the shared home. The last person to leave deletes it and its data.
create or replace function public.leave_share()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_signed_in';
  end if;
  delete from public.share_members where user_id = me;
end;
$$;

-- The last person to go (by leaving or by deleting their account) takes the shared home
-- and its data with them.
create or replace function public.drop_empty_share()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.share_members where share_id = old.share_id) then
    delete from public.shares where id = old.share_id;
  end if;
  return old;
end;
$$;

revoke all on function public.drop_empty_share() from public, anon, authenticated;

create trigger drop_empty_share
  after delete on public.share_members
  for each row execute function public.drop_empty_share();

revoke all on function public.create_share_invite(text) from public, anon;
revoke all on function public.join_share(text, text) from public, anon;
revoke all on function public.leave_share() from public, anon;
grant execute on function public.create_share_invite(text) to authenticated;
grant execute on function public.join_share(text, text) to authenticated;
grant execute on function public.leave_share() to authenticated;

-- Live updates: when someone ticks a grocery, the others see it at once.
alter publication supabase_realtime add table public.shared_data;
