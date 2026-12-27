import type { BookRequest, RequestResult } from '@/lib/requests/schema';

export type NotificationStatus = RequestResult['notification'];
export type SavedRequest = { requestId: string; created: boolean; notification: NotificationStatus };
export interface RequestRepository {
  save(input: BookRequest, key: string, fingerprint: string, rateKey: string): Promise<SavedRequest>;
  claimNotification(requestId: string): Promise<boolean>;
  finishNotification(requestId: string, status: NotificationOutcome['status']): Promise<void>;
}
export type NotificationErrorCategory = 'timeout' | 'aborted' | 'network' | 'provider_rejected' | 'provider_error' | 'unexpected_response' | 'adapter_error' | 'claim_unknown' | 'status_update_unknown';
export type NotificationOutcome = {
  status: 'accepted' | 'failed' | 'unknown';
  durationMs: number;
  httpStatus?: number;
  errorCategory?: NotificationErrorCategory;
  timedOut: boolean;
};
export interface NotificationProvider {
  send(requestId: string, input: BookRequest): Promise<NotificationOutcome>;
}
export class RequestError extends Error {
  constructor(public readonly code: 'conflict' | 'rate_limit' | 'unavailable') { super(code); }
}
