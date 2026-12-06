# Report Templates

Two templates. Fill every section with real findings; delete a section only when the mode does not produce it. Every finding carries an evidence tag: `verified` (seen in a file or page), `inferred` (derived from partial data), `assumed` (not checked; say what would confirm it). Verdicts are "likely" statements. No report promises approval; Google decides.

## Project audit report

```markdown
## AdSense Readiness Report

**Project:** [name or path]   **Site type:** [type]   **Date:** [date]
**Status:** [Likely ready / Needs work / Likely not eligible]   **Confidence:** [High / Medium / Low, and why]

### Summary
- Critical issues: [count]   Warnings: [count]
- [One or two sentences: the main blocker and the next step]

### Critical Issues (fix before applying)
1. [Issue]: [file or location]   [verified / inferred / assumed]
   - Problem: [what is wrong, and the policy it touches]
   - Fix: [specific change]

### Warnings (should fix)
1. [Issue]: [file or location]   [tag]
   - Problem: [description]
   - Recommendation: [change]

### Best Practices (consider)
1. [Recommendation]

### Not Assessed
[What was skipped and what would unlock it: live URL, traffic data, ad account access]

### Files Analyzed
- [list of files examined]
```

## Live-site review report

```markdown
# AdSense Site Review Report

**Site:** [URL]   **Review date:** [date]   **Site type:** [type]
**Verdict:** [LIKELY APPROVE / BORDERLINE / LIKELY REJECT]   **Confidence:** [High / Medium / Low]
**Rejection reason supplied:** [text, or "none; assumed low value content"]

## Executive Summary
[2-3 sentences: readiness and the primary blocker(s)]

## Category Ratings
Reviewer-judgment ratings from `review-criteria.md`. They are a triage aid, not a Google score.

| Category | Rating (0-10) | Status | Evidence tag |
|---|---|---|---|
| Content Quality & Depth | X | PASS / WARN / FAIL | [tag] |
| Content Originality | X | PASS / WARN / FAIL | [tag] |
| Content Volume | X | PASS / WARN / FAIL | [tag; volume bars are heuristics] |
| User Experience & Navigation | X | PASS / WARN / FAIL | [tag] |
| Site Identity & Trust | X | PASS / WARN / FAIL | [tag] |
| Technical Compliance | X | PASS / WARN / FAIL | [tag] |
| Policy Compliance | X | PASS / WARN / FAIL | [tag] |
| Search Engine Readiness (supporting) | X | PASS / WARN / FAIL | [tag] |

## Critical Issues (must fix before resubmitting)
1. **[Issue]**   [tag]
   - **Where:** [page(s) or site-wide]
   - **What a reviewer sees:** [reviewer perspective]
   - **Policy or standard:** [named Google policy, or "heuristic"]
   - **Fix:** [actionable steps]

## Warnings (should fix)
## Passes (what works)

## Page-by-Page Analysis
| Page | URL | Words | Depth tier | Status | Notes |
|---|---|---|---|---|---|

## Technical Checks
| Check | Status | Details |
|---|---|---|
| HTTPS / ads.txt / Privacy Policy / Terms / Consent (EEA, UK, CH) / Sitemap / robots.txt / Mobile | PASS / WARN / FAIL | [details] |

## Remediation Roadmap
### Priority 1: Critical
### Priority 2: Important (before resubmitting)
### Priority 3: Recommended

## Content Strategy Recommendations
[Only when content is the primary issue: pages needed, depth, niche focus, structure, publishing cadence. Volume figures are heuristics.]

## When to Resubmit
1. [ ] [Specific, measurable milestone]

Resubmit from the AdSense Sites page once every critical fix is live. The waiting period is a heuristic (about two to four weeks to let changes get recrawled); Google publishes no fixed wait.
```

## Rules for both templates

- Cite a named Google policy for every finding, or write "heuristic".
- Give every issue a fix; give every score its evidence.
- Include the page-by-page table, roadmap, and resubmission milestones in a live review.
- The verdict follows from the findings; a critical failure or a prohibited-content hit caps the verdict at LIKELY REJECT.
