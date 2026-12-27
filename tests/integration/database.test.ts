import { PGlite } from '@electric-sql/pglite';
import { readFile, readdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { syntheticRequest } from '../fixtures';
import { saveRequest } from '../../src/server/requests/service';
import type { NotificationOutcome, NotificationStatus, RequestRepository } from '../../src/server/requests/types';

// Runs the actual migration on embedded PostgreSQL, without a hosted account.
const db = new PGlite();
const fingerprint = 'a'.repeat(64);
const rate = () => randomUUID().replaceAll('-', '').repeat(2);
async function save(key: string = randomUUID(), rateKey = rate(), print = fingerprint, input = syntheticRequest) {
  const result = await db.query<{ saved: { request_id: string; created: boolean; notification_status: string } }>(
    'select public.save_book_request($1::jsonb, $2::uuid, $3, $4, $5) as saved',
    [JSON.stringify(input), key, print, rateKey, '2026-12-19']);
  return result.rows[0].saved;
}
beforeAll(async () => {
  await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
  const directory = new URL('../../supabase/migrations/', import.meta.url);
  for (const file of (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort()) {
    await db.exec(await readFile(new URL(file, directory), 'utf8'));
  }
}, 60_000);
afterAll(async () => { await db.close(); });

describe('PostgreSQL request contract', () => {
  it('revokes browser execution of the optional auto-RLS function while preserving its trigger', async () => {
    await db.exec(`
      create function public.rls_auto_enable() returns event_trigger
      language plpgsql security definer set search_path = '' as $$
      declare command record;
      begin
        for command in select * from pg_catalog.pg_event_trigger_ddl_commands() loop
          if command.command_tag = 'CREATE TABLE' and command.schema_name = 'public' then
            execute format('alter table %s enable row level security', command.object_identity);
          end if;
        end loop;
      end; $$;
      create event trigger test_auto_rls on ddl_command_end when tag in ('CREATE TABLE')
      execute function public.rls_auto_enable();
    `);
    try {
      const definition = () => db.query("select pg_get_functiondef('public.rls_auto_enable()'::regprocedure) as definition");
      const before = await definition();
      await db.exec(await readFile(new URL('../../supabase/migrations/20261219231519_restrict_auto_rls_execute.sql', import.meta.url), 'utf8'));
      expect((await definition()).rows).toEqual(before.rows);
      expect((await db.query(`select
        has_function_privilege('anon','public.rls_auto_enable()','EXECUTE') as anon_execute,
        has_function_privilege('authenticated','public.rls_auto_enable()','EXECUTE') as authenticated_execute,
        has_function_privilege(current_user,'public.rls_auto_enable()','EXECUTE') as owner_execute
      `)).rows).toEqual([{ anon_execute: false, authenticated_execute: false, owner_execute: true }]);
      await db.exec('create table public.test_auto_rls_table (id integer)');
      expect((await db.query("select relrowsecurity from pg_catalog.pg_class where oid='public.test_auto_rls_table'::regclass")).rows)
        .toEqual([{ relrowsecurity: true }]);
    } finally {
      await db.exec('drop event trigger test_auto_rls; drop function public.rls_auto_enable(); drop table if exists public.test_auto_rls_table;');
    }
  });
  it('verifies explicit grants, browser deny policies and all RPC privileges', async () => {
    await db.exec('set role service_role');
    try {
      const result = await db.query<{ audit: Record<string, boolean> }>('select public.verify_request_security() as audit');
      expect(Object.keys(result.rows[0].audit)).toHaveLength(8);
      expect(Object.values(result.rows[0].audit).every((value) => value === true)).toBe(true);
    } finally { await db.exec('reset role'); }
  });
  it('persists one request with one versioned consent', async () => {
    const saved = await save();
    const rows = await db.query('select r.child_name, c.policy_version from public.requests r join public.consents c on c.request_id=r.id where r.id=$1', [saved.request_id]);
    expect(rows.rows).toEqual([{ child_name: syntheticRequest.childName, policy_version: '2026-12-19' }]);
  });
  it('replays with the same ID and rejects changed data', async () => {
    const key = randomUUID(); const first = await save(key);
    expect(await save(key)).toMatchObject({ request_id: first.request_id, created: false });
    await expect(save(key, rate(), 'b'.repeat(64))).rejects.toThrow('IDEMPOTENCY_CONFLICT');
  });
  it('serializes repeated requests into one row and one consent', async () => {
    const key = randomUUID();
    const responses = await Promise.all(Array.from({ length: 8 }, () => save(key)));
    expect(new Set(responses.map((r) => r.request_id)).size).toBe(1);
    expect(responses.filter((r) => r.created)).toHaveLength(1);
  });
  it('rolls back the entire operation when a consent insert fails', async () => {
    await db.exec("create function public.test_reject_consent() returns trigger language plpgsql as $$ begin raise exception 'TEST_ROLLBACK'; end $$; create trigger test_reject before insert on public.consents for each row execute function public.test_reject_consent();");
    const key = randomUUID();
    try { await expect(save(key)).rejects.toThrow('TEST_ROLLBACK'); }
    finally { await db.exec('drop trigger test_reject on public.consents; drop function public.test_reject_consent();'); }
    expect((await db.query('select id from public.requests where idempotency_key=$1', [key])).rows).toHaveLength(0);
  });
  it('limits new operations across clients and allows exact retries', async () => {
    const rateKey = rate(); const firstKey = randomUUID(); await save(firstKey, rateKey);
    for (let i = 0; i < 4; i++) await save(randomUUID(), rateKey);
    await expect(save(randomUUID(), rateKey)).rejects.toThrow('RATE_LIMIT');
    expect(await save(firstKey, rateKey)).toMatchObject({ created: false });
    await db.query("update public.request_rate_limits set window_started_at=now()-interval '16 minutes' where rate_key=$1", [rateKey]);
    expect(await save(randomUUID(), rateKey)).toMatchObject({ created: true });
  });
  it('claims a notification only once', async () => {
    const saved = await save();
    const claims = await Promise.all(Array.from({ length: 5 }, () => db.query<{ claimed: boolean }>('select public.claim_request_notification($1) as claimed', [saved.request_id])));
    expect(claims.filter((r) => r.rows[0].claimed)).toHaveLength(1);
  });
  it.each(['accepted', 'failed', 'unknown'] as const)('persists %s and never notifies an identical retry', async (status) => {
    const repo: RequestRepository = {
      async save(input, key, print, rateKey) {
        const saved = await save(key, rateKey, print, input);
        return { requestId: saved.request_id, created: saved.created, notification: saved.notification_status as NotificationStatus };
      },
      async claimNotification(id) {
        return (await db.query<{ claimed: boolean }>('select public.claim_request_notification($1) as claimed', [id])).rows[0].claimed;
      },
      async finishNotification(id, outcome) {
        await db.query('select public.finish_request_notification($1,$2)', [id, outcome]);
      },
    };
    let attempts = 0;
    const provider = { async send(): Promise<NotificationOutcome> { attempts++; return { status, durationMs: 1, timedOut: false }; } };
    const key = randomUUID(); const bucket = rate();
    const first = await saveRequest(repo, provider, syntheticRequest, key, bucket, () => {});
    const replay = await saveRequest(repo, provider, syntheticRequest, key, bucket, () => {});
    expect(replay).toEqual(first);
    expect(first.notification).toBe(status);
    expect(attempts).toBe(1);
    expect((await db.query('select count(*)::int as count from public.consents where request_id=$1', [first.requestId])).rows).toEqual([{ count: 1 }]);
    await expect(db.query('select public.finish_request_notification($1,$2)', [first.requestId, 'failed'])).rejects.toThrow('NOTIFICATION_STATE_CONFLICT');
  });
  it('keeps a claimed notification unretryable after a status-write failure', async () => {
    const saved = await save();
    await db.query('select public.claim_request_notification($1)', [saved.request_id]);
    // Simulate a failed finish transaction; do not undo the provider claim.
    await expect(db.query('select public.finish_request_notification($1,$2)', [saved.request_id, 'bad'])).rejects.toThrow('INVALID_STATUS');
    expect((await db.query('select public.claim_request_notification($1) as claimed', [saved.request_id])).rows).toEqual([{ claimed: false }]);
  });
  it('preserves legacy sent status without inventing inbox delivery', async () => {
    const key = randomUUID(); const saved = await save(key);
    await db.query('select public.claim_request_notification($1)', [saved.request_id]);
    await db.query('select public.finish_request_notification($1,$2)', [saved.request_id, 'sent']);
    expect(await save(key)).toMatchObject({ created: false, notification_status: 'sent' });
  });
  it('deleting a request removes the consent', async () => {
    const saved = await save();
    await db.query('delete from public.requests where id=$1', [saved.request_id]);
    expect((await db.query('select id from public.consents where request_id=$1', [saved.request_id])).rows).toHaveLength(0);
  });
  it('database constraints reject invalid age and roll back the rate counter', async () => {
    const rateKey = rate();
    await expect(save(randomUUID(), rateKey, fingerprint, { ...syntheticRequest, childAge: 9 })).rejects.toThrow();
    expect((await db.query('select rate_key from public.request_rate_limits where rate_key=$1', [rateKey])).rows).toHaveLength(0);
  });
  it.each(['anon', 'authenticated'])('denies %s direct reads, writes and RPC calls', async (role) => {
    await db.exec(`set role ${role}`);
    try {
      await expect(db.query('select * from public.requests')).rejects.toThrow('permission denied');
      await expect(db.query('select * from public.consents')).rejects.toThrow('permission denied');
      await expect(save()).rejects.toThrow('permission denied');
      await expect(db.query("insert into public.requests (email) values ('synthetic@example.com')")).rejects.toThrow('permission denied');
    } finally { await db.exec('reset role'); }
  });
  it('allows the service role to perform the transactional write', async () => {
    await db.exec('set role service_role');
    try { expect(await save()).toMatchObject({ created: true }); }
    finally { await db.exec('reset role'); }
  });
});
