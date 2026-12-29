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
