import { createClient } from '@supabase/supabase-js';

// Receive configuration from the runtime (for example `vercel env run`).
// Do not open or print environment files or credential values.
const env = process.env;
const publicNames = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'];
const serverNames = ['SUPABASE_SECRET_KEY', 'RATE_LIMIT_SECRET', 'FORMSPREE_ENDPOINT'];
const report = {
  environmentNames: Object.keys(env).filter((name) => name.startsWith('SUPABASE_') || name.startsWith('NEXT_PUBLIC_SUPABASE_') || ['RATE_LIMIT_SECRET', 'FORMSPREE_ENDPOINT', 'REQUESTS_ENABLED', 'APP_ENV'].includes(name)),
  missingPublic: publicNames.filter((name) => !env[name]),
  missingForIntake: serverNames.filter((name) => !env[name]),
  requestsEnabled: env.REQUESTS_ENABLED === 'true',
};
if (report.missingPublic.length) { console.log(JSON.stringify(report, null, 2)); process.exit(2); }
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (url.replace(/\/$/, '') !== 'https://uqdrvwcthcksoplqmdji.supabase.co' || !key.startsWith('sb_publishable_')) {
  console.log(JSON.stringify({ ...report, configuration: 'unexpected_project_or_key_type' }, null, 2)); process.exit(2);
}
const options = { auth: { persistSession: false, autoRefreshToken: false }, global: {
  fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(10_000) }),
} };
try {
  const health = await fetch(`${url}/auth/v1/health`, { headers: { apikey: key }, signal: AbortSignal.timeout(10_000) });
  report.authConnection = health.ok ? 'verified' : `http_${health.status}`;
  const client = createClient(url, key, options);
  report.publicTableAccess = {};
  for (const table of ['requests', 'consents', 'request_rate_limits']) {
    // Filter to a non-customer sentinel; never retrieve actual request records.
    const column = table === 'request_rate_limits' ? 'rate_key' : 'id';
    const sentinel = column === 'id' ? '00000000-0000-0000-0000-000000000000' : '0'.repeat(64);
    const { status } = await client.from(table).select(column).eq(column, sentinel).limit(1);
    report.publicTableAccess[table] = [401, 403].includes(status) ? 'denied' : status === 404 ? 'not_exposed_or_missing' : `not_verified_http_${status}`;
  }
  if (env.SUPABASE_SECRET_KEY) {
    const serverHealth = await fetch(`${url}/auth/v1/health`, { headers: { apikey: env.SUPABASE_SECRET_KEY }, signal: AbortSignal.timeout(10_000) });
    report.serverKeyConnection = serverHealth.ok ? 'verified' : `http_${serverHealth.status}`;
    const server = createClient(url, env.SUPABASE_SECRET_KEY, options);
    const { data, error, status } = await server.rpc('verify_request_security');
    // Emit only bounded protocol codes, never provider messages/details or keys.
    report.hostedAuditHttpStatus = status;
    if (error) report.hostedAuditErrorCode = /^(?:PGRST\d{3}|[A-Z0-9]{5})$/.test(error.code ?? '') ? error.code : 'unclassified';
    report.hostedSecurityAudit = error ? 'not_verified' : data;
    report.hostedMigrationsVerified = !error && Object.values(data ?? {}).length === 8 && Object.values(data).every((value) => value === true);
    if (report.hostedMigrationsVerified) {
      for (const table of Object.keys(report.publicTableAccess)) {
        if (report.publicTableAccess[table] === 'not_exposed_or_missing') report.publicTableAccess[table] = 'denied_hidden_schema';
      }
    } else if (report.serverKeyConnection === 'verified') {
      report.serverTableMetadata = {};
      for (const table of ['requests', 'consents', 'request_rate_limits']) {
        const column = table === 'request_rate_limits' ? 'rate_key' : 'id';
        const sentinel = column === 'id' ? '00000000-0000-0000-0000-000000000000' : '0'.repeat(64);
        const { status: tableStatus } = await server.from(table).select(column).eq(column, sentinel).limit(1);
        report.serverTableMetadata[table] = tableStatus === 200 ? 'accessible' : `http_${tableStatus}`;
      }
    }
  } else { report.hostedSecurityAudit = 'requires_SUPABASE_SECRET_KEY'; }
} catch { report.connection = 'failed_without_logging_provider_details'; }
console.log(JSON.stringify(report, null, 2));
if (report.authConnection !== 'verified' || !report.hostedMigrationsVerified || report.missingForIntake.length ||
  Object.values(report.publicTableAccess ?? {}).some((value) => !['denied', 'denied_hidden_schema'].includes(value))) process.exitCode = 2;
