import { randomUUID } from 'node:crypto';
import { afterEach, expect, it, vi } from 'vitest';
import { writeNotificationDiagnostic, type NotificationDiagnostic } from '../../src/server/requests/diagnostics';

afterEach(() => vi.restoreAllMocks());
it('logs only allowlisted metadata even with extra sensitive fields', () => {
  const log = vi.spyOn(console, 'info').mockImplementation(() => {});
  const event = { correlation_id: randomUUID(), provider: 'formspree', duration_ms: 10,
    http_status: 200, timeout: false, operation_status: 'accepted',
    email: 'private@example.com', childName: 'Private child', parentName: 'Private parent',
    photo: 'base64', filename: 'private.png', objectUrl: 'blob:private', requestBody: '{}',
    apiKey: 'sb_secret_private', authorization: 'Bearer private', endpoint: 'https://formspree.io/f/private',
    response: 'PRIVATE PROVIDER RESPONSE' };
  writeNotificationDiagnostic(event as NotificationDiagnostic);
  const parsed = JSON.parse(log.mock.calls[0][0]);
  expect(Object.keys(parsed).sort()).toEqual(['correlation_id','provider','duration_ms','http_status','timeout','operation_status'].sort());
  expect(JSON.stringify(parsed)).not.toMatch(/private|base64|blob:|Bearer|https:/i);
});
it('drops invalid enums rather than logging arbitrary provider text', () => {
  const log = vi.spyOn(console, 'info').mockImplementation(() => {});
  writeNotificationDiagnostic({ correlation_id: randomUUID(), provider: 'formspree', duration_ms: 10,
    timeout: false, operation_status: 'private body' } as unknown as NotificationDiagnostic);
  expect(log).not.toHaveBeenCalled();
});
