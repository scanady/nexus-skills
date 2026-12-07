# Fallback Policy Template

Fill one row per model dependency. Every row needs an owner-approved decision; an empty cell means the feature is not ready to ship.

## Failure matrix

| Failure | Detect | Retry | Fallback | What the user sees |
|---|---|---|---|---|
| Timeout | No first token within [T1 s] or no completion within [T2 s] | 1 retry, only if idempotent | Smaller/faster model, or cached answer | "Taking longer than usual", with a cancel and a manual path |
| Rate limit (429) | Status code or provider header | Honor `Retry-After`, jittered backoff, max [N] tries | Secondary provider, or queue the job | Progress state; never a raw error |
| Provider outage (5xx) | [N] failures in [window] | None after breaker opens | Secondary provider, then non-AI path | Feature degrades to the non-AI flow, labelled |
| Invalid structured output | Schema validation fails | 1 repair call that includes the validation error | Reject; use a deterministic default | "Couldn't produce a reliable result" plus manual input |
| Empty or low-evidence retrieval | Retrieval score below [threshold] or no hits | None | Say so; offer to search differently or hand off | "I couldn't find this in [source]" |
| Policy block (input or output) | Moderation or policy check | None | Refuse with a reason class | Short refusal and a next step |
| Budget exceeded | Per-user or per-feature cap reached | None | Route to cheaper model or stop | Plain limit message |

## Rules

- Retry only idempotent calls, and cap total retry time below the user-facing latency budget.
- Circuit breaker: open after [N] consecutive failures or [X]% errors in [window]; half-open probe every [interval].
- The fallback model must pass the same eval gate as the primary on the task it covers. An unevaluated fallback is a second unknown.
- Always define the non-AI path first. If none exists, say the feature is unavailable when the provider is down.
- Log every fallback activation with the reason, so fallback rate is a tracked metric.

## Decision record (copy into the design doc)

```
Feature: [name]
Primary: [model/provider]   Fallback 1: [..]   Fallback 2 / non-AI path: [..]
Latency budget: first token [..] s, complete [..] s
Breaker: open at [..]; probe every [..]
Fallback eval result: [link or "not yet run"]
```
