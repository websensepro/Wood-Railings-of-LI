# Wood Railings of LI (Astro)

- About, Services, Gallery and Contact are currently drafts (`src/pages/_*.astro`). Publish with `node scripts/inner-pages.mjs on`, draft again with `off`.

- `npm run dev` / `npm run build` (Node 20+, Astro 5, `motion` for animation)
- Copy, phone, email, photo paths: `src/data/site.ts`
- Photos: `public/images/gallery/` (full) and `gallery/thumb/` (small), referenced by number in `site.ts`. The catalog list and categories are in `src/data/gallery.json`.
- Catalog password: `node scripts/set-catalog-password.mjs "NewPassword"` then redeploy. This is a client-side gate (hash only, no plain text). It keeps casual visitors out but is not real security; for that, host on an SSR adapter (Vercel/Netlify) and check the password server-side.

## Quote form (Brevo, Cloudflare Pages)

The form posts to `/api/quote` (`functions/api/quote.js`). It emails the request through Brevo and saves the customer as a Brevo contact. If the function is unavailable (local `astro dev`, offline) the form falls back to opening the visitor's mail app.

1. Brevo: create an API v3 key (SMTP & API > API Keys) and verify the sender (`fc@woodrails.li`, ideally by authenticating the `woodrails.li` domain with the DKIM/DMARC records Brevo shows).
2. Cloudflare Pages: Build command `npm run build`, output directory `dist`. The `functions/` folder is deployed automatically.
3. Cloudflare Pages > Settings > Variables and Secrets (Production):
   - `BREVO_API_KEY` (as a Secret)
   - `BREVO_SENDER` = `fc@woodrails.li`
   - `BREVO_TO` = `fc@woodrails.li`
   - `BREVO_LIST_ID` = id of the Brevo list for customers (optional)
4. Never put the API key in the repo. For local testing put the same names in a `.dev.vars` file (git-ignored) and run `npm run build && npx wrangler pages dev dist`.
