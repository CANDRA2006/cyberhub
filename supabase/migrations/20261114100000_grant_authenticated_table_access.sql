-- Supabase checks table privileges before evaluating row-level security.
-- These grants make the app's authenticated queries/writes available while
-- the existing owner-scoped RLS policies continue to control each row.
grant select, insert, update, delete on table public.posts to authenticated;
grant select, insert, update, delete on table public.ctf_teams to authenticated;
grant select, insert, update, delete on table public.user_roadmap_progress to authenticated;
