import { createHmac } from 'node:crypto';
import { z } from 'zod';
import { MAX_BODY_BYTES, requestSchema, type BookRequest, type RequestResult } from '@/lib/requests/schema';
import { RequestError } from './types';

type Submit = (input: BookRequest, key: string, rateKey: string) => Promise<RequestResult>;
const keySchema = z.string().uuid();
function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function readBody(request: Request): Promise<string> {
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) throw new Error('too_large');
  const reader = request.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) { await reader.cancel(); throw new Error('too_large'); }
      text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
  } finally { reader.releaseLock(); }
}

export async function handleRequest(request: Request, submit: Submit, rateSecret: string, onVercel: boolean) {
  if (request.headers.get('origin') && request.headers.get('origin') !== new URL(request.url).origin) {
    return json({ error: 'origin' }, 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return json({ error: 'content_type' }, 415);
  }
  const key = keySchema.safeParse(request.headers.get('idempotency-key'));
  if (!key.success) return json({ error: 'idempotency_key' }, 400);
  let raw: unknown;
  try { raw = JSON.parse(await readBody(request)); }
  catch (error) { return json({ error: 'invalid_body' }, error instanceof Error && error.message === 'too_large' ? 413 : 400); }
  const parsed = requestSchema.safeParse(raw);
  if (!parsed.success) return json({ error: 'validation', fields: parsed.error.flatten().fieldErrors }, 400);
  // Vercel overwrites this header at its trusted edge. Ignore arbitrary forwarding
  // headers on localhost; never accept an IP identity from JSON/client form data.
  const ip = onVercel ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() : 'local-development';
  if (!ip) return json({ error: 'unavailable' }, 503);
  const rateKey = createHmac('sha256', rateSecret).update(ip).digest('hex');
  try {
    const result = await submit(parsed.data, key.data, rateKey);
    return json(result);
  } catch (error) {
    if (error instanceof RequestError && error.code === 'conflict') return json({ error: 'conflict' }, 409);
    if (error instanceof RequestError && error.code === 'rate_limit') return json({ error: 'rate_limit' }, 429, { 'Retry-After': '900' });
    return json({ error: 'unavailable' }, 503);
  }
}
