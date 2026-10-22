-- Latest update an employee leaves on a piece of client work.
alter table client_work add column if not exists note text not null default '';
