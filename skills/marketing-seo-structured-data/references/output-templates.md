# Output Templates

Three deliverables, one per mode. Tag every finding `verified` (seen in the page, a tool run, or a Google doc), `inferred` (derived from partial data), or `assumed` (not checked; say what would confirm it). Say "eligible", never "will show". Fill every section or delete it; do not leave a placeholder.

## Audit report

```markdown
# Structured Data Audit: [URL or page set]

## Verdict
[2-3 sentences: what is marked up today, the largest eligible-but-missing gain, the top risk.]

## Evidence
- Pages and templates checked: [list; how fetched]
- `jsonld_check.py` run: [blocks, PASS/WARN/FAIL counts] / not run (why)
- Not checked: [Search Console reports, rendered DOM, templates not sampled]

## Markup found
| Page or template | Types found | Format | Status | Tag |
|---|---|---|---|---|

## Findings
### [Feature or type]: Priority High / Medium / Low
- **Why it applies:** [what on the page supports it] (tag)
- **Status:** absent / present but missing [property] / retired (harmless, no rich result)
- **Effect if fixed:** [what the result gains, as "eligible for ..."]
- **Fix:** [exact property or change]

## Retired or gated markup found
- [Type]: [status, from the retired table]. [Keep or drop, and why.]

## Appearance foundation
- Site name (`WebSite`): [present, correct, on the home page?]
- Breadcrumbs: [markup matches the visible trail? desktop only]
- Handoffs: [titles and descriptions, favicon: named skill, one line]

## Roadmap
1. [Highest effect per effort first. Each item names the template and the property.]
```

## Generated markup

```markdown
# Structured Data: [Type] for [page or template]

## JSON-LD
[One fenced html block containing the script tag. Real values from the page; PLACEHOLDER tokens where data is missing.]

**Placement:** [`<head>` or `<body>`]; [this URL or this template].
**Fill in:** [every PLACEHOLDER and where to find the value]
**Included:** required [...]; recommended [...].
**Left out and why:** [optional properties with no data on the page]
**Not eligible for:** [features the page does not qualify for, if any]

## Check and release
1. `python3 scripts/jsonld_check.py --file <page>`: expect no FAIL.
2. Rich Results Test on the code, then on the live URL.
3. Release on the live, crawlable page; same markup on duplicates.
4. Watch the rich result report and the Performance report for this appearance.
```

## Validation result

```markdown
# Validation: [Type] [PASS / FAIL / PASS WITH WARNINGS]

## Required
- [x] property: value ok
- [ ] property: missing or wrong format -> exact fix

## Recommended
- [ ] property: absent -> what it adds, and whether the page can honestly supply it

## Format and policy
- [dates, URLs, numbers, enums, visibility of the marked-up content, retired type]

## Evidence
- `jsonld_check.py`: [counts, node paths] (verified)
- Rich Results Test: [run / not run]
- Google feature page checked on [date]: [link]

## Next step
[Release, test, or monitor action.]
```

## Style

- Lead with the verdict. Keep the method for the Evidence section.
- Show reasoning for every priority. Never promise a rich result, a ranking, or a traffic gain.
- Name a neighbor skill in one line when work leaves scope, then stop.
