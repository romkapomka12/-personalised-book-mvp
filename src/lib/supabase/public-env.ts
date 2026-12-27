import { z } from 'zod';

const urlSchema = z.string().url().refine((value) => {
  try {
    const url = new URL(value);
    return !url.username && !url.password && (url.protocol === 'https:' ||
      (url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)));
  } catch { return false; }
});
const publicSchema = z.object({
  url: urlSchema,
  publishableKey: z.string().startsWith('sb_publishable_').min(24),
});

export class SupabaseConfigurationError extends Error {
  constructor() { super('Supabase configuration is missing or invalid. Check environment variable names; do not log their values.'); }
}

export function parsePublicSupabaseConfig(url: string | undefined, publishableKey: string | undefined) {
  const parsed = publicSchema.safeParse({ url, publishableKey });
  if (!parsed.success) throw new SupabaseConfigurationError();
  return parsed.data;
}

export function getPublicSupabaseConfig() {
  // Explicit references allow Next.js to inline only these public values.
  return parsePublicSupabaseConfig(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
