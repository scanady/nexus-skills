# Tracking Plan Template

The plan is a file in the site's repo, default `analytics/tracking-plan.md` (use the repo's docs folder when it has one). It is the contract between the code and the analytics platform: any later session reads it to learn what is tracked, where, and why. Every venture uses the same layout, so plans compare side by side.

```markdown
# Tracking Plan: <site or venture>

Platform: <Insights | GA4 | Plausible | GA4 + Plausible>
Site: <Insights site key | GA4 property and stream id | Plausible domain>
Hosts: <marketing host>, <app hosts>, <sample or demo hosts>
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

| Event | Fires when | Where (file) | Properties | Goal / key event | Decision | Status |
|---|---|---|---|---|---|---|
| sign_up | Practice provisioned after checkout | server: src/app/api/signup/status/route.ts | method, plan_name, offer | Sign up | 1 | verified 2026-12-18 (3) |
| begin_checkout | Checkout session created | server: src/app/api/checkout/route.ts | plan_name, offer | Begin checkout | 1 | planned |

Status: planned, in code (<branch>), deployed, verified <date> (<count>), retired <date>.

## Properties

| Property | Values | Events |
|---|---|---|
| plan_name | starter, pro | sign_up, begin_checkout, purchase |

## Platform setup

| Kind | Name | Definition | State |
|---|---|---|---|
| Segment / audience | Prospects | <filter> | proposed / live |
| Goal / key event | Sign up | event sign_up | live |
| Funnel | Signup | /pricing → /get-started → Begin checkout → Sign up | live |
| Board / dashboard | <venture> growth | <tiles> | live |

## Privacy

- No PII in properties or names. Free-text fields are never tracked.
- Private areas: <portals, admin>. Session replay and heatmaps: <off / on, with masking>.
- Team browsers excluded: <how>.
- Production only: <which variables or settings keep local and staging out>.

## Known limits

- <for example: a sign-up decided after the visitor left the page is not counted>
- <orders started before YYYY-MM-DD carry no visit link: their webhook conversions are not sent>
- <purchase counts every paid invoice, renewals included: revenue by source, not new customers>
- <another tool still receives some events, with different names or values: list them until it is switched off>
- <data before YYYY-MM-DD lacks these events>

## Change log

| Date | Change | Why |
|---|---|---|
| <YYYY-MM-DD> | Added sign_up on the server | The checkout return page counted refused sign-ups |
```

Rules:
- One row per event. Retire an event by status, never by deleting the row.
- Rename = new event plus a retired row, with the date, so reviews do not compare across it.
- Every event names a decision by number. No decision → do not track it.
- `Where` names the file and whether it runs on the server or in the browser. A reader must find the call site from the plan alone.
