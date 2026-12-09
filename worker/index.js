// Cloudflare Worker entry. Static site files are served from ./dist by the assets
// binding; only /api/* runs this code (see run_worker_first in wrangler.jsonc).
import { onRequestPost } from "../functions/api/quote.js";

const json = (body, status) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/quote") {
      return request.method === "POST"
        ? onRequestPost({ request, env })
        : json({ ok: false, error: "method_not_allowed" }, 405);
    }
    if (pathname.startsWith("/api/")) return json({ ok: false, error: "not_found" }, 404);
    return env.ASSETS.fetch(request);
  },
};
