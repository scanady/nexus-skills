# Search Query Templates

Use dynamic dates based on the current date. Do not hardcode dates in the skill. Replace placeholders at runtime:

- `[today]` — current date in YYYY-MM-DD
- `[yesterday]` — current date minus 1 day
- `[week_ago]` — current date minus 7 days
- `[month_ago]` — current date minus 30 days
- `[quarter_ago]` — current date minus 90 days

## Broad Opportunity Discovery

### Emerging software opportunities
```text
("startup idea" OR "new SaaS" OR "software startup") ("pain point" OR "workflow" OR "automation") after:[month_ago]
```

### Funding category signals
```text
("seed funding" OR "Series A" OR "pre-seed") ("AI" OR "software" OR "vertical SaaS" OR "developer tools") after:[month_ago]
```

### Underserved market language
```text
("still using spreadsheets" OR "manual process" OR "no good tool" OR "wish there was") (software OR SaaS OR app) after:[quarter_ago]
```

## AI and Software Platform Shifts

### AI capability shifts
```text
("open source model" OR "small language model" OR "edge AI" OR "local AI") (release OR benchmark OR deployment) after:[month_ago]
```

### Developer workflow pain
```text
(site:news.ycombinator.com OR site:github.com OR site:stackoverflow.com) ("pain" OR "frustrating" OR "workaround" OR "broken") ("developer tool" OR "CI" OR "testing" OR "docs" OR "deployment") after:[quarter_ago]
```

## Underserved Niche Discovery

### Compliance and reporting pain
```text
("new regulation" OR "compliance deadline" OR "reporting requirement") ("software" OR "small business" OR "automation") after:[quarter_ago]
```

### Review mining
```text
(site:g2.com OR site:capterra.com) ("missing" OR "expensive" OR "hard to use" OR "poor support") ("software" OR "platform") [domain]
```

### Forum pain mining
```text
(site:reddit.com OR site:stackoverflow.com) ("how do I" OR "is there a tool" OR "can't find" OR "wish") [domain]
```

## Domain-Specific Query Pattern

When the user provides a domain, combine it with these modifiers:

```text
[domain] ("manual process" OR "spreadsheet" OR "compliance" OR "monitoring" OR "alerts" OR "workflow") after:[quarter_ago]
[domain] ("startup" OR "new product" OR "funding" OR "launched") after:[month_ago]
[domain] ("forum" OR "reddit" OR "community") ("problem" OR "pain" OR "workaround") after:[quarter_ago]
```

## Query Strategy

1. Start with 2–3 broad signal queries.
2. Add 2–4 domain or technology-specific queries.
3. Add 1–2 pain-mining queries from communities or reviews.
4. For embedded asks, load `embedded_mode.md` and include at least one device query and one customer/application query.
5. Fetch full pages for high-signal results before using them as evidence.
6. Deduplicate sources and map each source to one or more opportunity hypotheses.
