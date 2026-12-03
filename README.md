# Wood Railings of LI (Astro)

- About, Services, Gallery and Contact are currently drafts (`src/pages/_*.astro`). Publish with `node scripts/inner-pages.mjs on`, draft again with `off`.

- `npm run dev` / `npm run build` (Node 20+, Astro 5, `motion` for animation)
- Copy, phone, email, photo paths: `src/data/site.ts`
- Photos: `public/images/gallery/` (full) and `gallery/thumb/` (small), referenced by number in `site.ts`. The catalog list and categories are in `src/data/gallery.json`.
- Catalog password: `node scripts/set-catalog-password.mjs "NewPassword"` then redeploy. This is a client-side gate (hash only, no plain text). It keeps casual visitors out but is not real security; for that, host on an SSR adapter (Vercel/Netlify) and check the password server-side.
- Quote form currently opens the visitor's mail app (mailto). Swap for Formspree/Resend when ready.
