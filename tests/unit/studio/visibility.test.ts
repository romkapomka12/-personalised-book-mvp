import { describe, expect, it } from 'vitest';
import { isStudioEnabled } from '../../../src/server/studio-visibility';

describe('server Studio availability', () => {
  it.each([{ NODE_ENV: 'development' }, { APP_ENV: 'preview', NODE_ENV: 'production' },
    { VERCEL_ENV: 'preview', NODE_ENV: 'production' }, { VERCEL_ENV: 'development' }])('allows local/preview %j', (env) => {
    expect(isStudioEnabled(env)).toBe(true);
  });
  it.each([{}, { NODE_ENV: 'production' }, { VERCEL_ENV: 'production', APP_ENV: 'preview' },
    { APP_ENV: 'production', VERCEL_ENV: 'preview' }, { VERCEL: '1', APP_ENV: 'preview' },
    { VERCEL_ENV: 'unknown', APP_ENV: 'preview' }])('denies Production and unknown hosted %j', (env) => {
    expect(isStudioEnabled(env)).toBe(false);
  });
});
