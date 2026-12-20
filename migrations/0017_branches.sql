-- Branches inside an existing business. Attendance and pay rows are not rewritten.

create table if not exists branches (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  name text not null,
  code text not null,
  address text not null default '',
  phone text not null default '',
  email text not null default '',
  status text not null default 'active',
  manager_id text references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (org_id, code)
);
create index if not exists branches_org_idx on branches (org_id, status);

alter table profiles add column if not exists branch_id text references branches(id) on delete set null;
create index if not exists profiles_branch_idx on profiles (branch_id);

create table if not exists branch_transfers (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  profile_id text not null references profiles(id) on delete cascade,
  from_branch_id text references branches(id) on delete set null,
  to_branch_id text not null references branches(id) on delete restrict,
  transferred_on date not null default current_date,
  authorized_by text references profiles(id) on delete set null,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists branch_transfers_profile_idx on branch_transfers (profile_id, transferred_on desc);
create index if not exists branch_transfers_org_idx on branch_transfers (org_id, transferred_on desc);

insert into branches (id, org_id, name, code, address, status)
select 'br_main_' || o.id, o.id, 'Main', 'MAIN', coalesce(o.city, ''), 'active'
from organizations o
where not exists (select 1 from branches b where b.org_id = o.id);

update profiles p
set branch_id = (
  select b.id from branches b where b.org_id = p.org_id and b.code = 'MAIN' limit 1
)
where p.branch_id is null;

select enable_org_rls('branches'::regclass);
select enable_org_rls('branch_transfers'::regclass);

grant select, insert, update, delete on branches, branch_transfers to tronx_app;
alter default privileges in schema public grant select, insert, update, delete on tables to tronx_app;
