import { uk } from '@/content/uk';
import type { NotificationProvider } from './types';

export function createFormspreeProvider(endpoint: string): NotificationProvider {
  const url = new URL(endpoint);
  if (url.origin !== 'https://formspree.io' || !/^\/f\/[a-zA-Z0-9]+$/.test(url.pathname)) {
    throw new Error('Invalid notification provider configuration');
  }
  return {
    async send(requestId, input) {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          _subject: `Yours in Story — ${requestId}`,
          requestId, email: input.email, parentName: input.parentName,
          childName: input.childName, childAge: input.childAge,
          bookLanguage: uk.languages[input.bookLanguage], bookTheme: uk.themes[input.bookTheme],
          childInterests: input.childInterests, privacyConsent: 'Погоджено',
        }),
      });
      if (!response.ok) throw new Error('Notification delivery failed');
    },
  };
}
