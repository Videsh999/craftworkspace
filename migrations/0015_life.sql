-- Away days, claims, the company wall, and holidays.

create table if not exists wfh_requests (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  profile_id text not null references profiles(id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  reason text not null,
  status text not null default 'pending',
  reviewed_by text references profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists wfh_org_status_idx on wfh_requests (org_id, status);
create index if not exists wfh_profile_idx on wfh_requests (profile_id, created_at desc);

create table if not exists expense_claims (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  profile_id text not null references profiles(id) on delete cascade,
  category text not null,
  amount int not null,
  note text not null default '',
  spent_on date not null,
  status text not null default 'pending',
  reviewed_by text references profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists expense_org_idx on expense_claims (org_id, status);
create index if not exists expense_profile_idx on expense_claims (profile_id, created_at desc);

create table if not exists wall_posts (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  author_id text not null references profiles(id) on delete cascade,
  body text not null,
  praise_id text references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists wall_org_idx on wall_posts (org_id, created_at desc);

create table if not exists wall_reactions (
  post_id text not null references wall_posts(id) on delete cascade,
  profile_id text not null references profiles(id) on delete cascade,
  primary key (post_id, profile_id)
);

create table if not exists holidays (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  name text not null,
  observed_on date not null
);
create unique index if not exists holidays_org_day_idx on holidays (org_id, observed_on, name);
create index if not exists holidays_org_idx on holidays (org_id, observed_on);
