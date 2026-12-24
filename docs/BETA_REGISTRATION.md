# Pierre Fuller Labs beta registration

## Architecture

GitHub Pages serves the React forms. No privileged key is shipped. Forms call the public `beta-register` Edge Function, which allows configured origins, validates input, checks a honeypot, applies an atomic database rate limit (10 attempts/hour per daily salted network hash), and verifies Turnstile action and hostname server-side. A service-role client inserts one normalized tester record per selected app, after a single rate-limit check and Turnstile verification. Duplicate email/app inserts return the same 200 response and never modify existing consent or status. An email can register for multiple apps. RLS plus revoked public grants block anonymous and ordinary authenticated clients from reading or modifying records or invoking the rate limiter.

Origin restrictions are browser protection, not authentication: non-browser clients can forge headers. Turnstile and rate limits provide the abuse controls. The function uses the managed Cloudflare ingress CF-Connecting-IP header and fails closed when it is missing; it never trusts a caller-provided X-Forwarded-For chain. Verify header replacement and spoof resistance in the live checklist. No PII is written to application logs. Provider infrastructure logging is separate.

## Dedicated project setup

Completed project: `tqinpwdeiwlaaslignlp` (Pierre Fuller Labs Beta). The migration, function, origins, rate-limit salt and Turnstile secret are configured. The following steps document reproduction and maintenance.

Do not link or migrate Countdown, Stripe, HolisticHerbs, or other unrelated projects.

