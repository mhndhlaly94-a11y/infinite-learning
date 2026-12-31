-- The username login Edge Function uses the service role only to resolve a
-- username to an account id. It needs no write access to profile data.
grant select on table public.mai_profiles to service_role;
