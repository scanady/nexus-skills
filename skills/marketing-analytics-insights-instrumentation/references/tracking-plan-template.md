# Tracking Plan Template

Write this file in the target repo, default `analytics/tracking-plan.md`. It is the contract between the code and Insights. Any session reads it to learn what is tracked and why.

```markdown
# Tracking Plan: <site or venture>

Site key: <site from sites_list>
Hosts: <marketing host>, <app hosts>, <sample hosts>
Owner: <person>
Last reviewed: <YYYY-MM-DD>

## Venture

- Who pays, for what: <one line>
- Main conversion: <event>
- Funnel: <step> → <step> → <step>
- Decisions for the next 90 days:
  1. <decision>
  2. <decision>

## Events

| Event | Fires when | Where (file) | Props | Goal | Decision | Status |
|---|---|---|---|---|---|---|
| sign_up | Account row written | server: app/api/signup/route.ts | method, plan_name | Sign up | 1 | verified 2026-12-18 (3) |
| begin_checkout | Stripe session created | server: app/api/checkout/route.ts | plan_name, billing_period | Begin checkout | 1 | planned |

Status: planned, in code (branch), deployed, verified <date> (<count>), retired <date>.

## Props

| Prop | Values | Events |
|---|---|---|
| plan_name | starter, pro | sign_up, begin_checkout, purchase |

## Insights setup

| Kind | Name | Definition | State |
|---|---|---|---|
| Segment | Prospects | <filter> | proposed / live |
| Goal | Sign up | event sign_up | live |
| Funnel | Pricing to trial | /pricing → Begin checkout → Purchase | live |
| Board | <name> growth | <tiles> | live |

## Privacy

- No PII in props or names. Free-text fields never tracked.
- Private areas: <portals, admin>. Replay and heatmaps: <off / on, with masking>.
- Team browsers set `localStorage.trackd_ignore = "true"`.

## Known limits

- <for example: checkout return page is reached on failure too; use purchase, not the page>
- <data before YYYY-MM-DD lacks these events>

## Change log

| Date | Change | Why |
|---|---|---|
| <YYYY-MM-DD> | Added sign_up on server | Stripe return page counted failures |
```

Rules:
- One row per event. Retire an event by status, never by deleting the row.
- Rename = new event plus a retired row. Note the date so reviews do not compare across it.
- Every event names a decision by number. No decision → do not track it.
