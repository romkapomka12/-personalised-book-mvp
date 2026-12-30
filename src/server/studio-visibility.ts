// Server-only decision: no public env flag can enable a Production route.
export function isStudioEnabled(env: Record<string, string | undefined> = process.env): boolean {
  if (env.VERCEL_ENV === 'production' || env.APP_ENV === 'production') return false;
  if (env.VERCEL_ENV) return ['preview', 'development'].includes(env.VERCEL_ENV);
  if (env.VERCEL === '1') return false;
  return env.NODE_ENV === 'development' || ['development', 'preview'].includes(env.APP_ENV ?? '');
}
