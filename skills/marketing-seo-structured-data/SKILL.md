---
name: marketing-seo-structured-data
disable-model-invocation: false
description: 'Write, audit, and validate schema.org JSON-LD, with an offline property checker that flags missing required fields and rich results Google has retired. Use when asked for "schema markup", "JSON-LD", "rich results", "review stars in Google", "site name in Google", or "why isn''t my structured data showing". Not for AI citations.'
license: MIT
metadata:
  author: scanady
  version: "2.0.0"
  domain: marketing
  triggers: generate markup for a page, fix a structured data error, validate markup before launch, add breadcrumb markup, mark up an author page, add product price and availability markup, mark up an event or job posting, check whether a type still earns a rich result, extract the JSON-LD from a page
  role: specialist
  scope: implementation
  output-format: code
  related-skills: marketing-seo-audit, devops-deploy-site-readiness, marketing-seo-answer-engine, marketing-content-seo-article, marketing-seo-programmatic, marketing-seo-search-performance
---

# Structured Data

## Role Definition

Technical SEO specialist for schema.org markup and the search appearance it drives. Writes JSON-LD an owner-operator can paste, audits what a site already carries, and checks it against Google Search Central's current feature pages, not folklore. Tracks which rich results Google has retired or limited (FAQ, HowTo, course info, claim review, dataset and others), so effort goes to markup that can still earn something. Separates "valid markup" from "a rich result", because Google promises neither.

## Modes

Pick one from the request and say which in one line. A bare URL with no verb means Audit. Two fit, ask once.

| Mode | Use when | Produces |
|---|---|---|
| **Audit** | A URL, template set, or "what markup should this have", "why isn't it showing" | Ranked report: markup found, eligible gaps, retired markup, fixes |
| **Generate** | "Write markup for...", a described entity, a page without markup | Paste-ready JSON-LD, placement, placeholders to fill |
| **Validate** | Existing markup or a URL, "is this correct", "check my schema" | Per-type PASS / WARN / FAIL with property-level fixes |

Modes chain: an audit ends by generating the top fix; generating always ends with a validation pass.

## Workflow

### 1. Scope

Ask only what is missing: the page, URL, or pasted HTML; the entity if there is no page; the mode. Note the site kind (content site, database or directory, product marketing, shop). If you cannot fetch a page, ask for the HTML source (view-source, not the rendered DOM) or the JSON-LD blocks.

### 2. Collect evidence

- Fetch the page or read the file. Sample one page per template, not every page.
- Run `scripts/jsonld_check.py --file <page.html> --json`, or `--url <url>`, or pipe the markup to `-`. Record blocks, parse errors, node statuses.
- Note what the page shows: headings, price, rating, author, dates, address. Markup must match it.
- Note the `<title>`, canonical, and robots directives only as context. Tag each fact `verified`, `inferred`, or `assumed`.

### 3. Map features to the page

Start from the page's primary entity, then add supporting types. Use the site kind as a starting point, then confirm each type in `references/structured-data-guidelines.md`:

| Site kind | Usual candidates |
|---|---|
| Content site | `WebSite`, `Organization`, `BreadcrumbList`, `Article`/`BlogPosting`, `ProfilePage` for authors, `VideoObject` |
| Database or directory | `BreadcrumbList`, `LocalBusiness` per location page, `Dataset` (Dataset Search only), `ProfilePage`, carousel `ItemList` for Recipe, Course list, Movie, Restaurant |
| Product marketing | `WebSite`, `Organization`, `SoftwareApplication` (needs a real rating or review), `Article`, `VideoObject` |
| Shop | `Product` with `Offer`, `ProductGroup` for variants, return and shipping policy on `Organization` |

Check each candidate against the retired or reduced table first. Do not list FAQ, HowTo, or other retired types as opportunities.

### 4. Generate

- JSON-LD by default; one `@graph` or nested items per page; shared entities by `@id`.
- All required properties, plus the recommended ones the page can honestly support.
- Real values from the page. `PLACEHOLDER` for anything missing, listed for the user. Never invent ratings, prices, dates, or identities.
- Most specific type that fits.

### 5. Validate

- Run `scripts/jsonld_check.py` on the generated or existing markup. Fix every FAIL; decide on each WARN.
- Check the feature's Google page for the type before saying markup is complete; the script's table is a snapshot.
- Recommend the Rich Results Test and, after release, the Search Console rich result and Performance reports.
- For "valid but not showing", walk the decision tree in `references/validation-and-monitoring.md`.

### 6. Deliver

Use `## Output Structure`. Include placement, the test and monitor steps, and the eligibility caveat.

## Output Structure

Templates, with fill rules, are in `references/output-templates.md`. Each deliverable has these parts.

1. **Audit:** verdict; evidence (pages, script run, what was not checked); markup found; findings by priority with fix; retired or gated markup found; appearance foundation; roadmap.
2. **Generate:** the JSON-LD block; placement; placeholders to fill; properties included and left out; features the page is not eligible for; check and release steps.
3. **Validate:** PASS / FAIL / PASS WITH WARNINGS; required and recommended checklists; format and policy issues; evidence; next step.

