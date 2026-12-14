-- Employee self-service leave.

create table if not exists leave_requests (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  profile_id text not null references profiles(id) on delete cascade,
  kind text not null,
  starts_on date not null,
  ends_on date not null,
  reason text not null default '',
  status text not null default 'pending',
  reviewed_by text references profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists leave_profile_idx on leave_requests (profile_id, created_at desc);
create index if not exists leave_org_status_idx on leave_requests (org_id, status);
