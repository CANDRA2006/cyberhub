-- Publicly viewable community attachments; writes stay scoped to each owner.
alter table public.posts add column if not exists media_path text;
alter table public.posts add column if not exists media_type text;
alter table public.ctf_teams add column if not exists media_path text;
alter table public.ctf_teams add column if not exists media_type text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'posts_media_type_check') then
    alter table public.posts add constraint posts_media_type_check
      check (media_type is null or media_type in ('image', 'video'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'ctf_teams_media_type_check') then
    alter table public.ctf_teams add constraint ctf_teams_media_type_check
      check (media_type is null or media_type in ('image', 'video'));
  end if;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'community-media',
  'community-media',
  true,
  52428800,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif',
    'video/mp4', 'video/quicktime', 'video/x-m4v', 'video/webm', 'video/3gpp'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Community media is publicly viewable" on storage.objects;
create policy "Community media is publicly viewable"
  on storage.objects for select to public
  using (bucket_id = 'community-media');

drop policy if exists "Users upload their own community media" on storage.objects;
create policy "Users upload their own community media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'community-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users update their own community media" on storage.objects;
create policy "Users update their own community media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'community-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'community-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users delete their own community media" on storage.objects;
create policy "Users delete their own community media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'community-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
