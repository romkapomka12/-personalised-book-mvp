-- LOCAL PROPOSAL ONLY. Apply to hosted DEV only after separate owner approval.
-- Preserve legacy sent rows/old callers; never infer delivery or rewrite history.
begin;

alter table public.requests drop constraint requests_notification_status_check;
alter table public.requests add constraint requests_notification_status_check
  check (notification_status in ('pending','sending','sent','accepted','failed','unknown'));

create or replace function public.finish_request_notification(p_request_id uuid, p_status text)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if p_status is null or p_status not in ('sent','accepted','failed','unknown') then
    raise exception 'INVALID_STATUS';
  end if;
  update public.requests set notification_status = p_status, notification_finished_at = now()
  where id = p_request_id and notification_status = 'sending';
  if not found then raise exception 'NOTIFICATION_STATE_CONFLICT'; end if;
end;
$$;

-- Existing restrictive browser policies remain unchanged. Restate the boundary.
alter table public.requests enable row level security;
revoke all on public.requests from public, anon, authenticated;
grant select, insert, update, delete on public.requests to service_role;
revoke all on function public.finish_request_notification(uuid,text) from public, anon, authenticated;
grant execute on function public.finish_request_notification(uuid,text) to service_role;

commit;
