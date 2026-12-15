export const SSE_JSON_CHUNKS: string[] = [
  '{"service": "payments-api", ',
  '"severity": "HIGH", ',
  '"errorRatePct": 14.8, ',
  '"summary": "Stripe webhook retries spiked ',
  'after deploy v2.41.0 due to missing ',
  'idempotency header.", ',
  '"recommendedAction": "Rollback to v2.40.9"}',
];

export const RAW_MARKDOWN_RESPONSE = `Here is the status of your production deployment:

- **Service:** payments-api
- **Current Release:** v2.41.0 (deployed 6m ago)
- **HTTP 5xx Error Rate:** 14.8% (baseline: 0.12%)
- **Root Cause:** Missing \`Idempotency-Key\` header on webhook retry worker.
- **Suggested Next Step:** You can open your CI dashboard, navigate to Releases, find v2.40.9, and trigger a rollback manually.`;

export const GEN_UI_PAYLOAD = {
  component: 'DeploymentAlertCard',
  props: {
    service: 'payments-api',
    currentVersion: 'v2.41.0',
    rollbackTarget: 'v2.40.9',
    errorRatePct: 14.8,
    baselinePct: 0.12,
    rootCause: 'Missing Idempotency-Key header on webhook retry worker',
  },
};
