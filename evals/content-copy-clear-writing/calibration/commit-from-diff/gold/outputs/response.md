```
fix(http): retry only transient errors, stop after `attempts`

withRetry made attempts+1 calls because the loop ran while i <= attempts.
It now makes exactly `attempts` calls.

Retry only on 408, 429, 500, 502, 503 and 504. Previously every status
of 500 or above was retried, so 501 was retried and 408 and 429 were not.

When a response carries Retry-After, wait that many seconds. Otherwise
wait a random time up to the exponential backoff (full jitter), so
clients that fail together do not retry together.

Add maxDelayMs to cap the backoff. It defaults to 30000.

Do not sleep after the final attempt.

Add tests for the attempt count, Retry-After on a 429, and no retry
on a 501.
```
