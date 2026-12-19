-- The hosted project's automatic-RLS event trigger predates this application.
-- Fresh databases without that optional infrastructure need no privilege change.
begin;
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;
commit;
