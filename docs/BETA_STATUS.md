# Beta registration implementation status

Verified December 1, 2026. The beta registration system is live on the custom domain. Feature commit: `63a3c5b` (Open the lab doors to beta testers). The existing `scripts/deploy.sh` shortcut pushed main and published gh-pages successfully. Both the portfolio workflow and GitHub Pages deployment completed successfully.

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

## Production verification

- Real production browser registration passed Cloudflare Turnstile and showed “You’re on the list!” with no invitation claim. Supabase contained one pending HabitSquares record with consent false and null consent/invitation timestamps.
- A real duplicate browser registration using uppercase email and consent checked returned the same success. The database still had one record and preserved the original consent and pending status.
- Cross-app registration and consent-on timestamps passed live database checks and Edge Function handler tests. An additional Route Planner browser attempt reached Turnstile’s interactive challenge; it was not solved by automation. No second browser record was created.
- Canonical custom-domain URLs below were opened directly and refreshed successfully after deployment, including the general app selector and fixed app-specific forms.
- Live narrow-mobile check had no horizontal overflow, three required input fields, unchecked consent, and keyboard Tab focus from first to last name. Local desktop layout was inspected. Full VoiceOver and physical-device testing were not performed.
- Live synthetic tester records and temporary authentication accounts were removed. No TestFlight invitations were sent.
- GitHub Actions portfolio build/deploy run `46791296122` and GitHub Pages run `46791313991` both succeeded. CNAME remains pierrefullerlabs.com.

## Ongoing manual operations

No remaining setup is required to accept registrations. Send TestFlight invitations manually, then update selected tester statuses; there is no Apple synchronization. Follow `BETA_REGISTRATION.md` and `beta-management.sql` to filter/export pending testers by app and record invited/accepted/declined status. Review retention and deletion requests, including exported CSV files, under the privacy policy. Test on physical devices/VoiceOver before a broader campaign if desired.

## Registration destinations

Verified live with direct navigation and refresh:

- https://pierrefullerlabs.com/#/beta
- https://pierrefullerlabs.com/#/projects/habitsquares
- https://pierrefullerlabs.com/#/projects/leaveontime
- https://pierrefullerlabs.com/#/projects/routeplanner
- https://pierrefullerlabs.com/#/privacy

Countdown, Stripe and unrelated Supabase projects were not modified. Existing application URLs, assets, logos, custom domain and CNAME remain in place.

## Files in the feature commit

- `.env.example`
- `.env.production`
- `.gitignore`
- `README.md`
- `docs/BETA_REGISTRATION.md`
- `docs/BETA_STATUS.md`
- `docs/beta-management.sql`
- `package.json`
- `scripts/beta/check-edge.py`
- `scripts/beta/check-live-security.py`
- `scripts/sync-beta-config.js`
- `src/App.js`
- `src/App.test.js`
- `src/components/BetaInterestForm.js`
- `src/components/BetaInterestForm.test.js`
- `src/components/TurnstileChallenge.js`
- `src/config/betaApps.json`
- `src/pages/BetaPages.js`
- `src/pages/HabitSquaresPage.js`
- `src/pages/HabitSquaresPrivacyPage.js`
- `src/pages/LeaveOnTimePages.js`
- `src/pages/PortfolioHome.js`
- `src/pages/ProductPresentation.test.js`
- `src/pages/RoutePlannerPage.js`
- `src/pages/RoutePlannerPages.js`
- `src/setupTests.js`
- `src/styles/beta-interest.css`
- `src/styles/habitsqaures.css`
- `supabase/config.toml`
- `supabase/functions/_shared/betaApps.json`
- `supabase/functions/beta-register/handler.ts`
- `supabase/functions/beta-register/handler_test.ts`
- `supabase/functions/beta-register/index.ts`
- `supabase/functions/beta-register/validation.ts`
- `supabase/functions/beta-register/validation_test.ts`
- `supabase/migrations/202612010001_beta_registration.sql`
