-- Read-only: metadata for the pre-existing automatic-RLS event trigger.
select p.proname, p.prorettype::regtype::text as return_type,
       p.prosecdef as security_definer, pg_get_userbyid(p.proowner) as owner,
       has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
       exists(select 1 from pg_catalog.pg_event_trigger e where e.evtfoid=p.oid) as attached_event_trigger
from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname='rls_auto_enable';
