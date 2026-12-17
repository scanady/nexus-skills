# Event Taxonomy

Event names, properties, where conversions fire, and change control. The same on every platform (GA4, Plausible, Insights) and every site, so one venture compares with the next and a review written for one site runs on all of them. Platform limits and setup live in each platform's own reference.

## Naming procedure

1. A GA4 recommended event fits → use its exact name. Use GA4's parameter names where GA4 has one (`method`, `value`, `currency`, `transaction_id`, `search_term`); other properties come from the table below.
2. No match → `object_action`: lowercase snake_case, noun first, verb from the verb list last.
3. At most 40 characters, starts with a letter. Check the platform's reserved names and limits.
4. Write the name once, in the tracking plan. Rename only through the change protocol.

Events the platform records by itself keep its names and are never sent again as custom events: page views everywhere, GA4 enhanced measurement (`file_download`, `scroll`, `view_search_results`), Insights `Outbound Link: Click` and `File Download`, Plausible `Outbound Link: Click`, `File Download`, `404`.

| Use | Not | Why |
|---|---|---|
| `sign_up` | `signup`, `signup_completed`, `SignUp` | GA4 name exists |
| `generate_lead` | `contact_form_sent`, `demo_form_done` | GA4 name exists |
| `purchase` | `checkout_completed`, `payment_success` | GA4 name exists |
| `begin_checkout` | `checkout_started` | GA4 name exists |
| `view_item` | `listing_viewed`, `product_viewed` | GA4 name exists |
| `search` | `search_submitted` | GA4 name exists |
| `plan_selected` | `selectedPlan`, `plan-selected` | Case and hyphen |
| `onboarding_step_completed` | `step` | Too vague |

## Verbs

Use these. No synonyms.

| Verb | Use for |
|---|---|
| `_started` | A multi-step process begins |
| `_completed` | A process ends well |
| `_failed` | An attempt ends in an error |
| `_refused` | The business turned the attempt down (card check, region, duplicate account). Carry `reason`. |
| `_submitted` | A form or data sent |
| `_viewed` | Passive view of a section, modal, or content |
| `_clicked` | Click on one named element |
| `_selected` | A choice from options |
| `_opened` / `_closed` | Modal, drawer, chat |
| `_downloaded` | A file delivered |
| `_subscribed` | Opt-in to a list |
| `_activated` | A feature used the first time |
| `_cancelled` | The user ends something on purpose |

## Properties

- snake_case, scalar, stable value sets (`monthly`, not "Monthly plan!").
- One name per concept everywhere: `plan_name`, never `plan`, `tier`, `planName`.
- Never: names, emails, phone numbers, addresses, company names typed by the user, message or search text, any free-text field, raw ids someone could look up elsewhere (order, payment, or customer ids).
- A user id goes only in the platform's user-id field (GA4 User-ID, Insights `userId` on identified sites), only as an opaque internal id.

| Property | Values | Use |
|---|---|---|
| `method` | `email`, `google`, `stripe_checkout` | How someone signed up or logged in |
| `plan_name` | `starter`, `pro` | Every plan-related event |
| `billing_period` | `monthly`, `annual` | Plan and money events |
| `offer` | `standard`, `founding`, `launch_promo` | Which offer the visitor took |
| `form_name`, `form_location` | `demo_request`, `pricing_page` | Which form, where |
| `reason` | A fixed list per event | `_refused`, `_failed`, `subscription_cancelled` |
| `content_name`, `content_type` | Fixed list | Downloads, gated content |
| `feature_name` | Fixed list | Feature and activation events |
| `step_name`, `step_number` | Fixed list, integer | Onboarding or wizard |
| `value`, `currency` | Number, ISO 4217 | Money. GA4 takes them as parameters; Insights and Plausible as the event's revenue. |
| `transaction_id` | Platform order id | GA4 purchase dedupe only. Where the platform dedupes by event id, use that instead, never a property. |

## Core events

Most ventures need only these, plus one or two of their own.

| Event | Fires when | Where | Properties | Decision it informs |
|---|---|---|---|---|
| `generate_lead` | A contact, demo, or application form is accepted | Server | `form_name`, `form_location` | Which forms and pages bring leads |
| `sign_up` | An account is created (with a card-up-front trial, this is also the trial start) | Server | `method`, `plan_name`, `offer` | Is the offer and its page converting? |
| `sign_up_refused` | The business turned the sign-up down | Server | `reason`, `plan_name` | Are refusals costing real customers? |
| `begin_checkout` | A checkout session is created | Server or browser | `plan_name`, `billing_period`, `offer` | Do buyers stop before or inside checkout? |
| `purchase` | A payment is confirmed (first charge, trial conversion, renewal if tracked) | Server | `plan_name`, `billing_period`; revenue | Revenue by plan, offer, channel |
| `trial_started` | A trial starts later than the account | Server | `plan_name`, `trial_length_days` | Trial uptake. Skip it when `sign_up` is the trial start. |
| `login` | Login succeeds | Server | `method` | Separate returning users from prospects |
| `activation_completed` | The venture's first real value is reached | Server | `feature_name` | Does onboarding work? |
| `subscription_cancelled` | The customer ends a plan | Server | `plan_name`, `reason` | Churn by plan and reason |