1. Create/select a dedicated Labs beta project. Record its reference and URL. Start with free/test resources; do not enable billing automatically.
2. `supabase link --project-ref YOUR_BETA_PROJECT_REF` (credentials through the CLI prompt/password manager).
3. Inspect the pending migration before `supabase db push`. Only `202612010001_beta_registration.sql` should apply. It creates `beta_testers`, `beta_rate_limits`, indexes, timestamp trigger and a service-only rate-limit function.
4. In Cloudflare Turnstile create a managed widget allowing `pierrefullerlabs.com` and `www.pierrefullerlabs.com`. Use a separate development widget for localhost. Never use test keys in production.
5. Configure Edge Function secrets in the Supabase dashboard (or `supabase secrets set --env-file` with an ignored local file):
   - `TURNSTILE_SECRET_KEY`: secret paired with the widget.
   - `BETA_ALLOWED_ORIGINS`: exact comma-separated origins, e.g. `https://pierrefullerlabs.com,https://www.pierrefullerlabs.com`. Add localhost only in the test project.
   - `BETA_RATE_LIMIT_SALT`: a random secret of at least 32 bytes.
   - Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`; never place them in React configuration.
6. `npm run beta:config` then `supabase functions deploy beta-register --project-ref YOUR_BETA_PROJECT_REF`. `supabase/config.toml` deliberately sets `verify_jwt = false`: visitors have no Supabase account; the handler performs the public intake checks.
7. The tracked `.env.production` contains only public endpoint/widget settings for this dedicated project. For an override, copy `.env.example` to ignored `.env.production.local`, set `REACT_APP_BETA_ENDPOINT` to the function URL and `REACT_APP_TURNSTILE_SITE_KEY` to the public site key. Both are public build-time settings. Restart/rebuild after changes.
8. GitHub Actions and the local deploy shortcut both load the tracked public `.env.production`, keeping deployments aligned. Never put privileged values in this file.
9. Run the live checklist below before deploying the site. Missing frontend/backend settings fail closed instead of pretending registrations succeeded.

## App configuration

Edit `src/config/betaApps.json`: unique stable ID, display name and `acceptingTesters`. Run `npm run beta:config` to refresh the function's bundled copy; redeploy both function and site for changes. The checkbox list offers only open apps, allows multiple selections, and starts unselected on the general beta page. App-specific forms preselect that app but let visitors add others or change their choice; closed app pages show a closure notice. The server enforces the same list. To close urgently, deploy the function first. Add future product pages with `<BetaInterestForm appId="stable-id" />`. The frontend sends an `appIds` array. The Edge Function also accepts legacy single `appId` requests so the old site continues to work during rollout. Requests containing both formats are rejected. Empty, malformed, excessive or unavailable app selections are rejected before verification or writes. The database schema is unchanged. Each email/app pair remains unique. A failed request may have stored some selections; retrying with fresh verification fills missing selections without resetting existing records. Optional `heading`, `confirmation`, and `className` props customize the reusable component; existing page CSS provides brand colors.

## Multi-app rollout

The multi-app form was reviewed locally before publication. Deploy the updated `beta-register` function to the dedicated beta project and verify its request handling before publishing the multi-app website. No database migration is required. Deploy the function first (it supports older forms), then the website. Do not publish the new form against the old single-app function.

## Tester management

Use the dedicated project's Table Editor to filter `beta_testers` by `app_id` and `status = pending`. Export only name/email columns for Apple; `docs/beta-management.sql` provides the query. Keep a private snapshot of exported tester IDs so only actually invited people are marked invited. Confirm the current App Store Connect import template before uploading. Match the downloaded Apple template and its column order; do not assume the SQL result’s header order matches it. Apple documents CSV import in [Invite external testers](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers). Do not export consent or internal timestamps to Apple.

One person selecting three apps creates three app registrations. Existing app filters, statuses and exports still work. Dashboard row totals count registrations; use `count(distinct email)` for unique people. A person may be invited to one app and remain pending for another.

Send TestFlight invitations manually. Update selected IDs to `invited` afterward (trigger sets `invited_at`). Mark `accepted` or `declined` manually based on verified feedback. Duplicate registrations do not reset status or silently grant marketing consent. Withdrawal sets `marketing_consent=false` and `marketing_consented_at=null`. Review registrations when a beta ends, delete them within 12 months, and remove corresponding private exports. Handle access/correction/deletion requests at support@pierrefullerlabs.com. Restrict project membership to trusted administrators. No public admin dashboard exists.

CSV exports can contain user-controlled names: import into Apple directly; avoid opening untrusted CSV in a spreadsheet that executes formula cells. If spreadsheet review is needed, import all columns explicitly as text.

## Verification

Local: `CI=true npm test -- --watchAll=false --runInBand`, `npm run build`, `npx deno test --no-lock --node-modules-dir=none supabase/functions/beta-register/validation_test.ts supabase/functions/beta-register/handler_test.ts`, `npx deno check --no-lock --node-modules-dir=none supabase/functions/beta-register/index.ts`.

Live checklist (requires dedicated project and Turnstile): valid submission; empty/whitespace names; invalid/oversized email; same normalized email/app twice returns identical success and one row; same email/different app creates a second row; consent off yields null timestamp and on yields a timestamp; pending/default timestamps; status update trigger; expired/reused/invalid token; disallowed origin; missing origin; non-POST; oversize/chunked body; honeypot; 11th attempt returns 429; anonymous and authenticated REST SELECT/INSERT/UPDATE/DELETE and rate-limit RPC denied. Ensure gateway cannot bypass limits by spoofing CF-Connecting-IP or X-Forwarded-For. Use synthetic testers and remove them afterward.

Browser checklist: desktop and narrow mobile; keyboard labels, focus order, checkbox, challenge, button and announcements; real Turnstile; loading/network timeout/retry; initial direct navigation and refresh at each hash URL. Hash routing sends only `/` to GitHub Pages, preserving refresh behavior and the CNAME/custom domain.

## Deployment

Existing shortcut is `scripts/deploy.sh`; it stages **all** files and also commits/pushes before `npm run deploy`. Review pre-existing edits before using it. GitHub Actions also deploys on main pushes; both load the same public production configuration. Preserve `public/CNAME` and package homepage. Do not publish until backend and live checks pass. Use commit message `Open the lab doors to beta testers`.

Registration URLs:
- https://pierrefullerlabs.com/#/beta
- https://pierrefullerlabs.com/#/projects/habitsquares
- https://pierrefullerlabs.com/#/projects/leaveontime
- https://pierrefullerlabs.com/#/projects/routeplanner
- https://pierrefullerlabs.com/#/privacy
