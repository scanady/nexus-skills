# Event Catalog

Use the same name for the same action on every site, so ventures compare. Page views are collected without code: do not send `page_view`.

## Naming

1. GA4 recommended event fits → use its exact name and param names.
2. Else `object_action`, snake_case, noun first, verb last, at most 40 characters.
3. Verbs: `_started`, `_completed`, `_failed`, `_submitted`, `_viewed`, `_selected`, `_opened`, `_activated`, `_cancelled`. No synonyms.

| Use | Not |
|---|---|
| `sign_up` | `signup`, `signup_completed`, `SignUp` |
| `generate_lead` | `contact_form_sent`, `lead_submitted` |
| `purchase` | `checkout_completed`, `payment_success` |
| `begin_checkout` | `checkout_started` |
| `plan_selected` | `selectedPlan`, `plan-selected` |

## Core events

Most ventures need only these, plus one or two of their own.

| Event | Fires when | Where | Props | Decision it informs |
|---|---|---|---|---|
| `sign_up` | Account created | Server | `method`, `plan_name` | Is the offer and page converting? |
| `begin_checkout` | Checkout session created | Server or browser | `plan_name`, `billing_period` | Where do buyers stop: before or inside checkout? |
| `purchase` | Payment confirmed | Server | `plan_name`, `billing_period`, `transaction_id`; revenue | Revenue by plan, channel, page |
| `generate_lead` | Contact, demo, or application form accepted | Server | `form_name`, `form_location` | Which forms and pages bring leads |
| `trial_started` | Trial begins | Server | `plan_name`, `trial_length_days` | Trial uptake vs. paid |
| `login` | Login success | Server | `method` | Separate returning users from prospects |
| `activation_completed` | First real value reached (venture defines it) | Server | `feature_name` | Does onboarding work? |
| `subscription_cancelled` | User ends a plan | Server | `plan_name`, `reason_code` | Churn by plan and reason |

`reason_code` is a fixed list, never free text.

## By venture type

| Type | Main conversion | Add |
|---|---|---|
| SaaS, paid trial | `purchase` or `trial_started` | `begin_checkout`, `plan_selected`, `activation_completed` |
| SaaS, free signup | `sign_up` | `activation_completed`, `feature_activated` |
| Service, coaching, agency | `generate_lead` | `booking_completed` (`booking_type`) |
| Marketplace | `purchase` | `listing_viewed`, `search_submitted` (`result_count`, no query text) |
| Content, newsletter | `newsletter_signup` | `content_downloaded` (`content_name`) |
| Tool or app with usage value | `activation_completed` | `feature_used` (`feature_name`), `export_completed` |
| Founding or waitlist offer | `generate_lead` with `form_name: founding_application` | `offer_viewed` only if the offer is not its own page |

## Props

- snake_case, scalar, stable values (`monthly`, not "Monthly plan!").
- One name per concept everywhere: `plan_name`, not `plan`, `tier`, `planName`.
- Register each prop a report uses with `analytics_custom_prop_add`.
- Never: name, email, phone, address, company name typed by the user, message text, search text, any free-text field, raw ids that a person could look up outside your system.
- `userId` on server events and `identify()` take an opaque internal id, and only on identified sites.

## Page goals vs events

Use a page goal when the page view itself is the outcome and only success reaches it (a dedicated thank-you page). Use an event when:
- The confirmation shows in place.
- Failures also reach the page (for example a checkout return URL).
- The outcome happens on the server.
