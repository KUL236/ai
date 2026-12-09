create extension if not exists pgcrypto;

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  prompt text not null,
  status text not null default 'queued',   -- queued | running | done | failed
  result text,
  created_at timestamptz default now()
);

create table if not exists steps (
  id bigserial primary key,
  task_id uuid references tasks(id) on delete cascade,
  n int not null,
  thought text,
  action text,
  input jsonb,
  observation text,
  provider text,
  created_at timestamptz default now()
);

create table if not exists files (
  id bigserial primary key,
  task_id uuid references tasks(id) on delete cascade,
  path text not null,
  content text not null,
  updated_at timestamptz default now(),
  unique (task_id, path)
);

-- RLS on, koi policy nahi: sirf service key (server) access kar sakti hai.
alter table tasks enable row level security;
alter table steps enable row level security;
alter table files enable row level security;

-- Naye Supabase projects SQL se bani tables ko API roles ko automatically grant nahi karte.
-- service_role ko access do (warna "permission denied for table tasks" aata hai).
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
