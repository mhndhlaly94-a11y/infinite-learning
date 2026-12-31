-- This schema-maintenance event trigger is for privileged migrations only.
revoke all on function public.rls_auto_enable() from public, anon, authenticated;