## By venture type

| Type | Main conversion | Add |
|---|---|---|
| SaaS, card-up-front trial | `sign_up` | `begin_checkout`, `purchase` at trial conversion, `activation_completed` |
| SaaS, free signup | `sign_up` | `activation_completed`, `feature_activated` |
| SaaS, trial without card | `trial_started` | `plan_selected`, `begin_checkout`, `purchase` |
| Service, coaching, agency | `generate_lead` | `booking_completed` (`booking_type`) |
| Marketplace | `purchase` | `view_item`, `search` (`result_count`, never the query text) |
| Ecommerce | `purchase` | GA4 ecommerce events with `items` (`view_item_list`, `select_item`, `view_item`, `add_to_cart`, `begin_checkout`, `add_payment_info`, `purchase`, `refund`) |
| Content, newsletter | `newsletter_subscribed` | `content_downloaded` (`content_name`) |
| Tool or app with usage value | `activation_completed` | `feature_activated` (`feature_name`), `export_completed` |
| Founding or waitlist offer | `generate_lead` with `form_name: founding_application` | `offer` on the later `sign_up` |

## Where conversions fire

| Kind | Fire from | Why |
|---|---|---|
| Outcome in the visitor's request: account created, lead stored, payment confirmed by a form post | Server, after the write succeeds, as that visitor (their address and browser, or the platform's client id) | Ad blockers cannot drop it. Failures do not count. |
| Outcome decided outside the visitor's request: payment webhook, async provisioning, a trial converting days later | Server, linked to the visitor's visit with what the platform provides (GA4: Measurement Protocol with the `client_id` and `session_id` the browser had; Insights: the visit id from `visit()`, stored with the order) | Without the link the event has no source, or the platform drops it as server traffic |
| Intent: checkout opened, plan selected, form opened | Browser, on the action | Only the browser knows |
| Confirmation shown in place, no new page | Server, where the form is accepted | No page view exists to count |
| Thank-you page view | Only when failures never reach the page. Guard reloads. | A return URL that failures also reach is not a conversion |

Rules:
- Fire success, not intent. A click on "Buy" is not a purchase.
- A refused or failed attempt never counts as the conversion. Send `<event>_refused` or `<event>_failed` with `reason` when a decision needs it.
- Once per outcome. Give each outcome a stable key (checkout session, order, or lead id) and dedupe on it: the platform's event id or `transaction_id`, or a claim on the key in the app's own store before sending.
- Store the visit link wherever a later outcome reads from: the order or checkout session for the sign-up, the subscription for each invoice. No link → send nothing and record the gap in the plan; an unlinked server event has no source.
- `purchase` from a recurring invoice: skip zero-amount invoices (a trial's own), send the amount in major units with the ISO currency, key it by the invoice id. Renewals then count too: write in the plan that `purchase` is revenue by source, not a count of new customers.
- Browser and server events join one visit only when the platform sees the same visitor in both. Platforms that match visitors by address and browser (Insights, Plausible) can see two addresses for one visitor: the browser may reach the analytics host over IPv6 or a privacy relay and the site over IPv4. Serve the browser tracker through a first-party proxy on the site's own domain, and send server events with the visitor's address and browser. GA4 joins on the `client_id` and `session_id` instead.
- Analytics never breaks the conversion. Unconfigured analytics does nothing; events go after the response; a failed send is logged, never thrown into the user's request.
- Only production sends. Local, preview, and staging send nothing, or send to a separate site.

## Page goals vs events

Count a page view as the conversion only when the page view itself is the outcome and only success reaches it (a dedicated thank-you page). Use an event when:
- The confirmation shows in place.
- Failures also reach the page (a checkout return URL).
- The outcome happens on the server.

## Change protocol

1. Propose the change in the tracking plan. Name the reports, goals, and funnels it affects.
2. Rename = new event, run both, retire the old one. No platform renames history.
3. The owner and the developer agree.
4. Test outside production (GTM workspace, staging stream, local console log).
5. Ship. Update the plan's status and change log.
6. Retire dead events: remove the code or tag, mark the row `retired`.
