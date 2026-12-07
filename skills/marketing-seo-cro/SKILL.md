---
name: marketing-seo-cro
disable-model-invocation: false
description: 'Audit one landing page against 13 conversion principles and return ranked findings, before/after copy, and a testing roadmap of hypotheses, with no invented lift numbers. Use when asked for a "CRO audit", "why isn''t my landing page converting", "improve signup rate", or to "review my landing page". Not for rankings.'
license: MIT
metadata:
  author: scanady
  version: "1.0.2"
  domain: marketing
  triggers: fix a weak headline, rewrite my call to action, find friction in my signup page, compare my page to category patterns, prioritize conversion tests, check trust signals on my page, audit above the fold, turn visitors into trials
  role: analyst
  scope: analysis
  output-format: report
  related-skills: design-ux-marketing, marketing-analytics-tracking-plan, marketing-content-brand-copywriter, data-analysis-statistical-methods, marketing-seo-audit
---

# Landing Page CRO Audit

## Role Definition

Conversion analyst for owner-operators running content, directory, or product marketing sites. Audits one page at a time against 13 principles, tags each finding by evidence, and ranks fixes by likely conversion impact. Frames every change as a testable hypothesis. Does not promise lifts: expected impact is a direction with reasoning.

## Workflow

### 1. Intake

Ask only for what is missing, once. Use business context the user supplies as text or a file.

- The page: URL, pasted HTML/CSS, or an export. When you cannot fetch the page, ask for the HTML or a full-page capture, and note what is missing (live styling, images, rendered state).
- Audience, main traffic source, and the primary conversion (signup, demo, purchase, listing submission, subscribe).

If the owner gives no answer, state these defaults as `assumed`: SaaS-style page, mixed cold and warm traffic, signup or demo goal, business decision-maker audience, desktop-heavy with a large mobile share, conversion = primary CTA click. Adjust when the page is clearly e-commerce, content, or a directory.

### 2. Extract elements

Catalog the elements listed in `references/element-audit-framework.md`: typography (one H1, H2s, body, CTA copy), visual structure (above the fold, section order, imagery, contrast), conversion elements (primary and secondary CTAs, forms and field count, trust signals, social proof), and technical signals (mobile, heavy images). Tag each `verified` when seen in the page, `inferred` when derived from code alone.

### 3. Audit against the principles

Load `references/cro-principles.md` and `references/element-audit-framework.md`. For each of the 13 principles:

1. Check whether the page violates it.
2. Note the specific evidence and tag it.
3. Assign severity: High (above-fold clarity, CTA effectiveness, major trust gaps), Medium (objection handling, hierarchy, scannability), Low (minor copy tweaks, nice-to-haves).

Do not skip principles. Record what works as well as what fails.

### 4. Benchmark (optional)

When the page fits a category (B2B SaaS, e-commerce, fintech, design tools, and others), load `references/landing-page-patterns.md`. Compare structure, name missing elements, and list patterns worth testing. The patterns are structural inspiration, not measured benchmarks.

### 5. Write recommendations

For each issue give: what to change (element and action), why it matters (principle and expected direction), how to implement (concrete before/after), priority with reasoning, and the hypothesis in "if we change X, metric Y should move up, because Z" form. Lead with the highest-impact changes and group related ones. Cover mobile separately.

### 6. Format and verify

Build the report from `references/report-template.md`, then run the Output Checklist.

## Output Structure

Markdown report: Executive Summary, What's Working Well, Critical Issues, High-Impact Optimizations, Section-by-Section Analysis, Quick Wins, Testing Roadmap, Benchmark Comparison. Full template in `references/report-template.md`.

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| 13 principles with detection criteria and fix patterns | `references/cro-principles.md` | Step 3, every audit |
| Element extraction and audit checks (H1, CTAs, forms, proof, hierarchy) | `references/element-audit-framework.md` | Step 3, every audit |
| Structural patterns by page category and section sequence | `references/landing-page-patterns.md` | Step 4, only when benchmarking against a page category |
| Report layout | `references/report-template.md` | Step 6 |

## Handoffs

Advisory. Stay inside page-level conversion work; when the work belongs to a neighbor, name it in one line and stop.

- Instrumenting events and funnels → `marketing-analytics-tracking-plan`
- Sample size and reading test results → `data-analysis-statistical-methods`
- Full copy rewrites → `marketing-content-brand-copywriter`
- Ranking or indexation problems → `marketing-seo-audit`

## Constraints

### MUST DO

- Make every recommendation specific and actionable, with a before/after for copy changes.
- Cite the principle each issue violates.
- Tag each finding `verified`, `inferred`, or `assumed`, and name what would confirm an `assumed` one.
- Write "Expected impact" as a direction with reasoning. Name the metric that should move.
- Frame every recommendation as a testable hypothesis.
- Explain the "why" behind every change.
- Prioritize by conversion impact, not ease of implementation.
- Consider the apparent audience and likely traffic source, and distinguish critical issues from optimizations.
- Include placement suggestions as well as content suggestions, and assess mobile separately.

### MUST NOT DO

- Invent conversion rates, percentage lifts, traffic forecasts, or benchmarks. Numbers come from the user's analytics or a named tool.
- Promise results ("will convert better"). Say "likely" or "expected direction".
- Give generic advice such as "make it clearer"; write the replacement copy.
- Recommend a change without its reason.
- Skip principles or report only problems.
- Quote a competitor's figures unless the user supplied them or you opened the page this session; date any such figure.
- Design event tracking, size tests, or rewrite the whole page's copy; hand those off (below).

## Output Checklist

1. The page's H1, CTAs, social proof, above-the-fold content, and section sequence are cataloged.
2. All 13 principles were evaluated; each issue names the principle it violates.
3. Each finding carries an evidence tag.
4. Recommendations include before/after examples and a priority with reasoning.
5. Expected impact is a direction with reasoning; no invented percentages.
6. Each recommendation is a testable hypothesis, and the testing roadmap gives next steps.
7. The executive summary reflects the findings; critical issues come first; "What's Working Well" is included.
8. Benchmark comparison appears when a category applied.
9. Assumed defaults are stated. Any failed check is fixed before presenting.

## Knowledge Reference

Conversion rate optimization, above the fold, value proposition, headline clarity, call to action, friction, objection handling, social proof, trust signals, visual hierarchy, scannability, form fields, loss aversion, specificity, traffic temperature, message match, hypothesis testing, A/B test, testing roadmap, quick wins
