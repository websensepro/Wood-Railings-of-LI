# Wood Railings of LI (Astro)

- About, Services, Gallery and Contact are currently drafts (`src/pages/_*.astro`). Publish with `node scripts/inner-pages.mjs on`, draft again with `off`.

- `npm run dev` / `npm run build` (Node 20+, Astro 5, `motion` for animation)
- Copy, phone, email, photo paths: `src/data/site.ts`
- Photos: `public/images/gallery/` (full) and `gallery/thumb/` (small), referenced by number in `site.ts`. The catalog list and categories are in `src/data/gallery.json`.
- Catalog password: `node scripts/set-catalog-password.mjs "NewPassword"` then redeploy. This is a client-side gate (hash only, no plain text). It keeps casual visitors out but is not real security; for that, host on an SSR adapter (Vercel/Netlify) and check the password server-side.

## Quote form (Brevo, Cloudflare Workers)

The site is deployed as a Cloudflare Worker (`wrangler.jsonc`). Static files come from `dist`; requests to `/api/*` run `worker/index.js`, which passes `/api/quote` to `functions/api/quote.js`. That emails the request through Brevo and saves the customer as a Brevo contact. If the API is unavailable (local `astro dev`, offline) the form falls back to opening the visitor's mail app.

1. Brevo: API v3 key (SMTP & API > API Keys, Restricted: Transactional email = All, Contacts = All) and verified sender `fc@woodrails.li`.
2. Cloudflare > Workers & Pages > wood-railings-of-li > Settings > **Runtime** variables and secrets (Production), not Build variables:
   - `BREVO_API_KEY` (type Secret)
   - `BREVO_SENDER` = `fc@woodrails.li`
   - `BREVO_TO` = `fc@woodrails.li`
   - `BREVO_LIST_ID` = id of the Brevo list for customers (optional)
3. Build command `npm run build`, deploy command `npx wrangler deploy`. `keep_vars` in `wrangler.jsonc` keeps the dashboard variables on each deploy.
4. Never put the API key in the repo. For local testing put the same names in `.dev.vars` (git-ignored) and run `npm run build && npx wrangler dev`.
