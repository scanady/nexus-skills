# Parcelwise: product

Parcelwise lets a small ops team clear the day's orders and fix what went wrong, without ever touching a customer's money by accident.

## Users

- 4 ops agents who work in it all day.
- 1 ops lead.

Roles are Agent and Ops lead. Refunds over $500.00 per order need an ops lead; an agent sees the refund control disabled with the reason.

## What they do

- Work down the list of orders awaiting shipment and mark them as shipped, often many at a time.
- Find an order by number, customer name or email.
- Fix problems on a single order: refund it or cancel it.
- Look up a customer.

## Rules that matter

- Refunds and cancellations cannot be reversed, and each one emails the customer.
- Marking orders as shipped can be undone.
- A refund is for the full order total. A cancellation is only possible before the order ships.
- Declined refunds leave the order exactly as it was.

## Out of scope

Editing items or addresses, partial refunds, creating orders, and anything about stock.
