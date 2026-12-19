import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { handleRequest } from '../../src/server/requests/http';
import { RequestError } from '../../src/server/requests/types';
import { syntheticRequest } from '../fixtures';

const secret = 'test-only-secret-with-at-least-32-characters';
function request(body = JSON.stringify(syntheticRequest), headers: Record<string, string> = {}) {
  return new Request('http://localhost/api/requests', { method: 'POST', body,
    headers: { 'content-type': 'application/json', 'idempotency-key': randomUUID(), ...headers } });
}
describe('HTTP request boundary', () => {
  it('returns only the ID and notification result, with no cache', async () => {
    const submit = vi.fn().mockResolvedValue({ requestId: randomUUID(), notification: 'sent' });
    const response = await handleRequest(request(), submit, secret, false);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(Object.keys(await response.json())).toEqual(['requestId', 'notification']);
    expect(submit.mock.calls[0][2]).toMatch(/^[a-f0-9]{64}$/);
  });
  it.each([
    [request('invalid'), 400], [request(JSON.stringify({ ...syntheticRequest, privacyConsent: false })), 400],
    [request('x'.repeat(8193)), 413], [request('{}', { 'content-type': 'text/plain' }), 415],
    [request('{}', { 'idempotency-key': 'bad' }), 400], [request('{}', { origin: 'https://evil.example' }), 403],
  ])('rejects invalid input without executing business logic', async (req, status) => {
    const submit = vi.fn();
    expect((await handleRequest(req, submit, secret, false)).status).toBe(status);
    expect(submit).not.toHaveBeenCalled();
  });
  it('enforces the byte limit even without content-length', async () => {
    const req = request(JSON.stringify({ ...syntheticRequest, childInterests: '💛'.repeat(2200) }));
    expect((await handleRequest(req, vi.fn(), secret, false)).status).toBe(413);
  });
  it.each([['conflict', 409], ['rate_limit', 429], ['unavailable', 503]] as const)('maps %s safely', async (code, status) => {
    const response = await handleRequest(request(), vi.fn().mockRejectedValue(new RequestError(code)), secret, false);
    expect(response.status).toBe(status);
    if (status === 429) expect(response.headers.get('retry-after')).toBe('900');
  });
  it('does not use untrusted forwarded IPs locally', async () => {
    const submit = vi.fn().mockResolvedValue({ requestId: randomUUID(), notification: 'sent' });
    await handleRequest(request(undefined, { 'x-forwarded-for': 'one' }), submit, secret, false);
    await handleRequest(request(undefined, { 'x-forwarded-for': 'two' }), submit, secret, false);
    expect(submit.mock.calls[0][2]).toBe(submit.mock.calls[1][2]);
  });
  it('fails closed without a trusted Vercel address', async () => {
    expect((await handleRequest(request(), vi.fn(), secret, true)).status).toBe(503);
  });
});
