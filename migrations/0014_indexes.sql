-- Indexes for the lookups the app actually runs on every click.

create index if not exists profiles_email_lower_idx
  on profiles (lower(email))
  where email is not null and email <> '';

create index if not exists profiles_work_email_lower_idx
  on profiles (lower(work_email))
  where work_email is not null and work_email <> '';

create index if not exists profiles_org_role_idx
  on profiles (org_id, role, created_at);

create index if not exists profiles_org_status_idx
  on profiles (org_id, status);

create index if not exists team_members_profile_idx
  on team_members (profile_id);

create index if not exists teams_lead_idx
  on teams (lead_id)
  where lead_id is not null;

create index if not exists tasks_open_org_idx
  on tasks (org_id, status, due_date)
  where parent_id is null;

create index if not exists tasks_assignee_open_idx
  on tasks (assignee_id, status)
  where parent_id is null;

create index if not exists tasks_org_created_idx
  on tasks (org_id, assignee_id, created_at)
  where parent_id is null;

create index if not exists projects_org_status_idx
  on projects (org_id, status);

create index if not exists attendance_org_clock_idx
  on attendance (org_id, clock_in);

create index if not exists pay_profiles_org_idx
  on pay_profiles (org_id);

create index if not exists pay_entries_org_paid_idx
  on pay_entries (org_id, paid_on);

create index if not exists notifications_unread_idx
  on notifications (profile_id, created_at desc)
  where read = false;

create index if not exists time_entries_open_idx
  on time_entries (profile_id)
  where ended_at is null;

create index if not exists account_provider_idx
  on "account" ("providerId", "accountId");
