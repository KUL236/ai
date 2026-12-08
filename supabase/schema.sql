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
