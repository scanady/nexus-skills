# Cost Telemetry Schema

Record one event per model call, joined to a request id, so cost per feature, per user segment and per prompt version can be queried.

## Per-call event

| Field | Notes |
|---|---|
| `request_id`, `parent_id` | Group multi-call flows (retrieval, rerank, generation, repair) |
| `feature`, `prompt_version`, `eval_set_version` | Attribute spend and quality to a change |
| `provider`, `model`, `route_reason` | Why the router picked this model |
| `input_tokens`, `output_tokens`, `cached_tokens` | From the provider response, not estimated |
| `cache_hit` (`none` / `prompt` / `response`) | Separate prompt-cache from response-cache hits |
| `latency_first_token_ms`, `latency_total_ms` | Both matter for streaming UX |
| `status` | `ok`, `timeout`, `rate_limited`, `invalid_output`, `blocked`, `fallback` |
| `cost_usd` | Computed from a versioned price table kept in config |
| `user_segment`, `tenant_id` | Hashed or pseudonymous; no prompt text in the cost table |
| `quality_signal` | Thumbs, edit distance, task success, or sampled judge score |

## Derived metrics to dashboard

- Cost per successful task (not per request): total spend / tasks completed.
- p50/p95 cost per request, and the share of spend from the top 1% of requests.
- Fallback rate, repair rate, invalid-output rate, cache hit rate.
- Cost and quality by `prompt_version` and `model`, so a change shows both.

## Levers, in the order to try them

1. Cap `max_output_tokens` and trim context to ranked evidence.
2. Prompt caching for the stable prefix (system prompt, tool definitions, shared documents).
3. Response caching for repeated or near-identical requests, with a freshness TTL.
4. Route easy requests to a smaller model; verify on the eval set that quality holds for that slice.
5. Batch non-interactive work.
6. Per-user and per-tenant budgets with a defined behavior at the cap.

## Alerts (set thresholds with the owner)

- Daily spend over [X]% of budget; cost per task over [Y]; any single request over [Z] tokens.
- Sudden shift in input-token mean (usually a prompt or retrieval regression).
