import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { saveRequest } from '../../src/server/requests/service';
import type { RequestRepository } from '../../src/server/requests/types';
import { syntheticRequest } from '../fixtures';

function repository(): RequestRepository {
  return { save: vi.fn().mockResolvedValue({ requestId: randomUUID(), created: true, notification: 'pending' }),
    claimNotification: vi.fn().mockResolvedValue(true), finishNotification: vi.fn().mockResolvedValue(undefined) };
}
describe('committed request and independent email delivery', () => {
  it('saves before sending the notification', async () => {
    const repo = repository();
    const provider = { send: vi.fn(async () => { expect(repo.save).toHaveBeenCalledOnce(); }) };
    expect(await saveRequest(repo, provider, syntheticRequest, randomUUID(), 'rate')).toMatchObject({ notification: 'sent' });
    expect(repo.finishNotification).toHaveBeenCalledWith(expect.any(String), 'sent');
  });
  it('never sends mail when saving fails', async () => {
    const repo = repository(); vi.mocked(repo.save).mockRejectedValue(new Error('offline'));
    const provider = { send: vi.fn() };
    await expect(saveRequest(repo, provider, syntheticRequest, randomUUID(), 'rate')).rejects.toThrow();
    expect(provider.send).not.toHaveBeenCalled();
  });
  it('preserves success after provider failure', async () => {
    const repo = repository(); const provider = { send: vi.fn().mockRejectedValue(new Error('offline')) };
    expect(await saveRequest(repo, provider, syntheticRequest, randomUUID(), 'rate')).toMatchObject({ notification: 'failed' });
    expect(repo.finishNotification).toHaveBeenCalledWith(expect.any(String), 'failed');
  });
  it('preserves success if delivery status cannot be written', async () => {
    const repo = repository(); vi.mocked(repo.finishNotification).mockRejectedValue(new Error('offline'));
    expect(await saveRequest(repo, { send: vi.fn() }, syntheticRequest, randomUUID(), 'rate')).toMatchObject({ notification: 'sent' });
  });
  it('does not send if another invocation claimed the message', async () => {
    const repo = repository(); vi.mocked(repo.claimNotification).mockResolvedValue(false);
    const provider = { send: vi.fn() };
    await saveRequest(repo, provider, syntheticRequest, randomUUID(), 'rate');
    expect(provider.send).not.toHaveBeenCalled();
  });
  it('uses the same fingerprint regardless of JSON property order', async () => {
    const repo = repository(); const provider = { send: vi.fn() };
    await saveRequest(repo, provider, syntheticRequest, randomUUID(), 'rate');
    await saveRequest(repo, provider, Object.fromEntries(Object.entries(syntheticRequest).reverse()) as typeof syntheticRequest, randomUUID(), 'rate');
    expect(vi.mocked(repo.save).mock.calls[0][2]).toBe(vi.mocked(repo.save).mock.calls[1][2]);
  });
});
