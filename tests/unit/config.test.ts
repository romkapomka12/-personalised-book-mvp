import { describe, expect, it } from 'vitest';
import { getIntakeConfiguration } from '../../src/server/config';
import { parsePublicSupabaseConfig } from '../../src/lib/supabase/public-env';

const publicConfig = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_synthetic_test_key',
};
const enabled = { ...publicConfig, REQUESTS_ENABLED: 'true', APP_ENV: 'preview',
  SUPABASE_SECRET_KEY: 'sb_secret_synthetic_server_key', RATE_LIMIT_SECRET: 'synthetic-rate-limit-secret-at-least-32',
  FORMSPREE_ENDPOINT: 'https://formspree.io/f/test',
};
describe('environment configuration', () => {
  it('accepts modern public key names without a legacy anon key', () => {
    expect(parsePublicSupabaseConfig(publicConfig.NEXT_PUBLIC_SUPABASE_URL, publicConfig.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)).toHaveProperty('publishableKey');
  });
  it('rejects a privileged key as a public key without echoing it', () => {
    expect(() => parsePublicSupabaseConfig(publicConfig.NEXT_PUBLIC_SUPABASE_URL, enabled.SUPABASE_SECRET_KEY)).toThrow('configuration is missing or invalid');
    try { parsePublicSupabaseConfig(publicConfig.NEXT_PUBLIC_SUPABASE_URL, enabled.SUPABASE_SECRET_KEY); }
    catch (error) { expect(String(error)).not.toContain(enabled.SUPABASE_SECRET_KEY); }
  });
  it.each(['', 'not-a-url', 'http://untrusted.example', 'https://user:password@example.com'])('rejects invalid public URL %s safely', (url) => {
    expect(() => parsePublicSupabaseConfig(url, publicConfig.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)).toThrow('configuration is missing or invalid');
  });
  it('builds safely without production/public/server variables', () => {
    expect(getIntakeConfiguration({})).toEqual({ enabled: false });
  });
  it('uses the public URL as an optional server URL fallback', () => {
    expect(getIntakeConfiguration(enabled)).toMatchObject({ enabled: true, url: publicConfig.NEXT_PUBLIC_SUPABASE_URL });
  });
  it.each(['SUPABASE_SECRET_KEY', 'RATE_LIMIT_SECRET', 'FORMSPREE_ENDPOINT'])('does not activate intake without %s', (name) => {
    expect(getIntakeConfiguration({ ...enabled, [name]: '' })).toEqual({ enabled: false });
  });
  it('never uses the publishable key for privileged intake', () => {
    expect(getIntakeConfiguration({ ...enabled, SUPABASE_SECRET_KEY: publicConfig.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY })).toEqual({ enabled: false });
  });
  it('rejects mismatched server and public database URLs', () => {
    expect(getIntakeConfiguration({ ...enabled, SUPABASE_URL: 'https://other.supabase.co' })).toEqual({ enabled: false });
  });
  it.each([{ APP_ENV: 'production' }, { VERCEL_ENV: 'production' }])('keeps production intake disabled for this sprint', (override) => {
    expect(getIntakeConfiguration({ ...enabled, ...override })).toEqual({ enabled: false });
  });
  it('does not accept a third-party mail endpoint', () => {
    expect(getIntakeConfiguration({ ...enabled, FORMSPREE_ENDPOINT: 'https://example.com' })).toEqual({ enabled: false });
  });
});
