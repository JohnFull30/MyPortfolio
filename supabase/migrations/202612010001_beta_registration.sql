-- Apply only to the dedicated Pierre Fuller Labs beta project.
create table public.beta_testers (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (length(btrim(first_name)) between 1 and 80),
  last_name text not null check (length(btrim(last_name)) between 1 and 80),
  email text not null check (length(email) <= 254 and email = lower(btrim(email))),
  app_id text not null check (app_id ~ '^[a-z0-9-]{1,64}$'),
  marketing_consent boolean not null default false,
  marketing_consented_at timestamptz,
  status text not null default 'pending' check (status in ('pending', 'invited', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  invited_at timestamptz,
  check ((marketing_consent and marketing_consented_at is not null) or (not marketing_consent and marketing_consented_at is null))
);
create unique index beta_testers_email_app_unique on public.beta_testers (lower(btrim(email)), app_id);
create index beta_testers_pending_by_app on public.beta_testers (app_id, status, created_at);
alter table public.beta_testers enable row level security;
revoke all on public.beta_testers from public, anon, authenticated;
grant select, insert, update, delete on public.beta_testers to service_role;
-- No public policies: all anonymous/authenticated access is denied.

create function public.beta_tester_timestamps() returns trigger language plpgsql set search_path = '' as $$
begin
  new.email := lower(btrim(new.email));
  new.updated_at := now();
  if new.status = 'invited' and old.status <> 'invited' then
    new.invited_at := coalesce(new.invited_at, now());
  end if;
  return new;
end;
$$;
create trigger beta_tester_updated before update on public.beta_testers for each row execute function public.beta_tester_timestamps();
revoke all on function public.beta_tester_timestamps() from public, anon, authenticated;

-- Persistent atomic limits across Edge Function instances; no raw IPs stored.
create table public.beta_rate_limits (
  key_hash text primary key,
  attempts integer not null default 1,
  expires_at timestamptz not null
);
alter table public.beta_rate_limits enable row level security;
revoke all on public.beta_rate_limits from public, anon, authenticated;
grant all on public.beta_rate_limits to service_role;
create function public.beta_take_rate_limit(p_key text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare count_now integer;
begin
  delete from public.beta_rate_limits where expires_at < now();
  insert into public.beta_rate_limits (key_hash, attempts, expires_at)
    values (p_key, 1, now() + interval '1 hour')
    on conflict (key_hash) do update set attempts = public.beta_rate_limits.attempts + 1
    returning attempts into count_now;
  return count_now <= 10;
end;
$$;
revoke all on function public.beta_take_rate_limit(text) from public, anon, authenticated;
grant execute on function public.beta_take_rate_limit(text) to service_role;
