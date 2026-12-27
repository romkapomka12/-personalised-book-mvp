import { z } from 'zod';

// Construct an allowlisted event: never pass arbitrary errors, payloads or URLs.
const diagnosticSchema = z.object({
  correlation_id: z.string().uuid(),
  provider: z.literal('formspree'),
  duration_ms: z.number().finite().nonnegative(),
  http_status: z.number().int().min(100).max(599).optional(),
  error_category: z.enum(['timeout', 'aborted', 'network', 'provider_rejected', 'provider_error', 'unexpected_response', 'adapter_error', 'claim_unknown', 'status_update_unknown']).optional(),
  timeout: z.boolean(),
  operation_status: z.enum(['accepted', 'failed', 'unknown', 'claim_unknown', 'status_update_unknown']),
});
export type NotificationDiagnostic = z.infer<typeof diagnosticSchema>;
export type DiagnosticWriter = (event: NotificationDiagnostic) => void;

export const writeNotificationDiagnostic: DiagnosticWriter = (event) => {
  const safe = diagnosticSchema.safeParse(event); // Strips every unrecognized key.
  if (safe.success) console.info(JSON.stringify(safe.data));
};
