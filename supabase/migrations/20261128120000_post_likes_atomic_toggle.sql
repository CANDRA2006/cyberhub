create table if not exists public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists post_likes_user_id_idx on public.post_likes (user_id);

alter table public.post_likes enable row level security;

revoke all on table public.post_likes from anon, authenticated;
grant select on table public.post_likes to authenticated;

drop policy if exists "Users can read their own post likes" on public.post_likes;
create policy "Users can read their own post likes"
  on public.post_likes for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.toggle_post_like(target_post_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  was_liked boolean;
  current_count integer;
begin
  if current_user_id is null then
    raise exception 'Authentication is required to like a post.';
  end if;

  -- Serialize toggles for the same post so concurrent likes cannot overwrite
  -- each other's count updates.
  select coalesce(likes_count, 0)
    into current_count
    from public.posts
    where id = target_post_id
    for update;

  if not found then
    raise exception 'Post not found.';
  end if;

  select exists (
    select 1
      from public.post_likes
      where post_id = target_post_id and user_id = current_user_id
  ) into was_liked;

  if was_liked then
    delete from public.post_likes
      where post_id = target_post_id and user_id = current_user_id;
  else
    insert into public.post_likes (post_id, user_id)
      values (target_post_id, current_user_id);
  end if;

  update public.posts
    set likes_count = greatest(coalesce(likes_count, 0) + case when was_liked then -1 else 1 end, 0)
    where id = target_post_id
    returning likes_count into current_count;

  return jsonb_build_object(
    'isLiked', not was_liked,
    'newCount', current_count
  );
end;
$$;

revoke all on function public.toggle_post_like(uuid) from public, anon;
grant execute on function public.toggle_post_like(uuid) to authenticated;
