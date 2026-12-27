import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { saveRequest } from '../../src/server/requests/service';
import type { NotificationOutcome, RequestRepository } from '../../src/server/requests/types';
import { syntheticRequest } from '../fixtures';

function repository(): RequestRepository {
  return { save: vi.fn().mockResolvedValue({ requestId: randomUUID(), created: true, notification: 'pending' }),
    claimNotification: vi.fn().mockResolvedValue(true), finishNotification: vi.fn().mockResolvedValue(undefined) };
}
const accepted: NotificationOutcome = { status: 'accepted', httpStatus: 200, durationMs: 25, timedOut: false };
const provider = () => ({ send: vi.fn().mockResolvedValue(accepted) });
describe('committed request and independent notification outcome', () => {
  it('saves before acceptance and persists the outcome', async () => {
    const repo = repository();
    const mail = { send: vi.fn(async () => { expect(repo.save).toHaveBeenCalledOnce(); return accepted; }) };
    expect(await saveRequest(repo, mail, syntheticRequest, randomUUID(), 'rate', vi.fn())).toMatchObject({ notification: 'accepted' });
    expect(repo.finishNotification).toHaveBeenCalledWith(expect.any(String), 'accepted');
  });
  it('never sends when saving fails', async () => {
    const repo = repository(); vi.mocked(repo.save).mockRejectedValue(new Error('private error'));
    const mail = provider();
    await expect(saveRequest(repo, mail, syntheticRequest, randomUUID(), 'rate', vi.fn())).rejects.toThrow();
    expect(mail.send).not.toHaveBeenCalled();
  });
  it.each(['accepted', 'failed', 'unknown'] as const)('preserves request success for %s', async (status) => {
    const repo = repository(); const mail = { send: vi.fn().mockResolvedValue({ ...accepted, status }) };
    expect(await saveRequest(repo, mail, syntheticRequest, randomUUID(), 'rate', vi.fn())).toMatchObject({ notification: status });
    expect(repo.finishNotification).toHaveBeenCalledWith(expect.any(String), status);
  });
  it('classifies unexpected adapter exceptions as unknown without leaking errors', async () => {
    const log = vi.fn(); const repo = repository();
    const mail = { send: vi.fn().mockRejectedValue(new Error('private email secret URL')) };
    expect(await saveRequest(repo, mail, syntheticRequest, randomUUID(), 'rate', log)).toMatchObject({ notification: 'unknown' });
    expect(log).toHaveBeenCalledWith(expect.objectContaining({ error_category: 'adapter_error' }));
    expect(JSON.stringify(log.mock.calls)).not.toContain('private');
  });
  it('reports unknown if accepted status cannot be durably written', async () => {
    const repo = repository(); vi.mocked(repo.finishNotification).mockRejectedValue(new Error('private DB response'));
    const log = vi.fn(); const mail = provider();
    expect(await saveRequest(repo, mail, syntheticRequest, randomUUID(), 'rate', log)).toMatchObject({ notification: 'unknown' });
    expect(log.mock.calls.map(([event]) => event.operation_status)).toEqual(['accepted', 'status_update_unknown']);
    expect(mail.send).toHaveBeenCalledOnce();
  });
  it('never sends or retries on an ambiguous database claim', async () => {
    const repo = repository(); vi.mocked(repo.claimNotification).mockRejectedValue(new Error('private database error'));
    const mail = provider();
    expect(await saveRequest(repo, mail, syntheticRequest, randomUUID(), 'rate', vi.fn())).toMatchObject({ notification: 'unknown' });
    expect(mail.send).not.toHaveBeenCalled(); expect(repo.finishNotification).not.toHaveBeenCalled();
  });
  it('does not notify an identical retry after the accepted-status write failed', async () => {
    const repo = repository();
    const requestId = randomUUID(); const key = randomUUID();
    vi.mocked(repo.save).mockResolvedValue({ requestId, created: false, notification: 'sending' });
    vi.mocked(repo.claimNotification).mockResolvedValueOnce(true).mockResolvedValue(false);
    vi.mocked(repo.finishNotification).mockRejectedValue(new Error('private DB response'));
    const mail = provider();
    expect(await saveRequest(repo, mail, syntheticRequest, key, 'rate', vi.fn())).toMatchObject({ requestId, notification: 'unknown' });
    expect(await saveRequest(repo, mail, syntheticRequest, key, 'rate', vi.fn())).toMatchObject({ requestId, notification: 'sending' });
    expect(mail.send).toHaveBeenCalledOnce();
    expect(repo.finishNotification).toHaveBeenCalledOnce();
  });
  it('does not send if another invocation owns the claim', async () => {
    const repo = repository(); vi.mocked(repo.claimNotification).mockResolvedValue(false);
    const mail = provider();
    await saveRequest(repo, mail, syntheticRequest, randomUUID(), 'rate', vi.fn());
    expect(mail.send).not.toHaveBeenCalled();
  });
  it('keeps success when the diagnostic writer fails', async () => {
    expect(await saveRequest(repository(), provider(), syntheticRequest, randomUUID(), 'rate', () => { throw new Error('logging down'); }))
      .toMatchObject({ notification: 'accepted' });
  });
  it('uses a stable fingerprint regardless of JSON order', async () => {
    const repo = repository(); const mail = provider();
    await saveRequest(repo, mail, syntheticRequest, randomUUID(), 'rate', vi.fn());
    await saveRequest(repo, mail, Object.fromEntries(Object.entries(syntheticRequest).reverse()) as typeof syntheticRequest, randomUUID(), 'rate', vi.fn());
    expect(vi.mocked(repo.save).mock.calls[0][2]).toBe(vi.mocked(repo.save).mock.calls[1][2]);
  });
});
