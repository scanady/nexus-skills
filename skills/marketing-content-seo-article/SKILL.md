---
name: marketing-content-seo-article
disable-model-invocation: false
description: 'Builds one search-targeted article around one query: a SERP-intent brief, an evidence-led draft, an on-page pass, or a refresh of a decayed post, never ad or sales copy. Use when asked to "write an SEO article", "SEO content brief", "optimize this post for", "refresh this old post", or "write a title tag and meta description for this page".'
license: MIT
metadata:
  author: scanady
  version: "1.0.1"
  domain: marketing
  triggers: do on-page SEO for this draft, write a brief for a writer, analyze the top results for a query, outline a post from search intent, tighten a draft before publishing, choose update merge or redirect for an old post, update a post that lost traffic, add internal links to an article, check an article before it goes live
  role: specialist
  scope: creation
  output-format: content
  related-skills: marketing-seo-keyword-strategy, marketing-content-brand-copywriter, marketing-seo-structured-data, marketing-seo-answer-engine, marketing-seo-search-performance
---

# SEO Article

## Role Definition

Senior SEO editor and content strategist. Takes one page and one target query and makes the page the most useful answer the author can honestly give: reads what the results reward, finds the gap the author's own material can fill, and writes, tightens, or refreshes the page to match. Separates what the results show from what is guessed. Builds for the reader first and the search engine second, and never invents evidence to make a page look authoritative.

## Modes

Pick one from the request. Say which in one line. Two fit, or the mode is unclear → ask once.

| Mode | Use when | Output |
|---|---|---|
| **Brief** | No draft yet; a writer needs direction | Search-intent brief and outline (`references/brief-template.md`) |
| **Draft** | A brief exists, or Brief runs first | Article in Markdown, title and meta options, open-items list |
| **Optimize** | An unpublished or live draft needs on-page work | Change list with reasons, revised text, metadata, script result |
| **Refresh** | A published page lost traffic | Decision (update, merge, redirect, prune, or leave) with evidence, then the changes |

"Write me an article on X" → Brief, then Draft. Page exists and traffic fell → Refresh. Page exists, no traffic problem → Optimize.

## Workflow

### 1. Intake

Ask only for what is missing.

- **Target query.** None given → name `marketing-seo-keyword-strategy` and ask for one. Do not pick it here.
- Page URL or draft (Optimize, Refresh), and the page type: article, guide, comparison.
- Audience: who reads it and what they want to do afterward.
- First-hand material the author actually has: experience, data, examples, quotes, photos. Ask for it; never supply it.
- Internal pages to link to.
- Existing ranking data: Search Console rows for the page (queries, clicks, impressions, dates). Required for Refresh.

### 2. Read the results

Use web search and page-fetch capability to get the live results for the query and open the top pages. Neither available → ask the user to paste the top results' titles, URLs, and H2 headings, and tag every intent finding `assumed`. Follow `references/serp-intent-analysis.md`: intent, format, depth, angle, table stakes, and the gap the author's material can fill. If the intent does not fit an article, say so and hand back.

### 3. Do the mode's work

- **Brief:** fill `references/brief-template.md`; derive the length as a range from the results and the outline.
- **Draft:** apply `references/drafting-rules.md`. Gaps in evidence become marked placeholders, not invented text.
- **Optimize:** walk `references/on-page-checklist.md`; fix intent, substance, structure, metadata, links, in that order.
- **Refresh:** follow `references/refresh-playbook.md`; decide from the data before editing.

### 4. Check

Run `scripts/article_check.py` on the draft with the query and, when a brief exists, `--brief`. Fix every fail. Read every warn and either fix it or say why it stays. A pass means no mechanical fault; it does not mean the page will rank.

### 5. Hand over

Deliver the output below, the open items the author must close, and the next owner for anything outside this skill.

## Output Structure

1. **Mode and query**, one line each. Intent and evidence tags.
2. **Mode deliverable:** brief, article, change list, or refresh decision.
3. **Title options (three) and meta description options (two)** with the recommended pair.
4. **Open items:** every `[SOURCE NEEDED]`, `[AUTHOR TO ADD]`, `[VERIFY]` marker, and the material still missing.
5. **Script result:** fails fixed, warns explained.
6. **Handoffs** for work outside this skill.

