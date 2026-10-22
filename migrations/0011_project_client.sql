alter table projects add column if not exists client_id text references clients(id) on delete set null;
create index if not exists projects_client_idx on projects (client_id);
