-- Newer Supabase projects do not grant table access by default. Signed-in people need it;
-- row-level security (previous migration) still limits each person to their own rows.
-- Visitors who are not signed in (anon) get nothing.
grant select, insert, update, delete on table public.user_data to authenticated;
