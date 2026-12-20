-- 0017 created tables after the original grant. Repeat the grant so a database
-- that already applied 0017 still lets the application role read them.
grant select, insert, update, delete on branches, branch_transfers to tronx_app;
