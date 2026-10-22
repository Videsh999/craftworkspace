-- Client desk, sales updates, and stored file bytes.

create table if not exists clients (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  lead_id text references leads(id) on delete set null,
  name text not null,
  company text not null default '',
  email text,
  phone text,
  status text not null default 'onboarding',
  requirements text not null default '',
  owner_id text references profiles(id) on delete set null,
  notes text not null default '',
  started_at timestamptz not null default now()
);
create index if not exists clients_org_idx on clients (org_id, status);

create table if not exists client_work (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  client_id text not null references clients(id) on delete cascade,
  title text not null,
  requirement text not null default '',
  owner_id text references profiles(id) on delete set null,
  percent integer not null default 0,
  status text not null default 'todo',
  position integer not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists client_work_client_idx on client_work (client_id, position);

create table if not exists client_letters (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  client_id text not null references clients(id) on delete cascade,
  kind text not null,
  subject text not null,
  body text not null default '',
  amount_inr integer,
  status text not null default 'issued',
  issued_by text references profiles(id) on delete set null,
  issued_at timestamptz not null default now()
);
create index if not exists client_letters_client_idx on client_letters (client_id, issued_at desc);

create table if not exists sales_updates (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  lead_id text references leads(id) on delete set null,
  client_id text references clients(id) on delete set null,
  actor_id text references profiles(id) on delete set null,
  title text not null,
  body text not null default '',
  next_step text not null default '',
  met_at timestamptz not null default now()
);
create index if not exists sales_updates_org_idx on sales_updates (org_id, met_at desc);

alter table attachments add column if not exists content_b64 text;
alter table attachments add column if not exists client_id text;
