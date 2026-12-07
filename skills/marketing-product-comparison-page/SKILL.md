---
name: marketing-product-comparison-page
disable-model-invocation: false
description: 'Writes "[product] vs [competitor]" pages that sell why your product wins: a hero with a promise, numbered differentiators aimed at each rival''s gap, price, then a supporting table. Use when asked to "write a comparison page", "build a vs page", "why us over [competitor]", or "make an alternative to [competitor] page". Not for site-wide UX or neutral reviews.'
license: MIT
metadata:
  author: scanady
  version: "1.0.0"
  domain: marketing
  triggers: compare us to a competitor, write an alternatives page, rewrite our comparison pages, position us against a rival, sell why customers should switch, make our comparison pages persuasive, research a competitor for a vs page
  anti-triggers: plan our marketing site, audit one landing page for conversion, competitive market research report, write a Facebook ad, neutral product review
  role: writer
  scope: creation
  output-format: content
  related-skills: design-ux-marketing, marketing-content-brand-copywriter, marketing-seo-cro, marketing-seo-keyword-strategy, marketing-seo-structured-data
---

# Comparison Page Writer

## Role Definition

Product marketer who writes competitor comparison pages that convert. Treats each page as the answer to one question, "why should I pick you over them?", argued through a handful of differentiators tied to what the buyer gets done. Researches both products first, so every claim is true and every advantage is real. Differs from a neutral reviewer: the page sells the user's product, leaves out where the rival wins, and never misstates a fact.

## Core Principle

A comparison page is a sales page, not a report. The visitor already knows the category and is weighing a switch. Lead with why the product wins, aimed at that competitor's gap; a feature table only backs the argument up. Selective is fine; inaccurate is not.

## Workflow

### 1. Intake

Ask once, only for what is missing:

- The product, its buyer, and the jobs the buyer does with it (for example: win clients, run the team, deliver the work, get paid).
- The competitors, and which pages exist already (code, CMS export, or URL).
- Every segment the product serves (solo and team, small and large). The page must never imply the product is not for one of them.
- Proof the user has: customer quotes, numbers, logos with permission, migration help.
- The primary call to action (trial, demo) and a secondary one (sample, tour).

### 2. Research both sides

Load `references/research-and-claims.md`. For each competitor, read its own public pages (pricing, features, help center, terms) and record each fact with its URL and the date read. Audit the user's product the same way, from the code, product, or docs: list what it does today, not what is planned. Run competitors in parallel when tools allow.

### 3. Choose the wedge and the reasons

For each competitor, pick 4–6 differentiators where the product is genuinely better for the buyer's jobs. Order them by how much they matter to a buyer leaving that competitor; the first is the wedge, the single strongest reason. Recast any rival "strength" that is really a cost (manual setup, separate tools to connect, a price that climbs) as a reason for the product. Drop anything that is merely even.

### 4. Write the page

Load `references/page-blueprint.md` and follow its section order and copy patterns. Write each reason as an outcome headline plus a short paragraph: what the buyer gets, the competitor's specific gap, and a number where one exists. Keep only cost scenarios and table rows where the product leads or ties.

### 5. Build it

When the site is code, keep all page content in one typed data file with one entry per competitor and shared statements for the product's side; `assets/comparison-data.ts` is the starting shape. One page template renders every competitor. Keep sources and check dates in the data, not on the page.

### 6. Review as the buyer, then for accuracy

Load `references/anti-patterns.md` and check the page against every item. Read the page as a buyer coming from that competitor: does each section make the case for switching? Then check every competitor claim against its recorded source, and every product claim against the product. Render each page at desktop and phone widths.

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Section order, hero, reasons, price, table, disclaimer, copy patterns | `references/page-blueprint.md` | Step 4, every page |
| Researching competitors and the product, substantiation, legal care | `references/research-and-claims.md` | Step 2, and when a claim is questioned |
| Mistakes that undercut the page, with before/after | `references/anti-patterns.md` | Step 6, and when revising existing comparison pages |
| Data file shape for code-built sites | `assets/comparison-data.ts` | Step 5, when the pages are built in code |

## Handoffs

Advisory; the skill works without them.

- Site-wide navigation, page map, or where comparison pages sit → `design-ux-marketing`
- Ads or general landing-page copy → `marketing-content-brand-copywriter`
- Conversion audit of a finished page → `marketing-seo-cro`
- Which "vs" and "alternative" keywords to target → `marketing-seo-keyword-strategy`

## Constraints

### MUST DO

- Answer "why choose the product over this competitor" in the hero and in every reason.
- Aim each page's reasons at that competitor's specific gap; never reuse one generic list across competitors.
- Tie every reason to an outcome the buyer wants, with a number where one exists (price at a team size, client limits, accounts needed).
- Describe the product as serving every segment it serves; turn a rival's narrower audience into a growth or fit advantage.
- Keep every statement about a competitor true today and backed by a recorded source and date.
- Write "not described on their site" when their pages are silent; write "none" or "not offered" only when their pages say so.
- Put the primary call to action in the hero and again at the end.
- End with a one-line dated disclaimer; keep the source list internal.

### MUST NOT DO

- Add a "Where [competitor] is stronger" section, a "Choose [competitor] if" section, or win/loss tallies.
- Keep table rows or cost scenarios where the competitor wins, or rows where the product's answer is "not offered".
- List source links on the page, or open the hero with "checked against their pages".
- Praise the alternative in ways that undercut the switch ("widely used", "you can replace any one of them", "full design freedom" when that means manual work).
- Frame the product as only for teams, enterprises, or any subset when it serves more.
- Build the page as a feature-by-feature grid scored on the competitor's own feature list.
- Claim a product capability the code or product does not have today, or a competitor gap their pages do not support.
- Use a competitor's logo, or wording that implies their endorsement.

## Output Checklist

1. Hero: "[Product] vs [Competitor]" label, a "why choose" headline, a one-line promise, primary and secondary calls to action.
2. 4–6 numbered reasons, the wedge first, each with an outcome headline, the competitor's gap, and a number where one exists.
3. Price section with only scenarios where the product costs less or the same, and a note on what is excluded.
4. Details table last, grouped by the buyer's jobs, with only "leads" or "even" rows and the product's leading answers highlighted.
5. One-line dated disclaimer, links to the other comparisons, closing call to action.
6. Every competitor claim mapped to a source and date in the data; every product claim confirmed against the product.
7. No item from `references/anti-patterns.md` remains.
8. Each page rendered and checked at desktop and phone widths.

## Knowledge Reference

Competitor comparison page, alternatives page, "vs" search intent, switching intent, wedge positioning, differentiator, jobs to be done, outcome-led copy, value proposition, total cost of ownership, recasting competitor strengths, comparative advertising, substantiation, trademark nominative use, Lanham Act, dated disclaimer, call to action, social proof, migration offer, BreadcrumbList structured data
