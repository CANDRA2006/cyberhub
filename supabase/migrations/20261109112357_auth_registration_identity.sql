-- Add the identity fields required by the registration flow. Existing profile
-- rows are retained and backfilled from Auth metadata where it is available.
alter table public.profiles
  add column if not exists full_name text not null default '',
  add column if not exists display_name text not null default '';

update public.profiles as p
set full_name = coalesce(nullif(p.full_name, ''), nullif(u.raw_user_meta_data ->> 'full_name', ''), nullif(p.username, ''), 'CyberHUB User'),
    display_name = coalesce(nullif(p.display_name, ''), nullif(u.raw_user_meta_data ->> 'display_name', ''), nullif(p.username, ''), nullif(p.full_name, ''), 'CyberHUB User')
from auth.users as u
where u.id = p.id
  and (p.full_name is null or p.full_name = '' or p.display_name is null or p.display_name = '');

-- The expression index enforces case-insensitive uniqueness atomically, even
-- when two signup requests race. If legacy usernames collide after folding,
-- PostgreSQL rejects this migration without deleting or merging user data.
create unique index if not exists profiles_username_normalized_unique_idx
  on public.profiles (lower(btrim(username)));

-- Usernames are public identity data. The anon role can read only that column;
-- profile email, bio, settings, and other columns remain protected by grants/RLS.
revoke all on public.profiles from public, anon;
grant select (username) on public.profiles to anon;
grant select, insert, update on public.profiles to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and policyname = 'Public can check usernames'
  ) then
    create policy "Public can check usernames"
      on public.profiles for select
      to anon
      using (true);
  end if;
end;
$$;

create or replace function public.is_username_available(requested_username text)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select lower(btrim(coalesce(requested_username, ''))) ~ '^[a-z0-9_]{3,24}$'
    and lower(btrim(coalesce(requested_username, ''))) <> all(array[
      'admin', 'administrator', 'api', 'auth', 'cyberhub', 'explore', 'help',
      'login', 'messages', 'moderator', 'notifications', 'null', 'profile',
      'register', 'root', 'security', 'settings', 'support', 'system', 'undefined'
    ]::text[])
    and not exists (
      select 1
      from public.profiles as p
      where lower(btrim(p.username)) = lower(btrim(coalesce(requested_username, '')))
    );
$$;

revoke all on function public.is_username_available(text) from public, anon, authenticated;
grant execute on function public.is_username_available(text) to anon;

create or replace function public.validate_profile_identity()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.username := lower(btrim(coalesce(new.username, '')));
  if new.username !~ '^[a-z0-9_]{3,24}$'
     or new.username = any(array[
       'admin', 'administrator', 'api', 'auth', 'cyberhub', 'explore', 'help',
       'login', 'messages', 'moderator', 'notifications', 'null', 'profile',
       'register', 'root', 'security', 'settings', 'support', 'system', 'undefined'
     ]::text[]) then
    raise exception using errcode = '23514', message = 'Invalid username';
  end if;

  new.full_name := regexp_replace(btrim(coalesce(new.full_name, '')), '\s+', ' ', 'g');
  new.display_name := regexp_replace(btrim(coalesce(new.display_name, '')), '\s+', ' ', 'g');
  if new.full_name !~ '^[[:alpha:]]+( [[:alpha:]]+)*$'
     or new.display_name !~ '^[[:alpha:]]+( [[:alpha:]]+)*$' then
    raise exception using errcode = '23514', message = 'Invalid profile name';
  end if;
  return new;
end;
$$;

create or replace trigger validate_profile_identity_before_write
  before insert or update of username, full_name, display_name on public.profiles
  for each row execute function public.validate_profile_identity();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_username text;
  new_username text;
  new_full_name text;
  new_display_name text;
begin
  raw_username := nullif(btrim(new.raw_user_meta_data ->> 'username'), '');
  if raw_username is null then
    new_username := left(lower(regexp_replace(split_part(coalesce(new.email, ''), '@', 1), '[^a-zA-Z0-9_]', '', 'g')), 15)
      || '_' || left(new.id::text, 8);
  else
    new_username := lower(raw_username);
  end if;

  if new_username !~ '^[a-z0-9_]{3,24}$'
     or new_username = any(array[
       'admin', 'administrator', 'api', 'auth', 'cyberhub', 'explore', 'help',
       'login', 'messages', 'moderator', 'notifications', 'null', 'profile',
       'register', 'root', 'security', 'settings', 'support', 'system', 'undefined'
     ]::text[]) then
    raise exception using errcode = '23514', message = 'Invalid username';
  end if;

  new_full_name := regexp_replace(btrim(coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), 'CyberHUB User')), '\s+', ' ', 'g');
  new_display_name := regexp_replace(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', new_full_name)), '\s+', ' ', 'g');
  if new_full_name !~ '^[[:alpha:]]+( [[:alpha:]]+)*$'
     or new_display_name !~ '^[[:alpha:]]+( [[:alpha:]]+)*$' then
    raise exception using errcode = '23514', message = 'Invalid profile name';
  end if;

  insert into public.profiles (id, username, specialization, full_name, display_name)
  values (
    new.id,
    new_username,
    case jsonb_typeof(new.raw_user_meta_data -> 'specialization')
      when 'array' then array(select jsonb_array_elements_text(new.raw_user_meta_data -> 'specialization'))
      when 'string' then array[new.raw_user_meta_data ->> 'specialization']::text[]
      else array['WebSec']::text[]
    end,
    new_full_name,
    new_display_name
  )
  on conflict (id) do update
    set username = excluded.username,
        specialization = excluded.specialization,
        full_name = excluded.full_name,
        display_name = excluded.display_name;
  return new;
end;
$$;

-- Rebind the existing trigger to the updated handler. No Auth users or profile
-- rows are removed by this migration.
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
