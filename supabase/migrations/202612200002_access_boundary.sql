-- Explicit privileges for projects with automatic API grants disabled.
begin;
grant usage on schema public to service_role;
revoke all on public.requests, public.consents, public.request_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.requests, public.consents, public.request_rate_limits to service_role;
alter table public.requests enable row level security;
alter table public.consents enable row level security;
alter table public.request_rate_limits enable row level security;

-- No browser ownership model exists in v0.5. Deny every guest/user operation.
-- These restrictive policies also guard against a later accidental permissive policy.
create policy requests_deny_browser on public.requests as restrictive for all to anon, authenticated using (false) with check (false);
create policy consents_deny_browser on public.consents as restrictive for all to anon, authenticated using (false) with check (false);
create policy rate_limits_deny_browser on public.request_rate_limits as restrictive for all to anon, authenticated using (false) with check (false);

create function public.verify_request_security() returns jsonb
language sql security invoker set search_path = '' as $$
  select jsonb_build_object(
    'rls_enabled', (select count(*) = 3 and bool_and(c.relrowsecurity) from pg_catalog.pg_class c
      join pg_catalog.pg_namespace n on n.oid=c.relnamespace where n.nspname='public'
      and c.relname in ('requests','consents','request_rate_limits')),
    'browser_table_access_denied', (select bool_and(
      not has_table_privilege('anon', t, 'SELECT,INSERT,UPDATE,DELETE') and
      not has_table_privilege('authenticated', t, 'SELECT,INSERT,UPDATE,DELETE'))
      from unnest(array['public.requests','public.consents','public.request_rate_limits']) t),
    'server_table_access_granted', (select bool_and(
      has_table_privilege('service_role', t, 'SELECT') and has_table_privilege('service_role', t, 'INSERT') and
      has_table_privilege('service_role', t, 'UPDATE') and has_table_privilege('service_role', t, 'DELETE'))
      from unnest(array['public.requests','public.consents','public.request_rate_limits']) t),
    'server_schema_access_granted', has_schema_privilege('service_role', 'public', 'USAGE'),
    'server_role_bypasses_rls', (select rolbypassrls from pg_catalog.pg_roles where rolname='service_role'),
    'browser_rpc_access_denied', (select bool_and(
      not has_function_privilege('anon', f, 'EXECUTE') and not has_function_privilege('authenticated', f, 'EXECUTE'))
      from unnest(array['public.save_book_request(jsonb,uuid,text,text,text)',
        'public.claim_request_notification(uuid)', 'public.finish_request_notification(uuid,text)',
        'public.verify_request_security()']) f),
    'server_rpc_access_granted', (select bool_and(has_function_privilege('service_role', f, 'EXECUTE'))
      from unnest(array['public.save_book_request(jsonb,uuid,text,text,text)',
        'public.claim_request_notification(uuid)', 'public.finish_request_notification(uuid,text)',
        'public.verify_request_security()']) f),
    'explicit_browser_policies', (select count(*) = 3 from pg_catalog.pg_policy
      where polname in ('requests_deny_browser','consents_deny_browser','rate_limits_deny_browser'))
  );
$$;

revoke all on function public.save_book_request(jsonb, uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.claim_request_notification(uuid) from public, anon, authenticated;
revoke all on function public.finish_request_notification(uuid, text) from public, anon, authenticated;
revoke all on function public.verify_request_security() from public, anon, authenticated;
grant execute on function public.save_book_request(jsonb, uuid, text, text, text) to service_role;
grant execute on function public.claim_request_notification(uuid) to service_role;
grant execute on function public.finish_request_notification(uuid, text) to service_role;
grant execute on function public.verify_request_security() to service_role;
commit;
