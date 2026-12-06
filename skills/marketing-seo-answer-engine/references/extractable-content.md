# Extractable Content

Scope: restructure one page so an answer engine can fetch, parse, and quote it. Writing the whole article from a brief belongs to `marketing-content-seo-article`.

Evidence position (details in `claims-and-evidence.md`): Microsoft recommends answer-first blocks, headings, lists, tables, and self-contained phrasing. Google says no AI-specific rewrite or "chunking" is required and that organizing content for readers is enough. Treat every pattern below as reader-first and low cost. None is a documented citation lever. Never split one good page into fragments, and never write a sentence only a machine would want.

## Page-level checks

| Check | Pass condition | Level |
|---|---|---|
| Fetchable | Returns 200 to a plain request; no login or cookie wall; not blocked by CDN challenge; `noindex` and `nosnippet` absent | Documented (Google, Bing, OpenAI) |
| Content in server HTML | The answer text appears in the HTML before any script runs (fetch the page and search the response) | Documented for Microsoft; inferred for others |
| Not hidden | Key answers are not inside tabs, accordions, or "read more" widgets that need a click to render | Documented (Microsoft) |
| Not locked in files | Core facts are in HTML text, not only a PDF or an image | Documented (Microsoft) |
| One topic | Title, H1, and description agree on what the page answers | Documented (Microsoft) |
| Dated and attributed | Visible author, published date, last-updated date | Inferred |
| Sourced | Each statistic names its source and year | Documented (Microsoft: support claims with evidence) |

## Patterns

**1. Answer-first block.** Put a one- or two-sentence direct answer under the heading, before the nuance.

**2. Self-contained definition.** The sentence must still make sense when pulled out alone. Name the subject; do not start with "It", "This", or "They".

**3. Question headings.** Use the phrasing people type or say. Match the heading to the question the section answers, not a vague label.

**4. Lists and tables for parallel facts.** Steps go in a numbered list. Comparisons go in a table with named columns. Keep prose for reasoning.

**5. Statistics with source and date.** "Figure, what it counts, who measured it, year." Link the source. Use only numbers you can trace.

**6. Named entities, not pronouns.** Repeat the product, company, or place name where a pronoun would leave a quoted sentence ambiguous.

**7. Visible authorship and freshness.** Byline with a credential relevant to the topic, plus "Updated" date that changes only when the content changes.

**8. One claim per sentence.** Overloaded sentences blur which claim a system lifts (Microsoft names this as a mistake).

## Before and after

**Answer-first block**

Before:

> ## Pricing
> We know pricing can be confusing, so we wanted to take a moment to walk you through how we think about it. Over the years our approach has evolved...

After:

> ## How much does Acme Invoicing cost?
> Acme Invoicing costs `<price>` per month for one user and `<price>` per extra user, billed monthly. Every plan includes recurring invoices and late-fee reminders. Prices checked `<date>`.

Fill every placeholder from the owner's real price page. Never invent a figure.

**Self-contained definition**

Before: "It lets you automate this, so you do not have to chase them."

After: "Recurring invoices in Acme Invoicing send a customer the same invoice on a set schedule, so the owner does not re-enter it each month."

**Comparison as a table**

Before: a paragraph describing three plans.

After:

| Plan | Price per user per month | Users included | Recurring invoices |
|---|---|---|---|
| Solo | `<price>` | 1 | Yes |
| Team | `<price>` | up to 5 | Yes |

Use the owner's confirmed values in every cell. If a value is unknown, ask rather than guess.

**Statistic**

Before: "Most freelancers get paid late."

After: "`<share>` of freelancers in `<survey name>` reported at least one late payment in `<year>` (`<publisher>`, `<link>`)." Use a real survey the owner can cite, or drop the sentence.

**Pronoun to entity**

Before: "They also publish a changelog, which it updates weekly."

After: "Acme publishes a changelog and updates it weekly."

## Optimize-page procedure

1. Fetch the page as a plain request and read the raw HTML. Record what text is present without script.
2. List the 3 to 7 questions the page should answer. Take them from the owner, Search Console queries, support tickets, or the page's own headings. Do not invent search volume.
3. For each question, find the existing answer on the page. Rewrite the heading as the question, put the direct answer first, keep the nuance below.
4. Convert parallel facts into a list or table. Convert vague claims into measured ones with a source, or delete them.
5. Replace ambiguous pronouns and "this" openers.
6. Add or fix byline, published date, and updated date. Update the date only for real changes.
7. Check what stays: the page must still read well to a person. Remove any sentence that exists only for a machine.
8. Hand markup to `marketing-seo-structured-data`, and any full article rewrite to `marketing-content-seo-article`.

Deliver a before-and-after per changed block, plus a list of facts the owner must confirm.

## What not to do

- Do not bolt on an FAQ section of questions nobody asks. FAQ markup gives no documented AI benefit and its Google rich result is limited (see `marketing-seo-structured-data`).
- Do not write separate pages for each phrasing of one question. Google lists this as a scaled-content risk.
- Do not stuff exact-match question phrases. Google says AI systems understand synonyms.
- Do not rely on a target length. No vendor page gives one.
- Do not hide the real answer under a long story intro because it reads better to you.
