import { createHash } from 'node:crypto';
import type { BookRequest, RequestResult } from '@/lib/requests/schema';
import { POLICY_VERSION } from '@/lib/requests/schema';
import type { NotificationProvider, RequestRepository } from './types';

export async function saveRequest(
  repository: RequestRepository, provider: NotificationProvider,
  input: BookRequest, key: string, rateKey: string,
): Promise<RequestResult> {
  // Explicit property order makes a JSON property-order change harmless on retries.
  const canonical = [input.email, input.parentName, input.childName, input.childAge,
    input.bookLanguage, input.bookTheme, input.childInterests, input.privacyConsent, POLICY_VERSION];
  const fingerprint = createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
  const saved = await repository.save(input, key, fingerprint, rateKey);
  let notification = saved.notification;
  // A database claim prevents concurrent requests from sending duplicate notifications.
  try {
    if (await repository.claimNotification(saved.requestId)) {
      notification = 'sending';
      try {
        await provider.send(saved.requestId, input);
        notification = 'sent';
      } catch {
        notification = 'failed';
      }
      await repository.finishNotification(saved.requestId, notification);
    }
  } catch {
    // The committed request is authoritative even when delivery/status updates fail.
    // No customer data or provider responses are written to application logs.
  }
  return { requestId: saved.requestId, notification };
}
