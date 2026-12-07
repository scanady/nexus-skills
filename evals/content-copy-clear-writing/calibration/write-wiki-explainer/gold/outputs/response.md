# Why the order service is moving from polling to webhooks

We are replacing the order service's 30-second poll of the payments API with payment webhooks. Polling wastes most of its calls, runs into the provider's rate limit, and makes paid orders wait.

Today the service makes about 2.9M calls a day, and 99.6% of them return nothing new. The provider rate-limits us at 100 req/s, and we hit that limit during sales. Because we check every 30 seconds, a paid order can wait up to 30 s before it moves to "paid".

With webhooks, the provider calls us when a payment changes. An order can move to "paid" when the event arrives instead of at the next poll, and the calls that return nothing stop.

Webhooks cost us three things:

1. A public endpoint. The provider has to reach the order service from the internet.
2. Signature checks. Anyone can send a request to a public endpoint, so we verify each webhook's signature before acting on it.
3. A nightly reconciliation job. Webhooks can be lost, so a job checks each night for payments whose webhook never arrived.
