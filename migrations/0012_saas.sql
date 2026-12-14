-- Multi-business portals, attendance, pay, and the floor book.

alter table organizations add column if not exists business_type text not null default 'software';
alter table organizations add column if not exists city text not null default '';

create table if not exists attendance (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  profile_id text not null references profiles(id) on delete cascade,
  clock_in timestamptz not null default now(),
  clock_out timestamptz,
  note text not null default ''
);
create index if not exists attendance_profile_idx on attendance (profile_id, clock_in desc);
create index if not exists attendance_open_idx on attendance (profile_id) where clock_out is null;

create table if not exists pay_profiles (
  profile_id text primary key references profiles(id) on delete cascade,
  org_id text not null references organizations(id) on delete cascade,
  monthly_pay integer not null default 0
);

create table if not exists pay_entries (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  profile_id text not null references profiles(id) on delete cascade,
  amount integer not null,
  note text not null default '',
  paid_on date not null default current_date,
  created_by text references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists pay_entries_profile_idx on pay_entries (profile_id, paid_on desc);

create table if not exists floor_sales (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  profile_id text not null references profiles(id) on delete cascade,
  label text not null,
  amount integer not null default 0,
  kind text not null default 'bill',
  sold_at timestamptz not null default now()
);
create index if not exists floor_sales_org_idx on floor_sales (org_id, sold_at desc);
