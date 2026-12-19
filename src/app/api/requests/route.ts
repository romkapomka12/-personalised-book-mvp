import 'server-only';
import { handleRequest } from '@/server/requests/http';
import { createRepository } from '@/server/requests/repository';
import { createFormspreeProvider } from '@/server/requests/formspree';
import { saveRequest } from '@/server/requests/service';
import { getIntakeConfiguration } from '@/server/config';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: Request) {
  const config = getIntakeConfiguration();
  if (!config.enabled) {
    return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  try {
    const repository = createRepository(config.url, config.secret);
    const provider = createFormspreeProvider(config.emailEndpoint);
    return await handleRequest(request, (input, key, rateKey) => saveRequest(repository, provider, input, key, rateKey), config.rateSecret, process.env.VERCEL === '1');
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
