# Review Playbook

## Data checks first

| Check | Query | Rule |
|---|---|---|
| Window | Plan dates, `time:day` trend | Compare only periods after each event's start date |
| Volume | `visitors` on the Prospects segment | See sample floors |
| Internal share | Visitors with and without the Prospects segment | Over 30% internal → report prospects only |
| Spikes | `time:day` | A one-day spike from the team or a launch distorts averages. Name it. |
| Import | Visitors summed by day vs. total | Imported visitors summed by day count repeat visitors twice. Say "at most". |

## Sample floors

Below these, report counts and say it is too early. Do not report rates as findings.

| Claim | Floor |
|---|---|
| A conversion rate | 100 prospects in the window and 10 conversions |
| A funnel step drop | 50 visitors at the step |
| A change between periods | 10 conversions in each period, and a difference larger than the noise (for small counts, more than twice the square root of the count) |
| A source or page comparison | 30 visitors in each group |

When the site is below the floors, the main action is traffic, not page tuning.

## Query set

Run on the Prospects segment, then compare with all traffic when the gap matters.

1. Trend: `visitors`, `visits`, `bounce_rate` by `time:week`.
2. Sources: `visitors` by `visit:source`, then `visit:utm_campaign`.
3. Landing pages: `visitors`, `bounce_rate` by `visit:entry_page`.
4. Goals: `visitors`, `conversion_rate` by `event:goal`.
5. Goals by source: `group_conversion_rate` by `event:goal` and `visit:source`.
6. Each saved funnel: `analytics_report` funnel with `funnel_id`, `compare: "previous_period"`, and `breakdown: "visit:source"`.
7. Paths: journey with `prefix: ["/pricing"]` and `depth: 3`; journey with `to: {type: "event", value: "<main conversion>"}`.
8. Attribution: the main goal's display name, `first_touch` by `visit:source`.
9. Refusals and failures: `events` by `event:props:reason` on `<event>_refused` and `<event>_failed`.
10. Feedback: `feedback_query` by topic and page for the window.

## Reading results

| Pattern | Likely cause | Action |
|---|---|---|
| Most traffic direct, few sources | No discovery yet | Traffic work: SEO pages, outreach, launch |
| Search visits bounce after one page | Landing page does not match the query | Rewrite the page for the query |
| Pricing views high, checkout low | Price, plan clarity, or card-up-front | Test the offer or the card step |
| Checkout started, purchase low | Checkout friction, failures, region limits | Check failure reasons on the server |
| Offer page has few visitors | Too little traffic, not a weak offer | Drive traffic to it before changing it |
| Leads from one form only | Other forms are hidden or broken | Check the forms and their events |
| Event count drops to zero on a date | Deploy broke tracking | Find the deploy; check the call site |

## Finding format

```
[F1] Pricing to checkout drop is 82% (verified)
Evidence: funnel "Pricing to trial", 30d, prospects: 61 → 11 → 4.
Decision: 1 (card up front).
Confidence: low — 11 visitors at step 2, under the floor.
Action: keep the funnel; drive pricing traffic; revisit at 50.
```

## Close the review

- Rank actions: traffic, biggest funnel drop, page fixes, tracking gaps.
- Update the plan: status of each event, new known limits, change log row for the review date.
- Note the next review date and what count must be reached before it.

## Compare ventures

Sites set up with the standard names (`insights-connector.md`) answer the same queries. Run the query set per site key, then put the ventures side by side: prospects, main-conversion rate, the biggest funnel drop, and the top source. Compare only ventures that each pass the sample floors, and only over windows after both started sending the events.
