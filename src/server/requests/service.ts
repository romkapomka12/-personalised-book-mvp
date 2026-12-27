import { createHash } from 'node:crypto';
import type { BookRequest, RequestResult } from '@/lib/requests/schema';
import { POLICY_VERSION } from '@/lib/requests/schema';
import type { NotificationOutcome, NotificationProvider, RequestRepository } from './types';
import { writeNotificationDiagnostic, type DiagnosticWriter, type NotificationDiagnostic } from './diagnostics';

export async function saveRequest(
  repository: RequestRepository, provider: NotificationProvider,
  input: BookRequest, key: string, rateKey: string,
  writeDiagnostic: DiagnosticWriter = writeNotificationDiagnostic,
): Promise<RequestResult> {
  // Explicit property order makes a JSON property-order change harmless on retries.
  const canonical = [input.email, input.parentName, input.childName, input.childAge,
    input.bookLanguage, input.bookTheme, input.childInterests, input.privacyConsent, POLICY_VERSION];
  const fingerprint = createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
  const saved = await repository.save(input, key, fingerprint, rateKey);
  const diagnostic = (event: Omit<NotificationDiagnostic, 'correlation_id' | 'provider'>) => {
    try { writeDiagnostic({ correlation_id: saved.requestId, provider: 'formspree', ...event }); }
    catch { /* Observability must not change committed-request behavior. */ }
  };
  // A database claim prevents concurrent requests from sending duplicate notifications.
  const started = performance.now();
  let claimed: boolean;
  try {
    claimed = await repository.claimNotification(saved.requestId);
  } catch {
    diagnostic({ operation_status: 'claim_unknown', error_category: 'claim_unknown', timeout: false,
      duration_ms: Math.max(0, Math.round(performance.now() - started)) });
    return { requestId: saved.requestId, notification: 'unknown' };
  }
  if (!claimed) return { requestId: saved.requestId, notification: saved.notification };
  let outcome: NotificationOutcome;
  try { outcome = await provider.send(saved.requestId, input); }
  catch {
    outcome = { status: 'unknown', errorCategory: 'adapter_error', timedOut: false,
      durationMs: Math.max(0, Math.round(performance.now() - started)) };
  }
  diagnostic({ operation_status: outcome.status, duration_ms: outcome.durationMs,
    http_status: outcome.httpStatus, error_category: outcome.errorCategory, timeout: outcome.timedOut });
  try { await repository.finishNotification(saved.requestId, outcome.status); }
  catch {
    diagnostic({ operation_status: 'status_update_unknown', error_category: 'status_update_unknown', timeout: false,
      duration_ms: Math.max(0, Math.round(performance.now() - started)) });
    // The provider outcome is known, its durable status is not. Never send again.
    return { requestId: saved.requestId, notification: 'unknown' };
  }
  return { requestId: saved.requestId, notification: outcome.status };
}
