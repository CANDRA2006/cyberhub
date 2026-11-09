-- These privileged routines are internal-only: one is invoked by the auth
-- user trigger and the other by the ensure_rls event trigger. They must not be
-- exposed as PostgREST RPCs to public or signed-in clients.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
