import type { BookRequest } from '../src/lib/requests/schema';

export const syntheticRequest: BookRequest = {
  email: 'synthetic@example.com', parentName: 'SYSTEM TEST', childName: 'Тестова героїня',
  childAge: 6, bookLanguage: 'uk', bookTheme: 'space', childInterests: 'ТЕХНІЧНИЙ ТЕСТ',
  privacyConsent: true, company: '',
};
