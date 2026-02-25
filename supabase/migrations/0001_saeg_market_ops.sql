-- SAEG MARKET OPS - base schema (Supabase / Postgres)
-- Prototype-friendly schema matching the unified record workflow used in the PWA.

create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  name text not null,
  role text not null check (role in ('ADMIN','SUPERVISEUR','QHSE','LOGISTIQUE','VENTES','SECURITE','STAFF')),
  created_at timestamptz not null default now()
);

create table if not exists public.markets (
  id text primary key,
  name text not null,
  market_date date,
  location text,
  created_at timestamptz not null default now()
);

create table if not exists public.records (
  pk text primary key,
  id uuid not null,
  market_id text not null references public.markets(id) on delete cascade,
  module text not null check (module in ('qhse','qhse_template','logistique','incidents','rapport','avis','planning')),
  service_role text not null check (service_role in ('ADMIN','SUPERVISEUR','QHSE','LOGISTIQUE','VENTES','SECURITE','STAFF')),
  status text not null check (status in ('DRAFT','SUBMITTED','LOCKED')),
  version integer not null check (version > 0),
  payload jsonb not null default '{}'::jsonb,
  device_id text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  submitted_at timestamptz,
  locked_at timestamptz,
  synced_at timestamptz,
  unique (id, version)
);

create index if not exists idx_records_market_module on public.records (market_id, module);
create index if not exists idx_records_status on public.records (status);
create index if not exists idx_records_updated_at on public.records (updated_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  to_role text not null,
  record_pk text references public.records(pk) on delete cascade,
  type text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

alter table public.users enable row level security;
alter table public.markets enable row level security;
alter table public.records enable row level security;
alter table public.notifications enable row level security;

-- Helpers: the app should inject role via JWT custom claim in production.
-- For prototype compatibility, these policies are intentionally simple and can be tightened later.

drop policy if exists "users_read_self_or_admin" on public.users;
create policy "users_read_self_or_admin"
on public.users for select
using (
  auth.uid() = auth_user_id
  or coalesce((auth.jwt() ->> 'role'), '') in ('ADMIN', 'SUPERVISEUR')
);

drop policy if exists "markets_read_all_authenticated" on public.markets;
create policy "markets_read_all_authenticated"
on public.markets for select
using (auth.uid() is not null);

drop policy if exists "records_read_all_authenticated" on public.records;
create policy "records_read_all_authenticated"
on public.records for select
using (auth.uid() is not null);

drop policy if exists "records_insert_by_service_role" on public.records;
create policy "records_insert_by_service_role"
on public.records for insert
with check (
  auth.uid() is not null
  and (
    coalesce((auth.jwt() ->> 'role'), '') in ('ADMIN', 'SUPERVISEUR')
    or coalesce((auth.jwt() ->> 'role'), '') = service_role
  )
);

drop policy if exists "records_update_draft_only" on public.records;
create policy "records_update_draft_only"
on public.records for update
using (
  status = 'DRAFT'
  and (
    coalesce((auth.jwt() ->> 'role'), '') in ('ADMIN', 'SUPERVISEUR')
    or coalesce((auth.jwt() ->> 'role'), '') = service_role
  )
)
with check (
  (
    status = 'DRAFT'
    or (status = 'SUBMITTED' and locked_at is null)
    or (status = 'LOCKED')
  )
);

drop policy if exists "notifications_read_by_role" on public.notifications;
create policy "notifications_read_by_role"
on public.notifications for select
using (
  coalesce((auth.jwt() ->> 'role'), '') = to_role
  or coalesce((auth.jwt() ->> 'role'), '') in ('ADMIN', 'SUPERVISEUR')
);

-- Seed minimal markets for templates/sites
insert into public.markets (id, name, market_date, location)
values
  ('nzeng-ayong', 'Nzeng-Ayong', current_date, 'Libreville'),
  ('akanda', 'Akanda', current_date, 'Akanda'),
  ('owendo', 'Owendo', current_date, 'Owendo')
on conflict (id) do nothing;

