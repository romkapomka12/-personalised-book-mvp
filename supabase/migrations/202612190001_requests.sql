-- Guest request intake. All access is through the server's privileged client.
begin;

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  idempotency_key uuid not null unique,
  fingerprint text not null check (length(fingerprint) = 64),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','reviewing','waiting','in_progress','preview_sent','completed','cancelled')),
  email text not null check (length(email) between 3 and 254),
  parent_name text not null default '' check (length(parent_name) <= 100),
  child_name text not null check (length(btrim(child_name)) between 1 and 60),
  child_age integer not null check (child_age between 3 and 8),
  book_language text not null check (book_language in ('uk','en')),
  book_theme text not null check (book_theme in ('space','forest','dinosaurs')),
  child_interests text not null default '' check (length(child_interests) <= 500),
  notification_status text not null default 'pending' check (notification_status in ('pending','sending','sent','failed')),
  notification_attempted_at timestamptz,
  notification_finished_at timestamptz
);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique references public.requests(id) on delete cascade,
  policy_version text not null,
  accepted_at timestamptz not null default now(),
  purpose text not null default 'request_review' check (purpose = 'request_review')
);

create table public.request_rate_limits (
  rate_key text primary key check (length(rate_key) = 64),
  window_started_at timestamptz not null default now(),
  attempts integer not null default 1 check (attempts > 0)
);

alter table public.requests enable row level security;
alter table public.consents enable row level security;
alter table public.request_rate_limits enable row level security;
revoke all on public.requests, public.consents, public.request_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.requests, public.consents, public.request_rate_limits to service_role;
create index request_rate_limits_expiry on public.request_rate_limits(window_started_at);

create function public.save_book_request(
  p_input jsonb, p_key uuid, p_fingerprint text, p_rate_key text, p_policy_version text
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  existing public.requests%rowtype;
  new_id uuid;
  attempt_count integer;
begin
  -- Serialize identical operation keys across every server instance.
  perform pg_advisory_xact_lock(hashtextextended(p_key::text, 0));
  select * into existing from public.requests where idempotency_key = p_key;
  if found then
    if existing.fingerprint <> p_fingerprint then
      raise exception 'IDEMPOTENCY_CONFLICT';
    end if;
    return jsonb_build_object('request_id', existing.id, 'created', false, 'notification_status', existing.notification_status);
  end if;

  if p_input->'privacyConsent' is distinct from 'true'::jsonb
     or coalesce(p_input->>'company', '') <> ''
     or coalesce(p_policy_version, '') = '' then
    raise exception 'INVALID_CONSENT_OR_SPAM';
  end if;

  -- Fixed 15-minute window, 5 new operations; exact retries do not consume quota.
  insert into public.request_rate_limits as limits (rate_key) values (p_rate_key)
  on conflict (rate_key) do update set
    attempts = case when limits.window_started_at <= now() - interval '15 minutes' then 1 else limits.attempts + 1 end,
    window_started_at = case when limits.window_started_at <= now() - interval '15 minutes' then now() else limits.window_started_at end
  returning attempts into attempt_count;
  if attempt_count > 5 then raise exception 'RATE_LIMIT'; end if;
  delete from public.request_rate_limits where window_started_at < now() - interval '24 hours';

  insert into public.requests (
    idempotency_key, fingerprint, email, parent_name, child_name, child_age, book_language, book_theme, child_interests
  ) values (
    p_key, p_fingerprint, p_input->>'email', coalesce(p_input->>'parentName',''),
    p_input->>'childName', (p_input->>'childAge')::integer, p_input->>'bookLanguage',
    p_input->>'bookTheme', coalesce(p_input->>'childInterests','')
  ) returning id into new_id;
  insert into public.consents (request_id, policy_version) values (new_id, p_policy_version);
  return jsonb_build_object('request_id', new_id, 'created', true, 'notification_status', 'pending');
end;
$$;

create function public.claim_request_notification(p_request_id uuid)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  update public.requests set notification_status = 'sending', notification_attempted_at = now()
  where id = p_request_id and notification_status = 'pending';
  return found;
end;
$$;

create function public.finish_request_notification(p_request_id uuid, p_status text)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if p_status not in ('sent', 'failed') then raise exception 'INVALID_STATUS'; end if;
  update public.requests set notification_status = p_status, notification_finished_at = now()
  where id = p_request_id and notification_status = 'sending';
end;
$$;

revoke all on function public.save_book_request(jsonb, uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.claim_request_notification(uuid) from public, anon, authenticated;
revoke all on function public.finish_request_notification(uuid, text) from public, anon, authenticated;
grant execute on function public.save_book_request(jsonb, uuid, text, text, text) to service_role;
grant execute on function public.claim_request_notification(uuid) to service_role;
grant execute on function public.finish_request_notification(uuid, text) to service_role;

commit;
