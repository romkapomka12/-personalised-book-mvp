import { uk } from '@/content/uk';
import type { NotificationOutcome, NotificationProvider } from './types';

export function createFormspreeProvider(endpoint: string): NotificationProvider {
  const url = new URL(endpoint);
  if (url.origin !== 'https://formspree.io' || !/^\/f\/[a-zA-Z0-9]+$/.test(url.pathname)) {
    throw new Error('Invalid notification provider configuration');
  }
  return {
    async send(requestId, input) {
      const started = performance.now();
      const outcome = (result: Omit<NotificationOutcome, 'durationMs'>): NotificationOutcome => ({
        ...result, durationMs: Math.max(0, Math.round(performance.now() - started)),
      });
      try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
        redirect: 'error',
        body: JSON.stringify({
          _subject: `Yours in Story — ${requestId}`,
          requestId, email: input.email, parentName: input.parentName,
          childName: input.childName, childAge: input.childAge,
          bookLanguage: uk.languages[input.bookLanguage], bookTheme: uk.themes[input.bookTheme],
          childInterests: input.childInterests, privacyConsent: 'Погоджено',
        }),
      });
      // HTTP acceptance is sufficient; parsing a body could turn an accepted
      // submission into a false failure. Never read or log provider bodies.
      void response.body?.cancel().catch(() => {});
      if (response.ok) return outcome({ status: 'accepted', httpStatus: response.status, timedOut: false });
      if (response.status >= 400 && response.status < 500 && response.status !== 408) {
        return outcome({ status: 'failed', httpStatus: response.status, errorCategory: 'provider_rejected', timedOut: false });
      }
      return outcome({ status: 'unknown', httpStatus: response.status,
        errorCategory: response.status >= 500 ? 'provider_error' : 'unexpected_response', timedOut: false });
      } catch (error) {
        // A connection may fail after the provider accepted the operation.
        // Error messages/causes can include credentials or payloads; discard them.
        const name = error instanceof Error ? error.name : '';
        return outcome({ status: 'unknown', timedOut: name === 'TimeoutError',
          errorCategory: name === 'TimeoutError' ? 'timeout' : name === 'AbortError' ? 'aborted' : 'network' });
      }
    },
  };
}
