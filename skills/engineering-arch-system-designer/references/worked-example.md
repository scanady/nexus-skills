# Worked Example: Order Management for a Small Retailer

Illustrative end-to-end pass. Numbers are placeholders; replace with the user's own.

## 1. Requirements
- Functional: browse catalog, place order, pay, track shipment.
- NFRs: [N] orders/day peak, p95 checkout < [X] ms, 99.9% availability, card data handled by a payment provider (no PCI scope in our stores).
- Constraints: team of 4, one cloud, launch in 3 months.

## 2. Pattern
Modular monolith. Domain boundaries (catalog, orders, payments, shipping) still unclear; team too small for service operations. Trade-off: one deploy unit and one scaling axis. Revisit when a module needs independent scaling.

## 3. Design
| Component | Responsibility | Tech |
|---|---|---|
| Web/API module | Catalog, cart, order APIs | Single app, module-per-domain |
| Payments adapter | Calls payment provider, handles webhooks idempotently | Provider SDK |
| Order store | Orders, inventory, ACID | Managed relational DB |
| Queue | Shipping notifications, email | Managed queue |
| Cache | Catalog reads | Managed key-value cache |

Scaling: today one app instance pair plus a primary DB. At 10x: more app replicas, DB read replicas, catalog cache. Failure modes: payment provider outage (queue and retry, show "pending"), DB failover (managed multi-AZ), duplicate webhooks (idempotency key per payment).
Security: provider-hosted payment form, role-based admin access, secrets in the platform secret manager.

## 4. Decisions to record
Pattern choice, relational database, payment provider dependency, queue. Hand each to `engineering-arch-architecture-decision-records` for format and lifecycle.

## 5. Risk register
| Risk | Mitigation | Open question |
|---|---|---|
| Monolith modules become entangled | Enforce module boundaries in code review | Who owns boundary checks? |
| Provider outage at peak | Retry queue, pending state | Acceptable pending window? |
