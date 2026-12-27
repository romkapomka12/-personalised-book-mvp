import { describe, expect, it } from 'vitest';
import { requestSchema, validatePhoto, MAX_PHOTO_BYTES } from '../../src/lib/requests/schema';
import { syntheticRequest } from '../fixtures';

describe('request validation', () => {
  it('normalizes text without changing internal language/theme values', () => {
    expect(requestSchema.parse({ ...syntheticRequest, childName: '  Тест  ' })).toMatchObject({ childName: 'Тест', bookLanguage: 'uk' });
  });
  it.each([
    { email: 'bad' }, { childName: ' ' }, { childName: 'a'.repeat(61) },
    { parentName: 'a'.repeat(101) }, { childAge: 2 }, { childAge: 9 }, { childAge: 4.5 },
    { childAge: '6' }, { bookLanguage: 'unknown' }, { bookTheme: 'unknown' },
    { childInterests: 'a'.repeat(501) }, { privacyConsent: false }, { company: 'spam' },
    { childPhoto: 'forbidden' }, { photoFilename: 'private.jpg' },
  ])('rejects invalid or unexpected input %j', (change) => {
    expect(requestSchema.safeParse({ ...syntheticRequest, ...change }).success).toBe(false);
  });
  it('does not require optional text fields', () => {
    const input = Object.fromEntries(Object.entries(syntheticRequest).filter(([key]) => !['parentName', 'childInterests', 'company'].includes(key)));
    expect(requestSchema.parse(input)).toMatchObject({ parentName: '', childInterests: '', company: '' });
  });
});

describe('local photo validation', () => {
  it('accepts a supported image at the limit', () => expect(validatePhoto({ type: 'image/jpeg', size: MAX_PHOTO_BYTES })).toBeNull());
  it.each([{ type: 'image/svg+xml', size: 100 }, { type: 'text/plain', size: 100 },
    { type: 'image/jpeg', size: MAX_PHOTO_BYTES + 1 }, { type: 'image/jpeg', size: 0 },
  ])('rejects unsupported/oversized/empty file %j', (file) => expect(validatePhoto(file)).not.toBeNull());
});
