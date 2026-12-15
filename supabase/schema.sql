-- NameParty database schema (Supabase / Postgres).
-- Run once in the Supabase SQL editor, or with `psql "$DATABASE_URL" -f supabase/schema.sql`.

create extension if not exists pgcrypto;

create table if not exists public.events (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,
  title          text not null check (char_length(title) >= 3),
  admin_key_hash text not null,                 -- sha256 of the admin key; the key itself is never stored
  is_open        boolean not null default true,
  close_at       timestamptz,                   -- auto-close time, if the host set one
  close_minutes  integer check (close_minutes between 1 and 1440),
  closed_at      timestamptz,
  created_at     timestamptz not null default now()
);

create table if not exists public.submissions (
  id             uuid primary key default gen_random_uuid(),
  event_id       uuid not null references public.events (id) on delete cascade,
  guest_name     text not null,
  baby_name      text not null,
  baby_name_norm text not null,                 -- lower-cased, single-spaced; used to group duplicates
  gender         text check (gender in ('neutral', 'boy', 'girl', 'prefer_not')),
  notes          text,
  created_at     timestamptz not null default now()
);

create index if not exists submissions_event_id_created_at_idx
  on public.submissions (event_id, created_at desc);

-- The app talks to the database only from the server, with the service-role key.
-- Row Level Security with no policies keeps the anon key from reading or writing anything.
alter table public.events enable row level security;
alter table public.submissions enable row level security;
