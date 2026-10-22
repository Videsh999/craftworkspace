-- Company workflows: rules that run when work actually moves.

create table if not exists automations (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  name text not null,
  description text not null default '',
  trigger text not null,
  condition_json text not null default '{}',
  actions_json text not null default '[]',
  enabled boolean not null default true,
  builtin boolean not null default false,
  created_by text references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists automations_org_idx on automations (org_id, enabled);

create table if not exists automation_runs (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  automation_id text not null references automations(id) on delete cascade,
  status text not null default 'ok',
  summary text not null default '',
  subject text not null default '',
  href text not null default '',
  actor_id text references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists automation_runs_org_idx on automation_runs (org_id, created_at desc);

create table if not exists automation_dedupe (
  automation_id text not null references automations(id) on delete cascade,
  dedupe_key text not null,
  created_at timestamptz not null default now(),
  primary key (automation_id, dedupe_key)
);
