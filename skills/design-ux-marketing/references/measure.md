# Measuring, testing, and keeping the site current

A guide to knowing whether the paths work, testing changes without fooling yourself, and keeping a site true after it ships.

The rules are in `checks.md` and are cited by ID here. This file explains how to work with them. It adds no rule of its own.

## Contents

1. [Measure each path as a funnel](#1-measure-each-path-as-a-funnel)
2. [In a review, if analytics are offered](#2-in-a-review-if-analytics-are-offered)
3. [Experiments](#3-experiments)
4. [Qualitative sources](#4-qualitative-sources)
5. [Keeping the site current](#5-keeping-the-site-current)
6. [Redesigns and the parity table](#6-redesigns-and-the-parity-table)

## 1. Measure each path as a funnel

*Checks: C3, C4, G3, F3.*

A page's visits say little. What matters is whether a visitor on a path reaches its decision. Measure each path, from where the visitor arrives to where the decision happens, as a sequence of steps.

- **Take the paths from the spec** (try, see, talk, read). Draw each as steps from entry to decision.
- **Name each event for the step of the path, not for the page or the button.** `demo_request_started`, `demo_time_booked`, `trial_account_created`, `pricing_plan_chosen`. A page can be redesigned, and the step remains. A name that holds a page address breaks at the next redesign.
- **One event for each step,** and a decision event at the end that matches what the business counts: a booked time, a created account, a paid plan. Not "form submitted" if the time was not booked.
- **Carry the source through.** The campaign, the entry page, and the plan chosen travel with the visitor to the decision (G3, C11), so a decision can be traced to what led to it.
- **Count the handoff.** A trial path continues in the product. Measure the first action there too, because a funnel that ends at "account created" hides the visitors who never did anything (G4).
- **Mind consent.** Measure what the visitor has agreed to, and nothing before (K1). Counts will be partial where visitors refuse. Say so in the report, and never work around the choice.
- **Collect as little as the question needs.** Analytics that set no cookies and keep nothing personal answer most path questions, and in most places need no consent banner; confirm for the markets served. Load them on the marketing site only, never in the product or on pages built for customers.
- **Where a step is lost, say whether it is the page or the step.** A page that nobody scrolls and a form that people abandon at one field are different faults with different fixes.

Hand the events, their names, and their properties to `marketing-analytics-tracking-plan`. For campaign attribution, `marketing-analytics-campaign-attribution`.

## 2. In a review, if analytics are offered

*Checks: C3, C6, F5, E1.*

Reading the numbers is optional. A review that has them uses them to find where to look. It does not replace using the site.

| Look at | It shows | Then look for |
|---|---|---|
| Entry pages and their share | Where visitors really arrive. It is rarely the home. | A page that gets traffic and has no next step (C3) |
| Exit pages | Where a path breaks | A dead end, a confusing form, a missing answer |
| Each path's steps | The step with the biggest loss | The page or field at that step |
| Form fields | Where a form is abandoned. The field it stops at. | A field the next step does not need (F5) |
| The pricing page | How many visitors come from it to a decision, and how many leave | A missing unit, tax, or limit (E1, E2) |
| Search terms on the site | What visitors could not find by browsing | A page missing from the navigation (B1), a missing answer |
| Devices | Whether a phone visit converts as a desktop one does | A page that fails at 390 px (N1) |
| Page speed in the field | What real phones got | A page over budget (L1) |
| Click paths from a call to action | Whether the button leads where it says | A mismatch between label and place (C6) |

- Compare like with like: a path against its own earlier self, a phone against a phone, a campaign against the same campaign.
- A small count says little. Say how many visits a number rests on.
- A drop that follows a release points at the release. Start there.
- Report what the numbers could not show, and what was not available.

## 3. Experiments

*Checks: C5, C6.*

A test compares two versions on real visitors. It is a tool for choosing between options that are both honest and both defensible. It is not a way to find out whether to follow a check.

**When it is worth running.** Only when there is enough traffic to the page, and enough decisions at the end, to tell a difference from chance in a reasonable time. A page that gets a few hundred visits a month cannot be tested. Make the change, watch the funnel, and compare the weeks. Ask a statistician or the testing tool for the sample needed before starting, and agree beforehand how long to run.

**One hypothesis to a test.** Write it down first: "We think that [change] will [result] for [visitors], because [reason]." A test of five changes at once cannot say which one did it.

**What not to test.**
- Anything a Must settles. Whether to show a price, to allow a refusal of cookies, or to cancel online is not a conversion experiment.
- Fake urgency, a hidden cost, or a harder refusal. They can win a test and still break the law and the trust (K2, K3).
- Two versions of a claim where one is false.

**What to promise.** Never promise a lift. A test finds what happened on this site with these visitors. It says nothing about the next one. Report the difference seen, the visits behind it, and how sure you are.

**After the test.** Keep the winner, remove the loser and the test code, and record what was learned. A losing test is a result.

Hand test design and landing-page analysis to `marketing-seo-cro`.

## 4. Qualitative sources

*Checks: C1, C7, P8, principle 5.*

Numbers say where visitors stop. People say why. Three sources are already in the company and cost nothing:

| Source | What it gives |
|---|---|
| **Sales call notes and recordings** | The buying questions in the buyer's own words: what they asked first, what they doubted, what they compared you with |
| **Support questions and chat transcripts** | What is unclear before and after purchase: limits, billing, setup. Most are missing answers. |
| **On-site search terms** | What visitors looked for and could not find |

Add, where possible: reviews on third-party sites, the questions in community forums, the words customers use when asked why they chose the product, and a short exit question on the demo or trial path.

**Use them as input to the buying questions** (principle 5). Each quarter, list the ten questions heard most. For each, find where the site answers it, in plain text (P8). A question with no answer is a page to write. A question answered in the wrong place is a link to add. Take the buyer's words from the notes for headlines (J1).

Write down which source each change came from. A change made because six customers asked is easier to defend than one made on a hunch.

## 5. Keeping the site current

*Checks: M7, I2, E11, H1, H8.*

A site's facts age. A price changes, a limit moves, a customer leaves, a certification expires. Without owners the site contradicts itself and, worse, tells a buyer something that is no longer true.

- **Each section has an owner,** a named person or role: pricing, security, customers, docs, each resource collection. The owner of a fact is the person who learns when it changes.
- **Each dated fact is stated once** and linked from the other pages (M7). A price in four places is four chances to be wrong.
- **Each page has a review date.** The date of the last check, kept in the page or in a register. A page past its date is reviewed or removed.
- **A register of dated facts** lists each one: what it is, where it lives, who owns it, when it was last checked, and what depends on it. It lets a price change become one edit and one check.
- **A change in the product triggers a change on the site.** A new limit, a retired feature, a new integration, a new certification, a price change. Put the site in the release checklist.
- **Customer proof has a clock.** A logo, a quote, and a story need the customer's continued permission (H1). A rating needs its date (H8). Review them on a schedule.
- **Content that ages shows its date** (I2), and old content is updated, marked as old, or redirected.
- **Where the price is a figure in the product,** read it from one source and compare it with the page by test (E11).

## 6. Redesigns and the parity table

*Checks: B6, P1, C3.*

A redesign loses more than it should. Pages are dropped without a redirect, sections that answered a buyer's question vanish, and a call to action stops going where it did. The loss is seen weeks later, in traffic and in decisions.

Before the redesign ships, build the parity table (see the screen review in `checks.md`). List every page, section, claim, and call to action of the old site and say what happens to each.

| Old page or section | Keep, move, or remove | New place or redirect | Owner and reason |
|---|---|---|---|
| [Old page or section] | Keep | [Same address] | |
| [Old page or section] | Move | [New address], with a permanent redirect (B6) | |
| [Old page or section] | Remove | [Nearest replacement], with a permanent redirect | [Who decided, and why] |

- **A removal is a decision someone made,** never a side effect. It has an owner and a reason.
- **Every old address that had traffic or links** goes to its nearest replacement with a permanent redirect, and the redirect map is tested before launch and after.
- **Run a crawl of the old site before the change,** as the list of what exists, and a crawl of the new one after, to compare (P1, B3).
- **Check the paths, not only the pages.** Walk each main path on the new site from its entry page and compare it with the old one (C3).
- **Keep the measurement.** Events named by step (section 1) survive a redesign. Compare each path's funnel for a few weeks before and after.
- **Watch search and the funnel after launch.** A fall in an entry page's traffic or a path's decisions in the first weeks is the redesign's. Look there first.
- For launch plumbing, hand over to `devops-deploy-site-readiness`.
