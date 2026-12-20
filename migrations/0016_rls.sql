-- Tenant isolation inside Postgres. The application user is forced through
-- these policies, so a query that forgets org_id cannot see another business.
-- app.bypass is set only for sign-in lookup, invitation tokens, and the super admin.

create or replace function app_org() returns text
language sql stable as $$
  select nullif(current_setting('app.org_id', true), '');
$$;

create or replace function app_bypass() returns boolean
language sql stable as $$
  select current_setting('app.bypass', true) = 'on';
$$;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'tronx_app') then
    create role tronx_app nologin nosuperuser nobypassrls;
  end if;
end $$;

grant tronx_app to current_user;

create or replace function enable_org_rls(target regclass) returns void
language plpgsql as $$
begin
  execute format('alter table %s enable row level security', target);
  execute format('alter table %s force row level security', target);
  execute format('drop policy if exists tenant_isolation on %s', target);
  execute format(
    'create policy tenant_isolation on %s using (app_bypass() or org_id = app_org()) with check (app_bypass() or org_id = app_org())',
    target
  );
end $$;

select enable_org_rls('profiles'::regclass);
select enable_org_rls('teams'::regclass);
select enable_org_rls('projects'::regclass);
select enable_org_rls('tasks'::regclass);
select enable_org_rls('comments'::regclass);
select enable_org_rls('channels'::regclass);
select enable_org_rls('attachments'::regclass);
select enable_org_rls('notifications'::regclass);
select enable_org_rls('time_entries'::regclass);
select enable_org_rls('calendar_events'::regclass);
select enable_org_rls('activity_logs'::regclass);
select enable_org_rls('audit_logs'::regclass);
select enable_org_rls('departments'::regclass);
select enable_org_rls('announcements'::regclass);
select enable_org_rls('meetings'::regclass);
select enable_org_rls('invitations'::regclass);
select enable_org_rls('executive_onboardings'::regclass);
select enable_org_rls('leads'::regclass);
select enable_org_rls('lead_activities'::regclass);
select enable_org_rls('finance_entries'::regclass);
select enable_org_rls('clients'::regclass);
select enable_org_rls('client_work'::regclass);
select enable_org_rls('client_letters'::regclass);
select enable_org_rls('sales_updates'::regclass);
select enable_org_rls('automations'::regclass);
select enable_org_rls('automation_runs'::regclass);
select enable_org_rls('attendance'::regclass);
select enable_org_rls('pay_profiles'::regclass);
select enable_org_rls('pay_entries'::regclass);
select enable_org_rls('floor_sales'::regclass);
select enable_org_rls('wfh_requests'::regclass);
select enable_org_rls('expense_claims'::regclass);
select enable_org_rls('wall_posts'::regclass);
select enable_org_rls('holidays'::regclass);
select enable_org_rls('leave_requests'::regclass);

alter table organizations enable row level security;
alter table organizations force row level security;
drop policy if exists tenant_isolation on organizations;
create policy tenant_isolation on organizations
  using (app_bypass() or id = app_org())
  with check (app_bypass() or id = app_org());

create or replace function enable_expr_rls(target regclass, expr text) returns void
language plpgsql as $$
begin
  execute format('alter table %s enable row level security', target);
  execute format('alter table %s force row level security', target);
  execute format('drop policy if exists tenant_isolation on %s', target);
  execute format('create policy tenant_isolation on %s using (%s) with check (%s)', target, expr, expr);
end $$;

select enable_expr_rls('team_members'::regclass,
  'app_bypass() or (exists (select 1 from teams t where t.id = team_members.team_id and t.org_id = app_org()) and exists (select 1 from profiles p where p.id = team_members.profile_id and p.org_id = app_org()))');
select enable_expr_rls('project_members'::regclass,
  'app_bypass() or (exists (select 1 from projects p where p.id = project_members.project_id and p.org_id = app_org()) and exists (select 1 from profiles pr where pr.id = project_members.profile_id and pr.org_id = app_org()))');
select enable_expr_rls('milestones'::regclass,
  'app_bypass() or exists (select 1 from projects p where p.id = milestones.project_id and p.org_id = app_org())');
select enable_expr_rls('task_dependencies'::regclass,
  'app_bypass() or (exists (select 1 from tasks t where t.id = task_dependencies.task_id and t.org_id = app_org()) and exists (select 1 from tasks d where d.id = task_dependencies.depends_on_id and d.org_id = app_org()))');
select enable_expr_rls('checklist_items'::regclass,
  'app_bypass() or exists (select 1 from tasks t where t.id = checklist_items.task_id and t.org_id = app_org())');
select enable_expr_rls('channel_members'::regclass,
  'app_bypass() or exists (select 1 from channels c where c.id = channel_members.channel_id and c.org_id = app_org())');
select enable_expr_rls('messages'::regclass,
  'app_bypass() or exists (select 1 from channels c where c.id = messages.channel_id and c.org_id = app_org())');
select enable_expr_rls('message_reactions'::regclass,
  'app_bypass() or exists (select 1 from messages m join channels c on c.id = m.channel_id where m.id = message_reactions.message_id and c.org_id = app_org())');
select enable_expr_rls('meeting_participants'::regclass,
  'app_bypass() or exists (select 1 from meetings m where m.id = meeting_participants.meeting_id and m.org_id = app_org())');
select enable_expr_rls('onboarding_steps'::regclass,
  'app_bypass() or exists (select 1 from executive_onboardings b where b.id = onboarding_steps.onboarding_id and b.org_id = app_org())');
select enable_expr_rls('automation_dedupe'::regclass,
  'app_bypass() or exists (select 1 from automations a where a.id = automation_dedupe.automation_id and a.org_id = app_org())');
select enable_expr_rls('channel_typing'::regclass,
  'app_bypass() or exists (select 1 from channels c where c.id = channel_typing.channel_id and c.org_id = app_org())');
select enable_expr_rls('wall_reactions'::regclass,
  'app_bypass() or exists (select 1 from wall_posts w where w.id = wall_reactions.post_id and w.org_id = app_org())');
select enable_expr_rls('user_preferences'::regclass,
  'app_bypass() or exists (select 1 from profiles p where p.id = user_preferences.profile_id and p.org_id = app_org())');

grant select, insert, update, delete on all tables in schema public to tronx_app;
revoke all on table "session", "account", "verification" from tronx_app;
grant select, update on table "user" to tronx_app;
do $$
begin
  if exists (select 1 from pg_class where relname = '_migrations' and relkind = 'r') then
    execute 'revoke all on table _migrations from tronx_app';
  end if;
end $$;
