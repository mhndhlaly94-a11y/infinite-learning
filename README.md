# Infinite Learning

Static GitHub Pages edition of Infinite Learning.

- Home, the library catalog, language and theme settings run in the browser.
- Buttons include subtle transitions and respect reduced-motion preferences.
- M.AI sends requests to the Supabase `mai-agent` Edge Function. The function forwards them to the n8n Cloud webhook and keeps the Header Auth key server-side; see `supabase/DEPLOY.md` for deployment setup.
- All 18 book PDFs are included in the Books folder and load on demand in the reader.
