-- Shared schedule (single row)
create table if not exists public.schedule_state (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  version int not null default 1,
  updated_at timestamptz not null default now()
);

-- Session tokens (issued after password check on server)
create table if not exists public.sessions (
  token uuid primary key default gen_random_uuid(),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Audit log + full snapshots for restore
create table if not exists public.audit_log (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  action text not null,
  summary text,
  snapshot jsonb not null
);

create index if not exists audit_log_created_at_idx on public.audit_log (created_at desc);

-- Seed empty schedule row
insert into public.schedule_state (id, data, version)
values (1, '{}'::jsonb, 1)
on conflict (id) do nothing;

-- RLS: block direct client access; edge functions use service role
alter table public.schedule_state enable row level security;
alter table public.sessions enable row level security;
alter table public.audit_log enable row level security;

-- Realtime optional (service updates only via edge functions)
alter publication supabase_realtime add table public.schedule_state;
