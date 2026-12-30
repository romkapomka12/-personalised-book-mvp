import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { chromium } from '@playwright/test';

// No env files are inspected. Blank values override dotenv inheritance in children.
const env = { ...process.env, REQUESTS_ENABLED: 'false', APP_ENV: 'preview', NEXT_TELEMETRY_DISABLED: '1' };
for (const name of Object.keys(env)) {
  if (/SUPABASE|FORMSPREE|RATE_LIMIT_SECRET|DATABASE_URL|^PG(?:HOST|PORT|USER|PASSWORD|DATABASE)$/.test(name)) env[name] = '';
}
for (const name of ['SUPABASE_SECRET_KEY','SUPABASE_URL','NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY','RATE_LIMIT_SECRET','FORMSPREE_ENDPOINT']) env[name] = '';

const full = process.argv.includes('--full');
const browserOnly = process.argv.includes('--browser');
try {
  if (Number(process.versions.node.split('.')[0]) !== 24) throw new Error('Use Node 24 LTS (Windows: . ./scripts/use-node.ps1).');
  if (full || browserOnly) {
    if (!existsSync(chromium.executablePath())) throw new Error('Chromium missing. Run: npx playwright install chromium');
    for (const port of [3100, 3101]) await new Promise((resolve, reject) => {
      const server = createServer();
      server.once('error', () => reject(new Error(`Local port ${port} is busy. Stop that server before browser verification.`)));
      server.listen(port, '127.0.0.1', () => server.close(resolve));
    });
    if (browserOnly && !existsSync('.next/BUILD_ID')) throw new Error('Run npm run verify first to create the production build.');
  }
  const commands = browserOnly ? ['test:e2e'] : ['lint', 'typecheck', 'test', 'build', ...(full ? ['test:e2e'] : [])];
  for (const command of commands) {
    console.log(`Local verification: ${command}`);
    // Command is an internal allowlisted npm script; no user input or secrets.
    const result = spawnSync(`npm run ${command}`, { shell: true, stdio: 'inherit', env });
    if (result.status !== 0) throw new Error(`Verification failed: ${command}`);
    if (command === 'build') {
      const audit = spawnSync('node scripts/audit-client-bundle.mjs', { shell: true, stdio: 'inherit', env });
      if (audit.status !== 0) throw new Error('Client bundle privacy check failed.');
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
