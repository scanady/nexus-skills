# Prospect Qualification

Qualify a prospect before anyone writes to it. A prospect list comes from `scripts/link_gap.py`, resource-page searches, unlinked mentions, or a competitor's lost links. A list is a starting point; each site passes the checks below or drops out.

Tag every judgement: `verified` (you opened the page and saw it), `inferred` (from partial data, such as an export row), `assumed` (not checked; say what would confirm it). A link-gap row is `inferred` until you open the page.

## Four checks

| Check | Pass when | How to check |
|---|---|---|
| Relevance | The site's topic or audience matches yours, and the linking page would help its own readers | Read the home page and the page that would link; compare to your audience |
| Real audience | People read it: an active publication, a community, a customer base | Recent posts or dates, comments or shares, a named staff or author list; a traffic estimate from a vendor is one input, not proof |
| Editorial standards | A person decides what is published; outbound links are chosen, not sold | Bylines, an about page, an editorial or contributor policy, links in context rather than lists |
| Placement | The link would sit in body content or a curated list a reader would use | Look at where links appear on similar pages: body, resource list, author bio, sidebar, footer |

Rank passes by fit and by the value to the site's readers. A small relevant site with a real audience beats a large unrelated one. Vendor metrics break ties within one vendor's data only; they never decide a pass or fail.

## Red flags

Several together are a drop. One alone is a reason to look closer.

| Signal | Why it matters |
|---|---|
| Pages sell guest posts or "sponsored" posts openly, with a price list | Sold placements: paid links must carry `rel="sponsored"` (`references/google-link-policies.md`) |
| Topics span unrelated categories (casino, pharma, SaaS, travel) on one site | Placement farm |
| Many outbound links per page with commercial anchors; no editorial voice | Link farm pattern |
| Same author or template across a family of sites; shared footer text; sister sites linking each other | Private network |
| Articles thin, generic, or machine-made with no byline | Low editorial standards; scaled content is a spam-policy matter |
| Site appears to be an expired domain repurposed to a new topic | Expired domain abuse risk |
| Outreach reply asks for payment for a followed link | Paid link; ask for `sponsored` or walk away |
| Page exists mainly to host third-party content on a trusted domain | Site reputation abuse risk |
| Hidden text or links in the page | Hidden link abuse |
| Directory or bookmark site with no review | Low-quality directory |

Do not treat low vendor authority, a new site, or a `.info` domain as a red flag by itself.

## Reading a link-gap row

`link_gap.py` lists domains linking to your competitors and not to you. For each row:

1. Open the example page. Is the link editorial, a list entry, a sponsored note, or a footer?
2. Check why the competitor earned it: data, a tool, a mention, a partnership, a paid placement. Only copy a reason you can match with an asset you have.
3. Check the page again for your own link. The export is a sample, so a "gap" can already link to you.
4. Assign an angle (asset, ask, value to them) or drop it.

A domain that links to several competitors suggests topical fit, not an obligation. Whether a competitor's link was earned or bought is `assumed` unless the page shows it.

## Prospect sheet columns

Keep one row per domain.

| Column | Content |
|---|---|
| Domain, page | Registrable domain and the specific page to pitch |
| Source | Link gap, resource list, mention, lost link, competitor export |
| Relevance, audience, standards, placement | Pass, fail, or unknown, with the evidence tag |
| Red flags | Any from the table |
| Angle | Which asset, which specific ask |
| Contact | Named editor or owner, with where you found it |
| Status, date | Not contacted, contacted, replied, linked, declined |

Cap the first outreach wave at the sites you can personalize. Briefs per campaign: `references/outreach-brief.md`.
