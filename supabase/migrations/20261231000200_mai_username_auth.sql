-- Username-backed sign in. The profile trigger keeps a username available
-- before a new account confirms its email, while the unique index closes races.
alter table public.mai_profiles
  add column if not exists username text;

update public.mai_profiles
set username = case
  when lower(regexp_replace(coalesce(nullif(display_name, ''), 'member'), '[^a-zA-Z0-9_-]', '', 'g'))
       ~ '^[a-z0-9_-]{3,24}$'
    then lower(regexp_replace(coalesce(nullif(display_name, ''), 'member'), '[^a-zA-Z0-9_-]', '', 'g'))
  else 'member_' || substr(replace(user_id::text, '-', ''), 1, 10)
end
where username is null;

alter table public.mai_profiles
  alter column username set not null;

alter table public.mai_profiles
  add constraint mai_profiles_username_format
  check (username ~ '^[a-z0-9_-]{3,24}$');

create unique index if not exists mai_profiles_username_lower_uidx
  on public.mai_profiles (lower(username));

create schema if not exists mai_private;
revoke all on schema mai_private from public, anon, authenticated;

create or replace function mai_private.create_mai_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_username text;
  profile_name text;
begin
  normalized_username := lower(btrim(coalesce(new.raw_user_meta_data ->> 'username', '')));
  profile_name := btrim(coalesce(new.raw_user_meta_data ->> 'display_name', normalized_username));

  if normalized_username !~ '^[a-z0-9_-]{3,24}$' then
    raise exception 'Username must be 3 to 24 letters, numbers, underscores, or hyphens.';
  end if;

  insert into public.mai_profiles (user_id, username, display_name)
  values (new.id, normalized_username, left(profile_name, 120))
  on conflict (user_id) do update
    set username = excluded.username,
        display_name = excluded.display_name,
        updated_at = now();

  return new;
end;
$$;

revoke all on function mai_private.create_mai_profile_for_auth_user() from public, anon, authenticated;

drop trigger if exists mai_profiles_sync_on_auth_user_created on auth.users;
create trigger mai_profiles_sync_on_auth_user_created
  after insert on auth.users
  for each row execute function mai_private.create_mai_profile_for_auth_user();
