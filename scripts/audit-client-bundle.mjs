import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const sensitive = ['SUPABASE_SECRET_KEY', 'RATE_LIMIT_SECRET', 'FORMSPREE_ENDPOINT'];
const values = sensitive.map(name => process.env[name]).filter(value => value && value.length >= 12);
let checked = 0;
let leaks = 0;
async function scan(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await scan(path);
    else if (/\.(?:js|map|json)$/.test(entry.name)) {
      const content = await readFile(path, 'utf8'); checked++;
      if (/sb_secret_[A-Za-z0-9_-]+/.test(content) || sensitive.some(name => content.includes(name)) || values.some(value => content.includes(value))) leaks++;
    }
  }
}
await scan('.next/static');
console.log(JSON.stringify({ clientFilesChecked: checked, sensitiveMatches: leaks }));
if (!checked || leaks) process.exitCode = 1;
