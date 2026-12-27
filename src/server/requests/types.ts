import type { BookRequest, RequestResult } from '@/lib/requests/schema';

export type NotificationStatus = RequestResult['notification'];
export type SavedRequest = { requestId: string; created: boolean; notification: NotificationStatus };
export interface RequestRepository {
  save(input: BookRequest, key: string, fingerprint: string, rateKey: string): Promise<SavedRequest>;
  claimNotification(requestId: string): Promise<boolean>;
  finishNotification(requestId: string, status: 'sent' | 'failed'): Promise<void>;
}
export interface NotificationProvider {
  send(requestId: string, input: BookRequest): Promise<void>;
}
export class RequestError extends Error {
  constructor(public readonly code: 'conflict' | 'rate_limit' | 'unavailable') { super(code); }
}
