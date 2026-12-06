# Project Audit: Fixes and Verification

Used in the Project audit mode after the checks in `shared-checks.md` produce findings.

## Common violations

| Violation | Detection | Fix |
|---|---|---|
| Ads on 404 or 500 page | Ad script in error templates | Remove ad code from error templates |
| Ads on thank-you or exit page | Ad script in confirmation templates | Remove ad code; keep links back to content |
| No privacy policy | No `/privacy` or `/privacy-policy` page or file | Add a policy with the disclosures in `privacy-policy-template.md` |
| Lorem ipsum or placeholder text | Search for "lorem", "placeholder" | Replace with real content |
| Under construction | Pages with "coming soon" | Complete the page, or remove it from the sitemap and navigation, and drop ad code until ready |
| Too many ads | More ad or promotional space than content | Reduce ad units; add content |
| Ads overlay navigation | CSS or layout analysis | Reposition so ads never sit on or beside tap targets |
| Autoplay video with sound, pop-ups, large sticky ads | Script and CSS review | See `better-ads-standards.md` |

## Remediation by area

**Error and exit pages.** Remove ad code from 404, 500, and thank-you templates. Each still links back to content.

**Under-construction pages.** Finish the content, or remove the page from the sitemap and navigation. Keep ad code off the page until it is complete.

**Low-value content.** Add substantial original content, remove or consolidate thin pages, replace placeholder text. Follow `low-value-content-signals.md`.

**Privacy policy.** Add or update the policy with the required disclosures and a link to Google's partner-data page. For EEA, UK, and Swiss visitors, personalized ads need a Google-certified TCF consent platform; hand the wiring to `devops-deploy-site-readiness`.

**ads.txt.** Create `ads.txt` at the site root if missing; validate with `ads-txt-guide.md` or `scripts/adsense_scan.py ads-txt`. Serving it from the host is `devops-deploy-site-readiness` work.

## Verification

After the fixes:
1. Re-run the checklists in `shared-checks.md`.
2. Open every page type in a browser, including error and confirmation pages.
3. Validate `ads.txt`.
4. Confirm the privacy policy is reachable from every page.
5. Check mobile layout against the Better Ads Standards.
