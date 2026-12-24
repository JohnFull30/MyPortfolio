import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import apps from "../_shared/betaApps.json" with { type: "json" };
import { validate } from "./validation.ts";

export function createHandler({ database = createClient, verify = fetch, env = (name: string) => Deno.env.get(name) } = {}) {
return async (request: Request) => {
  const origins = (env("BETA_ALLOWED_ORIGINS") || "").split(",").map(v => v.trim()).filter(Boolean);
  const origin = request.headers.get("origin") || "";
  const headers = { "Access-Control-Allow-Origin": origin, "Vary": "Origin", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Cache-Control": "no-store" };
  const reply = (status: number, message: string) => new Response(JSON.stringify({ message }), { status, headers: { ...headers, "Content-Type": "application/json", ...(status === 429 ? { "Retry-After": "3600" } : {}) } });
  if (!origins.includes(origin)) return new Response(null, { status: 403 });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return reply(405, "Method not allowed");
  if (!(request.headers.get("content-type") || "").startsWith("application/json")) return reply(415, "JSON required");
  const secret = env("TURNSTILE_SECRET_KEY");
  const salt = env("BETA_RATE_LIMIT_SALT");
  const url = env("SUPABASE_URL");
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!secret || !salt || !url || !key) return reply(503, "Registration temporarily unavailable");
  try {
    // Bound the stream, including chunked requests without Content-Length.
    const reader = request.body?.getReader();
    if (!reader) return reply(400, "Invalid registration");
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) { await reader.cancel(); return reply(413, "Request too large"); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    let body;
    try { body = JSON.parse(new TextDecoder().decode(bytes)); } catch { return reply(400, "Invalid registration"); }
    const record = validate(body, apps.filter(a => a.acceptingTesters).map(a => a.id));
    if (!record) return reply(400, "Please check your registration details");
    const client = database(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    // Hosted Supabase ingress is behind Cloudflare. Do not trust caller-supplied X-Forwarded-For.
    const ip = request.headers.get("cf-connecting-ip")?.trim();
    if (!ip) return reply(503, "Registration temporarily unavailable");
    const date = new Date().toISOString().slice(0, 10);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${date}:${ip}`));
    const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    const { data: allowed, error: limitError } = await client.rpc("beta_take_rate_limit", { p_key: hash });
    if (limitError) return reply(503, "Registration temporarily unavailable");
    if (!allowed) return reply(429, "Please try again later");
    const verification = await verify("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST", body: new URLSearchParams({ secret, response: body.token }), signal: AbortSignal.timeout(8000),
    });
    if (!verification.ok) return reply(503, "Verification temporarily unavailable");
    const challenge = await verification.json();
    const hostnames = origins.map(value => new URL(value).hostname);
    if (!challenge.success || challenge.action !== "beta-register" || !hostnames.includes(challenge.hostname)) return reply(400, "Please complete verification again");
    const { app_ids, ...details } = record;
    const consentedAt = details.marketing_consent ? new Date().toISOString() : null;
    // One row per email/app keeps dashboard filters and invitation statuses intact.
    // A retry safely fills any missing selections after an interrupted request.
    for (const app_id of app_ids) {
      const { error } = await client.from("beta_testers").insert({ ...details, app_id, marketing_consented_at: consentedAt });
      if (error && error.code !== "23505") return reply(503, "Registration temporarily unavailable");
    }
    return reply(200, "You’re on the list!");
  } catch {
    // Never log request bodies, email addresses, tokens, or database errors.
    return reply(503, "Registration temporarily unavailable");
  }
};
}