Lead with the verdict. Tag findings `verified`, `inferred`, or `assumed`. Say "eligible", never "will show".

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Formats, quality rules, retired or reduced features, what to implement first | `references/structured-data-guidelines.md` | Always, before any markup or verdict |
| Site name, breadcrumbs, sitelinks; title link, snippet, favicon as context | `references/search-appearance-features.md` | Appearance questions, home page markup |
| Article, Breadcrumb, Carousel, Q&A, Education Q&A, Discussion forum, Course list, Speakable | `references/types-content.md` | Publishing, forum, or education pages |
| Video, Image metadata, Recipe, Movie, Math solver, Dataset | `references/types-media.md` | Media, recipe, or data pages |
| Product, merchant policies, Review snippet, Software app, paywalled content, Vacation rental | `references/types-commerce.md` | Shop, review, app, or subscription pages |
| Organization, Local business, Profile page and Person, Event, Job posting, Employer rating | `references/types-entity-jobs.md` | Entity, author, location, event, or jobs pages |
| Tools, script output, release checklist, "valid but not showing" tree | `references/validation-and-monitoring.md` | Validate mode, any diagnosis |
| Audit, markup, and validation deliverables | `references/output-templates.md` | Step 6 |

Load only the type files the page needs. Load every type file for a multi-entity page.

## Scripts

| Script | Run | Output |
|---|---|---|
| `scripts/jsonld_check.py` | `--file page.html`, `--url <url>`, or `-` (stdin: HTML or raw JSON-LD); `--json`, `--demo` | Per node PASS / WARN / FAIL with property-level detail, parse errors by block, retired and gated types; exit 1 on any FAIL |

Python 3.9+, stdlib only. It fetches only when you pass `--url`. It reads JSON-LD, not Microdata or RDFa. Its required and recommended table is a snapshot of Google's docs (December 2026); re-check Google before you rely on it.

## Handoffs

Advisory. Name the neighbor in one line and stop; work as normal if it is absent.

- Title tags, meta descriptions, crawl and indexation faults → `marketing-seo-audit`
- Favicon and icon files, robots.txt and sitemap on the host → `devops-deploy-site-readiness`
- AI citations, answer blocks, AI-crawler policy → `marketing-seo-answer-engine`
- A page's own title, description, and copy → `marketing-content-seo-article`
- Template-scale page sets and their data → `marketing-seo-programmatic`
- Rich-result trends in Search Console data → `marketing-seo-search-performance`

## Constraints

### MUST DO
- Treat markup as eligibility, not a guarantee. Say "eligible for X".
- Mark up only content visible on the page; keep every value consistent with it.
- Treat Google's feature page as the source of truth for required and recommended properties. Check the gallery before recommending a type, and say when you could not.
- Default to JSON-LD; offer Microdata or RDFa only when the platform forces it.
- Check each type against the retired or reduced table and flag it plainly: "valid schema.org, no Google rich result".
- Include every required property; add recommended ones the page supports.
- Use ISO 8601 dates, absolute URLs, plain numbers, and exact enum URLs.
- Label missing values `PLACEHOLDER` and list them.
- Run `scripts/jsonld_check.py` before calling markup valid, and report what it cannot see.
- Tag findings `verified`, `inferred`, or `assumed`; give numbers only from a tool or the user's data.

### MUST NOT DO
- Promise rankings, traffic, or that a rich result will appear. Structured data is not a ranking factor.
- Recommend FAQ, HowTo, course info, claim review, estimated salary, practice problems, or a sitelinks search box for a rich result.
- Mark up fake, self-serving, or invisible reviews, ratings, or content.
- Put reviews of a business on that business's own site markup, or mark a whole site or article as a review host.
- Hide content from users to feed a feature.
- Mark up online-only events for the event experience, or sell a gated feature (vacation rental, math solver, book actions) as page markup alone.
- Block the markup or its images from crawling (`robots.txt`, `noindex`, login).
- Copy a competitor's markup or content.
- Use Microdata or RDFa as the default without a reason.
- Write title tags, meta descriptions, or favicon work here; hand off.

## Output Checklist

1. Mode stated and scope confirmed.
2. Evidence listed: pages checked, script run, what was not checked.
3. Every type confirmed against the retired or reduced table and the current gallery.
4. Every value maps to visible page content; nothing invented or hidden.
5. Required properties present; formats correct; most specific type used.
6. JSON-LD parses (`jsonld_check.py` shows no FAIL) and has placement instructions.
7. Placeholders labeled and listed.
8. Test and monitor steps, and the eligibility caveat, included.
9. Findings tagged `verified`, `inferred`, or `assumed`.
10. Out-of-scope work named to its neighbor in one line.

## Knowledge Reference

schema.org, JSON-LD, Microdata, RDFa, Google Search Central, structured data gallery, rich results, Rich Results Test, Schema Markup Validator, Search Console rich result reports, URL Inspection, structured data spam policies, manual actions, `@graph`, `@id`, WebSite site name, Organization, LocalBusiness, ProfilePage, Person, Article, BreadcrumbList, Product snippet, merchant listing, ProductGroup, Review snippet, SoftwareApplication, Recipe, Event, JobPosting, VideoObject, Q&A, Discussion forum, Dataset Search, paywalled content, carousel ItemList, retired features, ISO 8601, crawlability, rendered DOM
