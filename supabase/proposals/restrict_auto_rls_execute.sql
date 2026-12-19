-- PROPOSAL ONLY: not applied and not part of the migration directory.
-- On approval, create a CLI migration containing this SQL, preview, then apply.
-- Keep the existing event trigger, function body, owner and SECURITY DEFINER.
begin;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
commit;
