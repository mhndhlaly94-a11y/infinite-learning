-- M.AI account data, chat history, and private reader annotations.
-- Every user-owned table is protected by owner-scoped RLS policies.

create table if not exists public.mai_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mai_profiles_display_name_length check (char_length(display_name) <= 120),
  constraint mai_profiles_preferences_object check (jsonb_typeof(preferences) = 'object')
);

create table if not exists public.mai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New chat',
  book_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mai_conversations_title_length check (char_length(title) between 1 and 180),
  constraint mai_conversations_book_key_length check (book_key is null or char_length(book_key) <= 120)
);

create index if not exists mai_conversations_user_updated_idx
  on public.mai_conversations (user_id, updated_at desc);

create table if not exists public.mai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.mai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  constraint mai_messages_citations_array check (jsonb_typeof(citations) = 'array')
);

create index if not exists mai_messages_conversation_created_idx
  on public.mai_messages (conversation_id, created_at);

create table if not exists public.mai_book_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_key text not null,
  page_number integer not null default 1 check (page_number >= 1),
  total_pages integer check (total_pages is null or total_pages >= page_number),
  updated_at timestamptz not null default now(),
  primary key (user_id, book_key),
  constraint mai_book_progress_book_key_length check (char_length(book_key) between 1 and 120)
);

create table if not exists public.mai_book_annotations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_key text not null,
  page_number integer not null check (page_number >= 1),
  annotation_type text not null check (annotation_type in ('bookmark', 'highlight', 'note')),
  selected_text text not null default '',
  body text not null default '',
  color text not null default 'yellow',
  location jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mai_book_annotations_book_key_length check (char_length(book_key) between 1 and 120),
  constraint mai_book_annotations_location_object check (jsonb_typeof(location) = 'object')
);

create index if not exists mai_book_annotations_user_book_page_idx
  on public.mai_book_annotations (user_id, book_key, page_number, created_at);

alter table public.mai_profiles enable row level security;
alter table public.mai_conversations enable row level security;
alter table public.mai_messages enable row level security;
alter table public.mai_book_progress enable row level security;
alter table public.mai_book_annotations enable row level security;

revoke all on table public.mai_profiles, public.mai_conversations,
  public.mai_messages, public.mai_book_progress, public.mai_book_annotations
  from anon, authenticated;
grant select, insert, update, delete on table public.mai_profiles,
  public.mai_conversations, public.mai_messages,
  public.mai_book_progress, public.mai_book_annotations to authenticated;

create policy mai_profiles_select_own on public.mai_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy mai_profiles_insert_own on public.mai_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy mai_profiles_update_own on public.mai_profiles
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy mai_profiles_delete_own on public.mai_profiles
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy mai_conversations_select_own on public.mai_conversations
  for select to authenticated using ((select auth.uid()) = user_id);
create policy mai_conversations_insert_own on public.mai_conversations
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy mai_conversations_update_own on public.mai_conversations
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy mai_conversations_delete_own on public.mai_conversations
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy mai_messages_select_own on public.mai_messages
  for select to authenticated using (
    (select auth.uid()) = user_id and exists (
      select 1 from public.mai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );
create policy mai_messages_insert_own on public.mai_messages
  for insert to authenticated with check (
    (select auth.uid()) = user_id and exists (
      select 1 from public.mai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );
create policy mai_messages_update_own on public.mai_messages
  for update to authenticated using (
    (select auth.uid()) = user_id and exists (
      select 1 from public.mai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  ) with check (
    (select auth.uid()) = user_id and exists (
      select 1 from public.mai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );
create policy mai_messages_delete_own on public.mai_messages
  for delete to authenticated using (
    (select auth.uid()) = user_id and exists (
      select 1 from public.mai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );

create policy mai_book_progress_select_own on public.mai_book_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy mai_book_progress_insert_own on public.mai_book_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy mai_book_progress_update_own on public.mai_book_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy mai_book_progress_delete_own on public.mai_book_progress
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy mai_book_annotations_select_own on public.mai_book_annotations
  for select to authenticated using ((select auth.uid()) = user_id);
create policy mai_book_annotations_insert_own on public.mai_book_annotations
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy mai_book_annotations_update_own on public.mai_book_annotations
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy mai_book_annotations_delete_own on public.mai_book_annotations
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Book catalog metadata is available to signed-in readers. PDF bytes remain
-- served from the existing Pages library; RAG chunks stay server-only.
grant select on table public.mai_books to authenticated;
create policy mai_books_select_authenticated on public.mai_books
  for select to authenticated using (true);
revoke all on table public.mai_book_chunks from anon, authenticated;
