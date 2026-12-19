import 'server-only';
import { handleRequest } from '@/server/requests/http';
import { createRepository } from '@/server/requests/repository';
import { createFormspreeProvider } from '@/server/requests/formspree';
import { saveRequest } from '@/server/requests/service';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: Request) {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: secret, RATE_LIMIT_SECRET: rateSecret, FORMSPREE_ENDPOINT: emailEndpoint } = process.env;
  if (process.env.REQUESTS_ENABLED !== 'true' || !url || !secret || !rateSecret || rateSecret.length < 32 || !emailEndpoint) {
    return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  try {
    const repository = createRepository(url, secret);
    const provider = createFormspreeProvider(emailEndpoint);
    return await handleRequest(request, (input, key, rateKey) => saveRequest(repository, provider, input, key, rateKey), rateSecret, process.env.VERCEL === '1');
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
