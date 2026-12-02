# Beta registration implementation status

Prepared December 1, 2026. Website publication is pending live verification.

## Implemented

- Shared `src/components/BetaInterestForm.js` with required names/email, fixed app association or open-app dropdown, optional unchecked consent, Turnstile, loading/retry/error states, and honest confirmation.
- `TurnstileChallenge.js`, `src/config/betaApps.json`, `scripts/sync-beta-config.js`, new general beta/privacy pages, existing app integrations, and privacy notices.
- Public `.env.production` endpoint and widget key; `.env.example`; ignored backend secrets/local CLI state. No frontend admin credentials.
- Dedicated Supabase project `tqinpwdeiwlaaslignlp`. Migration `202612010001_beta_registration.sql` applied. Tester table, unique normalized email/app index, RLS, revoked public access, status/timestamp constraints and triggers, service-only persistent rate-limit table/RPC.
- `supabase/functions/beta-register/{index,handler,validation}.ts` deployed, including validation, origins, honeypot, request-size cap, server-side Turnstile verification, and rate limiting. Origin restriction and rate-limit salt configured.
- Managed Cloudflare widget “Pierre Fuller Labs Beta” created for pierrefullerlabs.com. Turnstile secret saved by the site owner and live rejection/rate-limit checks passed.
- Setup/management guide and administrative export/status SQL in this directory. `scripts/beta/check-live-security.py` and `check-edge.py` provide live checks using secrets only in process memory (Python certifi required).

## Verification completed

- 19 React tests passed, covering required fields, email validity, fixed app associations, open-app choices, consent on/off, loading/success, rate-limit errors/retry, missing configuration, initial hash navigation and remounts.
- Five Deno validation/handler tests passed, including normalized duplicate behavior, cross-app registrations, consent preservation, invalid input, origins, methods, request size, rate limits, invalid challenges/actions/hostnames.
- Isolated PostgreSQL migration/security test passed.
- Live dedicated Supabase REST checks passed: anonymous and ordinary authenticated CRUD/RPC denied; same-app duplicate constraint; cross-app registration; consent fields; invitation timestamps; 10/hour service-only rate limit. Synthetic users and records cleaned up.
- Configured React production build passed; `public/CNAME` and build CNAME match `pierrefullerlabs.com`. No privileged server configuration names found in production JavaScript. `git diff --check` passed.
- Browser verification against the local production build: narrow mobile layout (no horizontal overflow), desktop form layout, all three app-specific forms without selectors, general dropdown, each app's direct hash URL and reload. Real Turnstile submission remains unverified.

## Remaining before launch

1. Completed: owner saved `TURNSTILE_SECRET_KEY` securely in Supabase.
2. Completed: `scripts/beta/check-edge.py` passed live origin/method/body validation, Turnstile rejection, and 10/hour rate limiting. Managed ingress rejects forged forwarding headers with 403.
3. Complete a real browser signup and verify one normalized database row, duplicate success, cross-app registration and consent behavior. Finish keyboard/mobile checks with the real widget.
4. Latest main changes merged (through 6de15b3); existing app presentation edits preserved. Automated launch checks passed; deployment via the existing shortcut is next.
5. Verify the public site and refresh behavior after deployment; production website deployment, commit and push have not been performed yet.

## Registration destinations

Verified locally; these public destinations have NOT yet been verified with the new deployed forms:

- https://pierrefullerlabs.com/#/beta
- https://pierrefullerlabs.com/#/projects/habitsquares
- https://pierrefullerlabs.com/#/projects/leaveontime
- https://pierrefullerlabs.com/#/projects/routeplanner
- https://pierrefullerlabs.com/#/privacy

Countdown, Stripe and unrelated Supabase projects were not modified. Existing application URLs, assets, logos, custom domain and CNAME remain in place.
