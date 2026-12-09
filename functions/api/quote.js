// Cloudflare Pages Function: POST /api/quote
// Sends the quote request to the business by email through Brevo and saves the
// customer as a Brevo contact. The API key stays on the server (never in the site code).
//
// Environment variables (Cloudflare Pages > Settings > Variables and Secrets):
//   BREVO_API_KEY   (secret)  Brevo API v3 key
//   BREVO_SENDER    sender address verified in Brevo, e.g. fc@woodrails.li
//   BREVO_TO        where quote requests are delivered, e.g. fc@woodrails.li
//   BREVO_LIST_ID   (optional) numeric id of the Brevo list to add customers to
//   TURNSTILE_SECRET_KEY (secret, optional) Cloudflare Turnstile secret. When set, every
//                   request must carry a valid Turnstile token or it is rejected.

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER || !env.BREVO_TO) return json({ ok: false, error: "not_configured" }, 500);

  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: "bad_request" }, 400); }

  // Honeypot: real visitors never fill this hidden field. Pretend success to bots.
  if (clean(data.website, 100)) return json({ ok: true });

  const name = clean(data.name, 100);
  const email = clean(data.email, 200);
  const phone = clean(data.phone, 40);
  const type = clean(data.type, 60) || "Not sure yet";
  const message = clean(data.message, 4000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "invalid" }, 400);

  if (env.TURNSTILE_SECRET_KEY) {
    const token = clean(data["cf-turnstile-response"], 2048);
    if (!token) return json({ ok: false, error: "captcha" }, 400);
    const form = new FormData();
    form.append("secret", env.TURNSTILE_SECRET_KEY);
    form.append("response", token);
    const ip = request.headers.get("CF-Connecting-IP");
    if (ip) form.append("remoteip", ip);
    let passed = false;
    try {
      const v = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
      passed = (await v.json()).success === true;
    } catch {}
    if (!passed) return json({ ok: false, error: "captcha" }, 400);
  }

  const headers = { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" };

  const mail = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers,
    body: JSON.stringify({
      sender: { name: "Wood Railings of LI website", email: env.BREVO_SENDER },
      to: [{ email: env.BREVO_TO }],
      replyTo: { email, name },
      subject: `Quote request: ${type} (${name})`,
      htmlContent: `<h2>New quote request</h2>
<p><b>Name:</b> ${esc(name)}<br><b>Email:</b> ${esc(email)}<br><b>Phone:</b> ${esc(phone) || "-"}<br><b>Interested in:</b> ${esc(type)}</p>
<p><b>Details:</b></p><p>${esc(message).replace(/\n/g, "<br>") || "-"}</p>`,
      textContent: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "-"}\nInterested in: ${type}\n\n${message || "-"}`,
    }),
  });
  if (!mail.ok) return json({ ok: false, error: "send_failed" }, 502);

  // Saving the contact is best effort: the request is already delivered by email.
  try {
    const listId = Number(env.BREVO_LIST_ID);
    await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers,
      body: JSON.stringify({ email, attributes: { FIRSTNAME: name }, updateEnabled: true, ...(listId ? { listIds: [listId] } : {}) }),
    });
  } catch {}

  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: "method_not_allowed" }, 405);
