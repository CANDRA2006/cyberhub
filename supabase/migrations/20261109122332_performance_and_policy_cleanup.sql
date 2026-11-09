-- Keep the existing public read behavior for social posts and profiles, but
-- scope every write path to the signed-in owner. This also removes duplicate
-- permissive policies that were reported by the Supabase performance advisor.

-- Foreign-key indexes speed up joins/deletes and the duplicate profiles index
-- is redundant with the primary-key index.
create index if not exists posts_user_id_idx on public.posts (user_id);
create index if not exists ctf_teams_leader_id_idx on public.ctf_teams (leader_id);
drop index if exists public.profiles_id_unique_idx;

-- Public SELECT policies already cover username availability checks; anon is
-- still restricted to the username column by table grants.
drop policy if exists "Public can check usernames" on public.profiles;
drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

drop policy if exists "Authenticated users can create CTF team" on public.ctf_teams;
drop policy if exists "Leaders can update/delete own CTF team" on public.ctf_teams;
create policy "Authenticated users can create CTF team"
  on public.ctf_teams for insert to authenticated
  with check ((select auth.uid()) = leader_id);
create policy "Leaders can update own CTF team"
  on public.ctf_teams for update to authenticated
  using ((select auth.uid()) = leader_id)
  with check ((select auth.uid()) = leader_id);
create policy "Leaders can delete own CTF team"
  on public.ctf_teams for delete to authenticated
  using ((select auth.uid()) = leader_id);

drop policy if exists "Authenticated users can create posts" on public.posts;
drop policy if exists "Users can update own posts" on public.posts;
drop policy if exists "Users can delete own posts" on public.posts;
create policy "Authenticated users can create posts"
  on public.posts for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update own posts"
  on public.posts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete own posts"
  on public.posts for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Roadmap progress upsert by owner" on public.user_roadmap_progress;
drop policy if exists "Roadmap progress viewable by owner" on public.user_roadmap_progress;
create policy "Roadmap progress viewable by owner"
  on public.user_roadmap_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Roadmap progress insert by owner"
  on public.user_roadmap_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Roadmap progress update by owner"
  on public.user_roadmap_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Roadmap progress delete by owner"
  on public.user_roadmap_progress for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Normalize owner predicates on profile writes for a stable per-query auth
-- lookup and explicit ownership checks before and after updates.
drop policy if exists "Users can create their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
