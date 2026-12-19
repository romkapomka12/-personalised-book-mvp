import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { POLICY_VERSION, type BookRequest } from '@/lib/requests/schema';
import { RequestError, type RequestRepository } from './types';
import type { Database } from '@/lib/supabase/database.types';

const savedSchema = z.object({
  request_id: z.string().uuid(), created: z.boolean(),
  notification_status: z.enum(['sent', 'pending', 'failed', 'sending']),
});

export function createRepository(url: string, secret: string): RequestRepository {
  const db = createClient<Database>(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(10_000) }) },
  });
  return {
    async save(input: BookRequest, key: string, fingerprint: string, rateKey: string) {
      const { data, error } = await db.rpc('save_book_request', {
        p_input: input, p_key: key, p_fingerprint: fingerprint,
        p_rate_key: rateKey, p_policy_version: POLICY_VERSION,
      });
      if (error) {
        if (error.message === 'IDEMPOTENCY_CONFLICT') throw new RequestError('conflict');
        if (error.message === 'RATE_LIMIT') throw new RequestError('rate_limit');
        throw new RequestError('unavailable');
      }
      const result = savedSchema.safeParse(data);
      if (!result.success) throw new RequestError('unavailable');
      return { requestId: result.data.request_id, created: result.data.created, notification: result.data.notification_status };
    },
    async claimNotification(requestId: string) {
      const { data, error } = await db.rpc('claim_request_notification', { p_request_id: requestId });
      if (error) throw new RequestError('unavailable');
      return data === true;
    },
    async finishNotification(requestId: string, status: 'sent' | 'failed') {
      const { error } = await db.rpc('finish_request_notification', { p_request_id: requestId, p_status: status });
      if (error) throw new RequestError('unavailable');
    },
  };
}
