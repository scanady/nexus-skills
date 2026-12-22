# Pricing pages

A guide to showing what a product costs, what is in each plan, and what happens when a trial ends. Buyers go to the pricing page to learn what it will take. A page that hides the answer reads as a bad answer.

The rules are in `checks.md`, group E, and are cited by ID here. Deciding the prices and the packaging themselves is a different job: for that, consider the `strategy-planning-pricing` skill. This guide starts when the numbers exist.

The numbers come from the owner. The policies around them often do not: the tax position, whether a trial needs a card, what happens when a free allowance runs out, refunds, cancelling, overage. Do not leave these blank. Propose the usual answer for the product's motion (for example: prices shown before tax with tax added at checkout for a business buyer; no card for a trial; a free allowance that stops, not bills, when it runs out, with a warning first) and mark each `[proposed: confirm]`, so the page is complete and the owner confirms or changes one line.

## Contents

1. [Show the price, or say why not](#1-show-the-price-or-say-why-not)
2. [The anatomy of a price](#2-the-anatomy-of-a-price)
3. [No surprises at checkout](#3-no-surprises-at-checkout)
4. [Free plans and trials](#4-free-plans-and-trials)
5. [Plans and the comparison table](#5-plans-and-the-comparison-table)
6. [How many plans, and the enterprise band](#6-how-many-plans-and-the-enterprise-band)
7. [The recommended plan](#7-the-recommended-plan)
8. [Monthly and yearly](#8-monthly-and-yearly)
9. [The billing questions](#9-the-billing-questions)
10. [Plan buttons](#10-plan-buttons)
11. [One source of prices](#11-one-source-of-prices)
12. [Usage and volume calculators](#12-usage-and-volume-calculators)
13. [Phones, machines, and access](#13-phones-machines-and-access)
14. [Order of the page](#14-order-of-the-page)

## 1. Show the price, or say why not

*Checks: E1.* Fit: `fit.md`, the first row of the strength table.

A buyer who cannot find a price assumes it is high, or that the company will quote whatever the buyer looks able to pay. Many leave. Showing the price is the default for any product a team could buy without a call.

Some products really are priced per customer: custom scope, volume that varies tenfold, a contract per site. Then the pricing page still exists, and it does the work of a price:

| Say | Example shape |
|---|---|
| Why there is no list price | "Price depends on [what varies]. We quote for each customer." |
| What it depends on | The two or three inputs that move it: seats, volume, modules, support level |
| A figure to plan with | "Plans start at [amount] a year", or "Most customers with [size] pay between [amount] and [amount]" |
| What is included at that figure | So the figure means something |
| How fast the quote comes | "A quote within [time] of your request" |
| What the buyer can do now | A calculator, a request form, a call, a sample quote |

Do not say "contact us" and stop. Do not invent a range to look open: a figure that no customer pays is a claim without proof (H2).

A mixed site shows the self-serve prices in full and gives the enterprise band its own explanation (section 6).

## 2. The anatomy of a price

*Checks: E2, P3.*

Every price has five parts. A buyer reading it should never have to ask about any of them.

| Part | Says | Common gap |
|---|---|---|
| Amount | The number | Rounded or marketing-only ("from") with no basis |
| Currency | Which one, by symbol and code where the site serves several | A bare "$" on a site read in several countries |
| Unit | Per user, per workspace, per 1,000 events, flat | Per-seat shown without saying who counts as a seat |
| Period | Per month, per year, one time | "/mo" beside a price that is billed yearly |
| Tax | Included, or added at checkout | Silent. Buyers outside the home market guess. |

Write it as one line the buyer can read aloud: "[amount] [currency] per [unit] per [period], [tax statement]".

**A worked example** goes beside any per-seat or usage price. Use the buyer's own scale, and show the arithmetic.

> [Plan name] is [amount] per user per month, billed yearly. A team of [number] pays [total] a year, before tax.

For usage, work one case from input to total: "[number] [units] in a month: the first [included] are included, the next [number] cost [amount] each, so [total]." A buyer who can check the sum trusts the page. A calculator extends the same idea (section 12).

Keep one style for showing a price on every page (M2): same order of parts, same type, same place for the period. Show the period inside the price, in the same text block, not in a footnote.

Keep prices as text in the page's first HTML response, in real text elements (P3). A price inside an image, a PDF, or a widget drawn only by script is invisible to search engines, assistants, and a visitor whose script failed (L2).

## 3. No surprises at checkout

*Checks: E3, K3, G1.*

The test is simple: go from the pricing page to the step before payment, and compare the number. Any difference is a fault, whatever its cause.

The usual causes:

- A setup, onboarding, or implementation fee that appears only in the order.
- A minimum number of seats, or a minimum commitment, not on the plan card.
- An add-on needed for the feature the plan card showed.
- A payment-method fee, a currency conversion, or tax added at the last step.
- A "starting at" price that no plan can actually be bought at.

Put each of these on the pricing page, beside the plan it applies to. If a fee is required, it is part of the price. A recurring fee that is optional is shown as optional, and unticked (K3).

The order summary shows the total, what is charged now and when, and the renewal date and amount before the buyer commits (G1). See `conversion.md`, section 9.

## 4. Free plans and trials

*Checks: E4, K4.*

Four things are stated on the pricing page, next to the offer, in a short block a buyer reads in ten seconds:

| Question | Answer in words | Not this |
|---|---|---|
| What are the limits? | "Up to [number] [units]. Features: [the main ones left out]." | "Limited features" |
| How long? | "[number] days from sign-up" or "No time limit" | "Try it free" |
| Is a card needed? | "No card needed", or "Card needed. You are not charged until [date]." | Silence |
| What happens at the end? | "Your account moves to [plan] and your data stays", or "You are charged [amount] on [date] unless you cancel" | "Upgrade to keep going" |

Pick the honest default for each kind:

- **A free plan** has no end date. Say what it cannot do, and what happens to work past the limit: blocked, read-only, or charged.
- **A trial without a card** ends by itself. Say that nothing is charged, and what the account becomes: a free plan, read-only, or deleted after [period].
- **A trial with a card** is the form of offer most often found in a complaint. Say the amount and date of the first charge, send a reminder before it, and offer cancellation as easy as sign-up (K4).
- **A reverse trial** (full features for a period, then a free plan) names both states and the date of the change.

A trial that needs a card asks only what the product needs to start. The trial page says so in plain words, and the checkout shows the charge it will make (G1).

## 5. Plans and the comparison table

*Checks: E5, M2.*

Plans exist because buyers differ in what they need. A plan is worth showing when a buyer can name how it differs from the next: more people, more volume, a feature for a specific job, a level of support.

**The comparison table lists only what differs.** Rows that are the same on every plan go in one line above the table: "Every plan includes [list]." A row with a check in every column is noise, and it pushes the rows that decide down the page.

**Group rows by what the buyer gets done,** not by the company's modules (D6). The headings are the buyer's own words:

| Instead of | Write |
|---|---|
| Core, Advanced, Enterprise features | [Job one], [Job two], [Job three] |
| SSO, SCIM, SAML | Sign in and user management |
| Tier 2 SLA | Support: response within [time] |
| Seats / Workspaces / Environments | People, projects |

Each row says a quantity or a fact, not only a tick: "[number] projects", "[time] history", "Included", "Not included". A row a buyer cannot define is reworded first. If the term must stay, it gets a short explanation, never a jargon term alone (J1, I5).

**Explaining a row.** The table has no room for definitions, so this is the one place an info button fits:

- A visible icon beside the row's name, as a real button with its own name ("About audit log"). It opens by click, tap, and keyboard, never only by hover (N5), and Esc closes it.
- One or two sentences saying what the row is and what it does for the buyer, with the text in the page's source (P3).
- Limits, fees, and conditions stay in the cell or in a line under the table, never behind the button (E3, E4).

**Name every plan once and use that name everywhere** (J2, E11).

**Link a row to what it does.** A feature in a comparison table that has a page is linked to that page, so a buyer can see it working before paying for it.

**Keep the table in the page's text,** with real headers and cell values, so a screen reader and a crawler can read it (P3, O4).

## 6. How many plans, and the enterprise band

*Checks: E6, E7, C10.*

Three or four plans side by side is as much as a buyer compares in one look (E6). More than four hides the decision. If a product has more kinds of plan, split by buyer: individuals and teams on one view, larger organizations on a band below.

**The enterprise band** is not a plan with a hidden price. It is a short section that says:

- What triggers it: a volume, a team size, a requirement (single sign-on, data location, audit logs, a custom contract, a security review).
- What is added beyond the top plan: a list in the buyer's words.
- How buying works: a call, a scoping step, a procurement path, a time to start.
- The action: "Talk to sales", with how soon a reply comes.

A product with no enterprise buyer has no enterprise band (`fit.md`). Do not add one to look established.

A site with one plan shows one plan, with its price. Do not pad a single product into three tiers.

## 7. The recommended plan

*Checks: E7, O5.*

Mark one plan as recommended when most buyers should start there, and say for whom: "For teams of [number] to [number] who [job]". The label is information about fit.

Use "Most popular" only if it is true by a count the company can name. A label on the plan the company wants to sell is a false claim (H2). If the claim is true, say the basis where it can be checked: "Chosen by [share] of customers in [year]" only with the real figure.

Color is not the only signal (O5). Mark the recommended plan with a text label, and a visible outline or position as well as a color. A buyer using a screen reader hears "Recommended for [audience]" in the plan's heading or label.

## 8. Monthly and yearly

*Checks: E8, E2.*

A switch between billing periods works when it is plain about three things:

1. **The period is inside every price:** "[amount] per user per month, billed yearly" or "...billed monthly". A bare "[amount]" that changes when a toggle moves is not enough.
2. **The saving is in money,** not only a percentage: "Save [amount] a year". Percentages hide the base.
3. **The default is visible.** The selected side of the switch is clear in more than color (O5), and the period the page opens with is the one most buyers use.

Avoid showing the yearly price divided by twelve as a headline "monthly" figure unless the text beside it says plainly that it is billed once a year (`fit.md`). Show both amounts and say which one is charged.

The switch is a real control: reachable by keyboard, named, with its state in the page (O2, O4, P7). The chosen period carries forward into checkout (G3, section 10).

## 9. The billing questions

*Checks: E9, P8.*

Below the table, answer in plain sentences the questions that block a purchase:

| Question | The answer includes |
|---|---|
| Can I change plans? | When it takes effect, how a charge is prorated |
| Can I cancel? | How, where, when it ends, what is kept (K4) |
| Do you give refunds? | The window and the conditions, or "No refunds", stated |
| What if I go over a limit? | Blocked, charged, or warned: which, and at what rate |
| How can I pay? | Cards, invoice, bank transfer, and the minimum for each |
| Do I get an invoice? | Format, VAT or tax number, where to find it |
| Is tax included? | Which tax, and from where it is charged (E2) |
| Discounts | Nonprofit, education, startup: who qualifies and how to apply |

Each answer is open text on the page, not behind a form or a chat. Questions buyers ask an assistant are the same ones: a page that answers them in sentences is the page an assistant quotes (P8).

## 10. Plan buttons

*Checks: E10, G3, J4, C6, F9.*

A plan's button names what happens when it is pressed, in sentence case: "Start free trial", "Buy [plan name]", "Talk to sales", "Get started free". Never "Select", "Choose plan", or "Continue" alone (J4).

The button carries the plan into the next step. A buyer who picks a plan, a billing period, and a seat count is not asked the same questions again at sign-up or checkout (G3). Test by starting from each button and reading the first screen after it: it already says the chosen plan.

The same words lead to the same place everywhere (C6). If "Start free trial" is on the home page, in the header, and on a plan card, each lands in the same sign-up, with only the chosen plan differing.

Where a plan needs a person ("Talk to sales"), the button leads to the demo or contact flow with the plan already noted (`conversion.md`, sections 5 and 6).

## 11. One source of prices

*Checks: E11, M7.*

A price lives in one place, with an owner, and every page reads it. The pricing page, the product page that mentions a price, the checkout, the in-product upgrade screen, the invoice, and the help center should show the same plan name and the same amount (E11).

Ways to keep it so:

- A single data file or record of plans and prices that the site, the checkout, and the product all read.
- An automated test that reads each price from that source and compares it with each place it appears (see "Checks a project should automate" in `checks.md`).
- A named owner and a review date for the prices, so a price change is a task with someone's name on it (M7).

Elsewhere on the site, a price is stated once and linked: a blog post says "see [current pricing]" and does not copy the number into prose that will go stale. Where a price must appear in text, mark it with its date.

## 12. Usage and volume calculators

*Checks: E12, E2, P3.*

A calculator is right where the price moves with volume: events, messages, seats, storage, hours. It is wrong where a table would do. Keep it small.

- **Inputs in the buyer's units:** "emails a month", not "tier selector".
- **Show the arithmetic,** line by line: included amount, the number over, the rate, the sum. A total alone cannot be checked.
- **Show the unit and period of the result** (E2), and whether tax is included.
- **Offer a typed number** beside any slider, so an exact volume can be entered. A slider alone fails buyers with a specific figure.
- **Start with a sensible default,** one a typical buyer recognizes, with the result already shown.
- **Link the result to an action:** "Start free trial" or "Talk to sales" with the entered numbers carried forward (G3).
- **Keep a text version.** The rates are in plain text beside the calculator, not only inside it (P3, L2).

A calculator that asks for an email before showing a result is a form in front of a price. Do not do it (F8, E1).

## 13. Phones, machines, and access

*Checks: N3, N1, N4, P3, P5, O5.*

**On a phone,** a table of four columns does not fit at 390 px. Two patterns work:

| Pattern | Good for | Keep |
|---|---|---|
| Stacked plans, each a card with its own rows | Three or four plans with short rows | The plan name in each card and the price at its top |
| A plan picker above a single column of rows | Long tables | The picker and the plan name in view as the table scrolls |

Never shrink the table and require sideways scrolling (N1, N3). Each button is a comfortable target (N4).

**For machines,** the page states its prices as text (P3). Where the product has offers, structured data lists them with the same price, currency, and period as the page, and nothing the page does not show (P5). See `machines.md`.

**For access,** the table has real headers. A check mark has a text equivalent, for example "Included" read aloud, and an empty cell says "Not included" (O4, O5). The recommended plan is marked in words (O5).

## 14. Order of the page

*Checks: C1, C8.*

The pricing page answers one question: "What will it cost me, and what do I get?" A sequence that follows the buyer's questions:

1. The plans, with prices and buttons, and the period switch.
2. What every plan includes.
3. The comparison table, grouped by job.
4. The free plan or trial terms, if they do not sit in the first block.
5. The enterprise band, when the fit calls for it.
6. Proof near the decision: a customer who bought at this size, with a real outcome (C7, H1).
7. The billing questions.
8. The last action, again: the primary button and "Talk to sales" for those who need it (N2).

Take out any section that changes nothing the buyer decides (C9).
