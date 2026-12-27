-- LEGACY / INACTIVE REFERENCE SCHEMA (Supabase / PostgreSQL)
-- The active backend for Nineveh Smart Afforestation Map is Firebase / Firestore
-- (see firebase-applet-config.json, firestore.rules, and src/lib/firebase.ts).
-- This schema is archived strictly as an optional historical reference.

-- Nineveh Smart Afforestation Map — Citizen Reports Schema (Supabase / PostgreSQL)
-- Supports community-suggested planting sites with strict Row-Level Security (RLS).
-- All public submissions are forced to status = 'pending' until moderated.

create extension if not exists pgcrypto;

create table if not exists public.citizen_reports (
  id uuid primary key default gen_random_uuid(),
  district_name text not null check (char_length(trim(district_name)) between 2 and 120),
  site_type text not null check (site_type in ('street', 'school', 'empty_lot', 'park')),
  water_nearby boolean not null default false,
  description text not null check (char_length(trim(description)) between 5 and 600),
  lat double precision not null check (lat between 35.5 and 37.5),
  lng double precision not null check (lng between 42.0 and 44.5),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- Index for fast map/status queries
create index if not exists idx_citizen_reports_status_created
  on public.citizen_reports (status, created_at desc);

-- Enable Row-Level Security
alter table public.citizen_reports enable row level security;

-- 1. Public can read only approved reports (moderated)
drop policy if exists "Public read approved reports" on public.citizen_reports;
create policy "Public read approved reports"
  on public.citizen_reports
  for select
  using (status = 'approved');

-- 2. Public can submit new reports ONLY with status = 'pending'
drop policy if exists "Public insert pending reports" on public.citizen_reports;
create policy "Public insert pending reports"
  on public.citizen_reports
  for insert
  with check (status = 'pending');

-- 3. Authenticated admins/moderators can manage all rows (configure claim or role as needed)
drop policy if exists "Authenticated manage reports" on public.citizen_reports;
create policy "Authenticated manage reports"
  on public.citizen_reports
  for all
  to authenticated
  using (auth.jwt() ->> 'role' = 'service_role')
  with check (auth.jwt() ->> 'role' = 'service_role');
