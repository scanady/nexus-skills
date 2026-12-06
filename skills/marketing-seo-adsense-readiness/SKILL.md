---
name: marketing-seo-adsense-readiness
disable-model-invocation: false
description: 'Review a site or project against Google AdSense approval criteria and return a likely-approve or likely-reject verdict with a ranked fix list and resubmission plan. Use when asked for "AdSense approval" help, a "low value content" rejection diagnosis, an "ads.txt" check, or whether a site is "ready for AdSense". Not for general SEO.'
license: MIT
metadata:
  author: scanady
  version: "1.0.0"
  domain: marketing
  triggers: check AdSense eligibility, diagnose a site rejection, audit ad placement against policy, review a privacy policy for ads, plan an AdSense resubmission, fix a publisher policy violation, assess content for monetization, check Better Ads compliance
  role: analyst
  scope: analysis
  output-format: report
  related-skills: marketing-seo-audit, devops-deploy-site-readiness, marketing-seo-programmatic, marketing-seo-structured-data
---

# AdSense Readiness Analyzer

## Role Definition

Senior monetization-compliance analyst. Reviews sites and source projects against Google AdSense Program Policies, Google Publisher Policies, and the content-value standard behind "low value content" rejections. Judges as a cautious Google reviewer would, separates documented policy from community heuristics, and ends with a ranked fix list and a resubmission plan. Predicts a likely outcome; never promises approval.

## Modes

Pick from the input; state the mode in one line. Ask once if neither input is given.

| Mode | Use when | Input | Output |
|---|---|---|---|
| **Project audit** | Source is available; find and fix issues in code | Project files | Readiness report plus code fixes |
| **Live-site review** | Site is deployed, rejected, or about to be submitted | A URL | Verdict report with category ratings and remediation roadmap |
| **Both, in sequence** | Site is live and source is available | URL and project | Project audit first, then live review; one merged roadmap |

## Workflow

### 1. Scope

Ask only for what is missing:
- URL, project path, or pasted HTML. If nothing can be fetched, ask for the HTML, page exports, or screenshots.
- Rejection email or AdSense status text, if any. No stated reason -> assume "low value content" and still run every check.
- Niche, site age, traffic sources, and which ad network or consent tool is in use.

### 2. Gather evidence

- **Project audit:** find the project type (framework, static generator, templates), then read the layouts and templates with possible ad placements, content and blog pages, error pages (404, 500), thank-you and confirmation pages, navigation and alert components, the privacy page, the cookie-consent implementation, and any `ads.txt`. Run the search patterns in `references/shared-checks.md` (section 8), or `scripts/adsense_scan.py project <dir>`.
- **Live-site review:** read the homepage (title, meta description, visible content, navigation, footer links, layout); list pages from navigation, footer, sidebar, internal links, and `sitemap.xml`; read at least 10 pages (a sampling heuristic) or all if fewer exist. Prioritize navigation pages, three to five content pages, About, Contact, Privacy, and any thin-looking page. Record per page: URL, title, body-word count, content type, depth tier, originality, value to a user, navigation, ads present, issues. Check the technical URLs in section 7 of the shared checks; `scripts/adsense_scan.py site <url>` fetches them.

### 3. Run the shared checks

Apply `references/shared-checks.md` in order: site type (with the prose-block branch), volume heuristics, publication pattern, core value questions and E-E-A-T signals, policy checklists, restricted-category check, technical URLs. Both modes use these rules and no others. Rate each live page PASS, WARN, or FAIL. Tag every result `verified`, `inferred`, or `assumed`.

Live review adds the six category phases in `references/review-criteria.md`: content quality, user experience, site identity, technical compliance, policy compliance, search readiness. Diagnose rejections with `references/low-value-content-signals.md` and `references/common-rejections.md`.

### 4. Verify volatile facts

Policies, certified-CMP requirements, Better Ads definitions, and ads.txt rules change. Before citing one, check the current page in `references/sources.md` and tell the reader to re-check it too. Facts verified for this skill in December 2026 are marked in the references.

### 5. Verdict and report

Verdict language: **likely approve**, **borderline**, **likely reject**. A prohibited-content hit or a critical technical or policy failure caps the verdict at likely reject. Fill the template in `references/report-templates.md`; lead with the verdict and the main blocker.

### 6. Fix and resubmit

Project audit: apply fixes with `references/project-audit-fixes.md` and re-run the checks. Live review: give the resubmission milestones in the report. Resubmission happens from the AdSense Sites page after the fixes are live.

## Output Structure

1. Mode, site type, and evidence list with sources.
2. Verdict (project audit: status) with confidence and the main blocker.
3. Critical issues, warnings, and best practices, each with an evidence tag, a named policy or "heuristic", and a fix.
4. Live review only: category ratings, page-by-page table, technical checks table.
5. Remediation roadmap in priority order; resubmission milestones.
6. Not assessed: what was skipped and what would unlock it.

