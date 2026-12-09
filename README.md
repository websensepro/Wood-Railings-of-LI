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

## Spam protection (Cloudflare Turnstile)

The quote form shows a Cloudflare Turnstile check and the Worker verifies it before sending.

- Site key: Cloudflare > Workers & Pages > wood-railings-of-li > Settings > Builds > **Build variables**: `PUBLIC_TURNSTILE_SITE_KEY`. It is read at build time, so it is not stored in the repo. If it is missing, the form is built without the check.
- Secret key: Settings > **Runtime** variables and secrets: `TURNSTILE_SECRET_KEY` (type Secret). When it is set, requests without a valid Turnstile token are rejected.
- Add the build variable first and redeploy, then add the secret. A secret without the widget would block every request.
- Local testing: Cloudflare's test keys (site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`) always pass.
