import { z } from 'zod';

type Environment = Record<string, string | undefined>;
const intakeSchema = z.object({
  url: z.string().url(),
  secret: z.string().min(24).refine((value) => !value.startsWith('sb_publishable_')),
  rateSecret: z.string().min(32),
  emailEndpoint: z.string().url().refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.origin === 'https://formspree.io' && /^\/f\/[A-Za-z0-9]+$/.test(parsed.pathname);
    } catch { return false; }
  }),
});

export function getIntakeConfiguration(env: Environment = process.env) {
  if (env.REQUESTS_ENABLED !== 'true') return { enabled: false as const };
  // Production activation requires a separate release, not an inherited env flag.
  if (env.VERCEL_ENV === 'production' || env.APP_ENV === 'production') return { enabled: false as const };
  const parsed = intakeSchema.safeParse({
    url: env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL,
    secret: env.SUPABASE_SECRET_KEY,
    rateSecret: env.RATE_LIMIT_SECRET,
    emailEndpoint: env.FORMSPREE_ENDPOINT,
  });
  if (!parsed.success) return { enabled: false as const };
  if (env.SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_URL.replace(/\/$/, '') !== env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, '')) {
    return { enabled: false as const };
  }
  return { enabled: true as const, ...parsed.data };
}