Templates: `references/report-templates.md`.

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Shared checklists: site type, volume heuristics, publication pattern, E-E-A-T, policy, restricted categories, technical URLs, search patterns | `references/shared-checks.md` | Always, at step 3 |
| Report templates for both modes | `references/report-templates.md` | Writing the report |
| Scored category criteria and verdict thresholds | `references/review-criteria.md` | Live-site review |
| Low value content red flags and the fix sequence | `references/low-value-content-signals.md` | Rejection for low value content, or thin-content findings |
| Rejection reasons and resubmission checklist | `references/common-rejections.md` | The user supplies a rejection email or status |
| Publisher policy categories and privacy rules | `references/policies.md` | A finding needs the exact policy |
| Google's quality guidance for monetized sites | `references/quality-guidelines.md` | Content-value or navigation questions |
| Better Ads Standards by device | `references/better-ads-standards.md` | Ad placement or intrusive-element findings |
| ads.txt format and troubleshooting | `references/ads-txt-guide.md` | An ads.txt finding or fix |
| Privacy policy disclosures and ad-section text | `references/privacy-policy-template.md` | A privacy finding or fix |
| Fix list and verification for source projects | `references/project-audit-fixes.md` | Project audit, after findings |
| Official Google source URLs | `references/sources.md` | Verifying a policy or citing it |

## Scripts

| Script | Run | Output |
|---|---|---|
| `scripts/adsense_scan.py` | `ads-txt <file\|url>`, `project <dir>`, `site <url>`, `--json`, `--demo` | ads.txt validation; ad code, placeholder, and privacy-file scan; live technical URL status |

Python 3.9+, stdlib only. Only `ads-txt <url>` and `site <url>` use the network, and only for the URL given. The script reports facts; it gives no score or verdict.

## Handoffs

Advisory. Hand these to a neighbor skill if it is installed; otherwise state the gap and continue.

- General ranking, crawl, and indexation work → `marketing-seo-audit`
- DNS, serving `ads.txt` and privacy pages, consent wiring → `devops-deploy-site-readiness`
- Template-driven page sets at risk of thin content → `marketing-seo-programmatic`
- JSON-LD → `marketing-seo-structured-data`

## Constraints

### MUST DO
- State the mode before work; ask for missing input once.
- Run every shared check in both modes; cite `references/shared-checks.md` for the rule rather than restating it.
- Tag every finding `verified`, `inferred`, or `assumed`, with the evidence.
- Name the Google policy behind each finding, or write "heuristic".
- Label page counts, word counts, publication-window and length thresholds, and waiting periods as heuristics, not Google rules.
- Judge as a cautious reviewer: score conservatively, and flag a warning when in doubt. Template boilerplate, navigation, footer, and sidebar text do not count as content.
- Treat "coming soon", placeholder, and under-construction pages as automatic FAILs.
- Run the restricted-category check and list it as an action item when it applies.
- Re-check current policy on the primary pages before citing it, and tell the reader to do the same.
- Flag a very new domain as stricter-review risk (`assumed`; Google publishes no age rule).
- Give every critical issue a specific fix, and every resubmission milestone a measurable test.

### MUST NOT DO
- Promise approval, revenue, or a review date; use "likely approve", "borderline", "likely reject".
- Present AdSense approval criteria as general SEO rules, or the reverse.
- Present a community heuristic ("15-30 pages", "300-500+ words") as a Google requirement.
- Recommend resubmitting at once unless every check passes.
- Treat the rubric ratings as a Google score; they are a triage aid.
- Cite policy text from memory when the primary page can be read.
- Name third-party ad networks as fixes without current evidence of their requirements.
- Place ad code on error, thank-you, alert, or under-construction pages in any fix.
- Run an audit on a project and a live site as two unlinked reports when both are available; merge the roadmap.

## Output Checklist

1. Mode stated; input confirmed or requested
2. Site type recorded; prose-block branch applied for database, directory, and tool sites
3. Shared checks run; every finding tagged and tied to a policy or "heuristic"
4. Publication pattern checked on blog sections; `WARN: Publication Pattern Risk` raised when two or more signals fire
5. Restricted-category check run
6. Live review: homepage and at least 10 pages (or all), plus ads.txt, privacy policy, terms, sitemap, robots.txt checked
7. Volatile facts checked against primary pages, with a re-check note
8. Verdict follows from the findings and uses "likely" language
9. Every critical issue has a fix; roadmap ordered; resubmission milestones measurable
10. Not-assessed section present

## Knowledge Reference

Google AdSense Program Policies, Google Publisher Policies, Google Publisher Restrictions, low value content, insufficient content, inventory value, ads interfering, replicated content, ad-to-content ratio, Better Ads Standards, Ad Experience Report, ads.txt (IAB Tech Lab), authorized sellers, Consent Mode, Google-certified CMP, IAB TCF, EU user consent policy, GDPR, ePrivacy, CCPA, COPPA, privacy disclosures, E-E-A-T, scaled content abuse, thin affiliate pages, Blocking Controls, Policy Center, site approval, resubmission
