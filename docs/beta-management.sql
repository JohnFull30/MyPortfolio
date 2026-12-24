-- Run in the dedicated project's SQL Editor, as an administrator only.
-- Pending testers: choose an app_id and export query results as CSV.
select email as "Email", first_name as "First Name", last_name as "Last Name"
from public.beta_testers
where app_id = 'habitsquares' and status = 'pending'
order by created_at;

-- After sending invitations manually, update ONLY those exported tester IDs.
-- Replace the example UUID, then run this statement separately.
-- update public.beta_testers set status = 'invited'
-- where id in ('00000000-0000-0000-0000-000000000000') and status = 'pending';
-- Other supported statuses: pending, accepted, declined.
-- invited_at is set by the update trigger. Nothing syncs automatically from Apple.

-- Withdrawal: use the tester ID, then run separately.
-- update public.beta_testers set marketing_consent = false, marketing_consented_at = null
-- where id = '00000000-0000-0000-0000-000000000000';

-- Retention review: inspect and remove expired records under the published policy.
-- Also review retained CSV exports, marketing lists, and Apple records.

-- Multi-app registration keeps one row per person/app. For dashboard totals:
-- select count(*) as app_registrations, count(distinct email) as unique_people
-- from public.beta_testers;