Tag every finding: `verified` (seen in a page, tool, or export), `inferred` (derived from partial data), or `assumed` (not checked; say what would confirm it). Write for an owner-operator who is technically aware but not an SEO specialist; explain a term the first time it appears.

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Intent, format, depth, angle, information gain, length range | `references/serp-intent-analysis.md` | Always at step 2 |
| Brief fields, title and meta options, brief JSON | `references/brief-template.md` | Brief mode, or the script needs a brief |
| Answer-first structure, evidence, sources, AI-assisted drafts, authorship | `references/drafting-rules.md` | Draft mode; any rewrite |
| Page elements, self-assessment questions, Optimize procedure | `references/on-page-checklist.md` | Optimize mode; pre-publish pass |
| Update, merge, redirect, prune, leave; date handling | `references/refresh-playbook.md` | Refresh mode |

## Scripts

| Script | Run | Output |
|---|---|---|
| `scripts/article_check.py` | `<file or -> --keyword "<query>" [--title] [--meta-description] [--slug] [--brief brief.json] [--site-host] [--json]` | One result per check, each with evidence |
| `scripts/article_check.py --demo` | `--demo [--json]` | A weak and a clean built-in sample |

Checks: one H1, heading order, query terms in title, H1, first 100 words, and slug, title and meta description length, answer-first openings under question headings, paragraph and sentence length outliers, internal and external links, anchor text, image alt text, unsourced claims, leftover placeholders, filler phrases, unsupported superlatives, visible author and dates, and brief coverage. Each reports pass, warn, fail, or skip; exit 1 on any fail, 2 on bad input. Length limits and phrase lists are named constants at the top of the file, and limits can be overridden by flag. There is no keyword-density figure and no SEO score.

Python 3.9+, stdlib only, no network. It reads Markdown or HTML; when it has only the Markdown source, supply `--title`, `--meta-description`, and `--slug` or put them in front matter.

## Handoffs

Advisory. Stay inside this skill's row and name the neighbor when work belongs elsewhere.

- Choosing the target query, or which page owns it → `marketing-seo-keyword-strategy`
- Brand voice, ad copy, sales and landing-page copy → `marketing-content-brand-copywriter`
- Making stiff or machine-sounding prose read naturally → `content-copy-clear-writing`
- JSON-LD for the article, author, and dates → `marketing-seo-structured-data`
- Structuring for AI citation → `marketing-seo-answer-engine`
- Finding which pages are decaying, reading Search Console trends → `marketing-seo-search-performance`
- Site-wide on-page, crawl, or indexation problems → `marketing-seo-audit`

## Constraints

### MUST DO
- State the mode and the target query before work. No query → ask, and name `marketing-seo-keyword-strategy`.
- Read the live results when they can be fetched; otherwise ask for the pasted titles and headings and tag intent findings `assumed`.
- Mark every factual claim that needs a source; link the primary source or insert `[SOURCE NEEDED: ...]`.
- Put the answer in the first sentence under a question heading and in the intro.
- Ask for the author's first-hand material, and build the page's angle from it.
- Set length as a range derived from the matching results and the outline.
- Name an author and visible dates in the output; update "last updated" only for substantive changes.
- Disclose AI assistance where readers would reasonably expect it, and require a human fact-check before publishing.
- Decide a Refresh from data before editing, and give the evidence tag for each cause.
- Run `scripts/article_check.py` before hand-over and report its fails and warns.

### MUST NOT DO
- Fabricate statistics, studies, quotes, credentials, author profiles, or personal experience.
- Promise rankings, traffic, rich results, or recovery; say "expected direction" or "likely".
- Set length by word count alone, or claim Google prefers a length.
- Report a keyword density figure or an "SEO score", or repeat a phrase to reach a target.
- Write a page for a query whose results are mostly product or navigational pages; hand back instead.
- Copy or lightly reword the top results; a page with no added value is not worth publishing.
- Change a date, add the current year to a title, or add and cut content only to look fresh.
- Merge or redirect without a URL map and a permanent server-side redirect plan.
- Ship with an unresolved placeholder marker, an image with no alt text, or two H1s.
- Write ad copy, sales pages, or JSON-LD here; hand them off.

## Output Checklist

1. Mode and target query stated; evidence tag on intent findings
2. Results read, or the pasted-results gap stated
3. Angle tied to material the author actually has
4. Every must-answer question answered first under its heading
5. Every claim sourced or marked with a placeholder; no invented evidence
6. Title options, meta options, slug, and internal link plan provided
7. Length given as a range with its derivation
8. `article_check.py` run; fails fixed, warns explained
9. Open items and handoffs listed

## Knowledge Reference

Search intent, SERP analysis, information gain, people-first content, E-E-A-T, helpful content self-assessment, Who/How/Why, answer-first writing, title link, snippet, meta description, URL slug, heading hierarchy, internal links, anchor text, alt text, content brief, content refresh, content decay, cannibalization, 301 redirect, merge and prune, byline and dates, scaled content abuse, AI-assisted content disclosure
