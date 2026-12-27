# Decisions

- Keep the existing 8s notification timeout; fix outcome classification instead of assuming timeout was the cause. HTTP 2xx means provider acceptance, not delivery. Explicit 4xx (except 408) are rejections; 5xx/408 and transport failures are unknown. No automatic retry; database claim remains authoritative.
- Add accepted/unknown states while retaining legacy sent. A failed status update returns unknown and logs a separate sanitized event; it does not trigger mail again. Proposed migration remains local pending approval.
- GitHub Actions is left enabled: owner only considers disabling, and has not instructed a specific workflow-state change. Do not modify global Actions or billing settings.
