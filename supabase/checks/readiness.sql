-- Read-only metadata inspection. No customer rows or schema changes.
select current_database() as database_name,
       to_regclass('public.requests') is not null as requests_exists,
       to_regclass('public.consents') is not null as consents_exists,
       to_regclass('public.request_rate_limits') is not null as rate_limits_exists,
       to_regprocedure('public.verify_request_security()') is not null as security_audit_exists;

select c.relname as table_name, c.relrowsecurity as rls_enabled,
       has_table_privilege('anon', c.oid, 'SELECT,INSERT,UPDATE,DELETE') as anon_any_access,
       has_table_privilege('authenticated', c.oid, 'SELECT,INSERT,UPDATE,DELETE') as authenticated_any_access,
       has_table_privilege('service_role', c.oid, 'SELECT') as server_select,
       has_table_privilege('service_role', c.oid, 'INSERT') as server_insert,
       has_table_privilege('service_role', c.oid, 'UPDATE') as server_update
from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in ('requests','consents','request_rate_limits')
order by c.relname;

select tablename, policyname, roles, permissive, cmd
from pg_catalog.pg_policies
where schemaname='public' and tablename in ('requests','consents','request_rate_limits')
order by tablename, policyname;
