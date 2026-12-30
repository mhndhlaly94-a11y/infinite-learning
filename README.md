# Infinite Learning

Static GitHub Pages edition of Infinite Learning.

- Home, the library catalog, language and theme settings run in the browser.
- Buttons include subtle transitions and respect reduced-motion preferences.
- M.AI sends requests to the Supabase `mai-agent` Edge Function. The function forwards them to the n8n Cloud webhook and keeps the Header Auth key server-side; see `supabase/DEPLOY.md` for deployment setup.
- All 18 book PDFs are included in the Books folder and load on demand in the reader.
- Supabase Auth provides account creation, sign-in, password recovery, and saved profile preferences. User profiles, M.AI conversations, messages, reading progress, and annotations are protected by owner-scoped Row Level Security policies.
- M.AI chat history supports new chats, rename/delete, regenerate, copy, and stop. n8n requests require a valid signed-in user session.
- The PDF reader includes TOC, full-book text search, page progress, bookmarks, highlights, and private notes. When a user asks M.AI from the reader, the current page text and page number are included as context.
- The reader's page context supports questions about the open page. The existing `mai_book_chunks` table is empty and remains private, so whole-library semantic search needs a separate indexing job.
