# On-Page Checklist

Use in Optimize mode and as the pre-publish pass in every mode. It covers one page. Site-wide on-page audits across templates belong to `marketing-seo-audit`.

Google's guidance changes. Re-check the current Search Central pages on title links, snippets, images, links, URL structure, and helpful content before quoting a rule to a client. Last verified against those pages: December 2026.

## Elements

| Element | Do | Avoid | Script check |
|---|---|---|---|
| Title (`<title>`) | Descriptive and concise; query terms where natural; matches the promise of the page; brand at the end if used | Repeated terms, boilerplate shared with other pages, exaggeration, a year the page does not reflect | `kw_title`, `title_length` |
| Meta description | Page-specific summary of what the reader gets; may include author or date for articles | Keyword lists, the same text on many pages, opening with filler | `meta_length` |
| URL slug | Short, readable words in the audience's language, hyphens between words, lowercase | IDs, underscores, dates or years that will age, stop-word chains | `kw_slug` |
| H1 | One, visible, matches the title's intent; first prominent heading | Two H1s, an H1 that differs in topic from the title | `h1_count`, `kw_h1` |
| Heading order | H2 for sections, H3 for parts of a section, no skipped levels | Headings used for styling, empty headings | `heading_order` |
| Intro | Answer or promise in the first sentences; query terms appear naturally | Scene-setting, history of the topic, "in this article" | `kw_intro` |
| Question sections | First sentence answers the heading | Teasers that delay the answer | `answer_first` |
| Internal links | Contextual links to related pages, descriptive anchors, crawlable `<a href>` | "click here", links chained together, links to pages that compete for the same query | `internal_links`, `anchor_text` |
| External links | Cite primary sources where the claim is made | Citing nothing; paid or affiliate links without `sponsored` or `nofollow` | `external_links`, `unsourced_claims` |
| Images | Real `<img>` elements, descriptive filenames, specific alt text, captions near the text they support | Missing alt, keyword-stuffed alt, text baked into images | `images_alt` |
| Tables and lists | Real HTML lists and tables for steps and comparisons | Tables for layout, lists of one item | none |
| Author and dates | Named byline with bio link; visible published and updated dates that are true | A date bumped with no real change | `byline_dates` |
| Canonical and indexing | Page returns 200, not `noindex`, canonical points to itself | Hidden `noindex` left from staging | none: verify in the page source; deeper checks belong to `marketing-seo-audit` |
| Markup | Dates and author match the visible page | Markup that disagrees with the text | none: hand to `marketing-seo-structured-data` |

## Facts about length and format limits

- Google states there is no limit on the length of a `<title>` or a meta description. Both are truncated in results to fit the device width, so front-load the useful part.
- Google may show a different title link or snippet than the one you wrote, especially when the title is inaccurate, boilerplate, or the description does not fit the query. Write for accuracy.
- The script's 30-60 character title range and 70-160 character description range are rules of thumb. Override them with flags when your own results show different truncation.
- Google does not use the meta keywords tag.

## Optimize mode procedure

1. Read the draft and its target query. Run `scripts/article_check.py`.
2. Compare the draft with the SERP pattern (`serp-intent-analysis.md`): missing table-stakes sections, wrong format, no information gain.
3. Fix in this order: intent fit, then substance (evidence, answers), then structure (headings, order), then metadata and links, then wording.
4. For each change, record: what, why, evidence tag, and the script check or SERP finding behind it.
5. Rerun the script. Explain any remaining warn instead of editing to silence it.

Do not rewrite for the sake of rewriting. If the draft already answers the query well, say what is good and change little.

## Pre-publish self-assessment

Adapted from Google's guidance on creating helpful, reliable, people-first content. Answer each with evidence from the page. A "no" is a task, not a verdict.

**Content and quality**
- Does the page provide original information, reporting, research, or analysis?
- Does it describe the topic substantially and completely?
- Does it go beyond the obvious?
- If it draws on other sources, does it add value instead of copying or rewriting them?
- Does the main heading or title describe the content without exaggeration?
- Is it a page you would bookmark or recommend?
- Does it give substantial value compared with the other pages in the results?
- Is it free of spelling and style faults, and not sloppy or hasty?

**Expertise and trust**
- Is it clear who wrote it, and does the byline lead to author background?
- Is sourcing clear, and are there factual errors anyone could verify?
- Was it written or reviewed by someone who knows the topic?
- For health, finance, legal, or safety topics: is it accurate and consistent with expert consensus?

**Who, how, why**
- Who: is the author visible, real, and accountable?
- How: if automation or AI helped, does the page explain it where readers would expect that?
- Why: was it written to help people who would find it useful if they came to the site directly, and not mainly to attract search visits?

**Warning signs of search-engine-first content** (any "yes" needs a fix)
- Written to a word count because of a rumored preferred length.
- Written about a trend with no link to the site's audience or expertise.
- Summarizes others without adding anything.
- Leaves the reader needing to search again.
- Promises an answer that does not exist.
- Date changed to look fresh with no real change.

## Output for Optimize mode

| Change | Where | Why | Evidence |
|---|---|---|---|
| <before -> after> | <section> | <reason> | <verified: script check or SERP observation; inferred; assumed> |

Then: the revised text or a diff, three title options, two meta descriptions, open items, and the script result.
