# M.AI proxy deployment

The public GitHub Pages site must not contain the n8n Header Auth value. The
`mai-agent` Edge Function stores that value as the `N8N_SITE_KEY` server-side
secret and forwards requests to the published n8n webhook.

Set `N8N_SITE_KEY` in the Supabase project's Edge Function secrets to the same
value configured in the n8n `Header Auth account`. Do not put it in a website
file, commit, or browser storage. Then deploy the `mai-agent` function from
this directory to project `jwpnnttqquvatjmjreql`.

The function accepts browser requests only from
`https://mhndhlaly94-a11y.github.io` and forwards them to
`https://infinitelj.app.n8n.cloud/webhook/ask-ai` with `x-mai-site-key`.

## Authenticated workspace

The site uses the Supabase publishable key in `supabase-client.js`; it is safe
for browser code. The n8n Header Auth value and service-role key must stay on
the server. The `mai-agent` function verifies the user's access token with
Supabase Auth before forwarding a request, and adds the verified user ID to
the n8n request.

In Supabase Dashboard → Authentication → URL Configuration, set the Site URL
to `https://mhndhlaly94-a11y.github.io/infinite-learning/` and add this exact
redirect URL:

`https://mhndhlaly94-a11y.github.io/infinite-learning/home.html`

The site uses this target for email confirmation and password recovery. Email
confirmation can remain enabled; after confirmation users can sign in from
the site.

The migration `20261231000100_user_workspace.sql` creates owner-scoped RLS
policies for profiles, conversations, messages, reader progress, and reader
annotations. Book PDFs continue to load from the existing Pages `Books/`
folder. The reader sends the active page text and page number to M.AI when a
user asks about that page. The currently empty `mai_book_chunks` table remains
server-only; this setup does not index every book for questions outside the
active page.
