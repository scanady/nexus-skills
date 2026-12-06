# Brief Template

A brief gives a writer enough to produce the page without guessing: who it is for, what the searcher needs, what to cover, what to prove, and where to link. Fill every field from the SERP analysis and the intake. A field you cannot fill from evidence is written as `open: <what is needed>`, not guessed.

## Brief

```markdown
# Brief: <working title>

## Query and intent
- Target query: <exact query>
- Country and language of the results read: <...>
- Dominant intent: <informational | commercial investigation | ...> [verified | assumed]
- Secondary intent: <...>
- Format to match: <how-to | list | comparison | definition | case study> (seen in: <n of m pages>)

## Reader
- Who: <role, level, situation>
- What they already know: <...>
- What they must be able to do or decide after reading: <...>

## Angle and information gain
- Angle: <one sentence: what this page says that the top results do not>
- Source of the gain: <first-hand test | own data | worked example | decision rule | current facts | ...>
- Author's material: <list of what the author actually has>
- Gaps in that material: open: <what the author must supply before drafting>

## Must-answer questions
1. <question, in the reader's words>
2. ...
(Each is answered in the first sentence under a heading or in the intro.)

## Outline
- H1: <wording with the query terms>
- Intro: <the answer or the promise, in 2-3 sentences>
- H2: <heading> - <what it covers, which question it answers>
  - H3: <only where a section has parts>
- H2: ...
- Close: <next step for the reader, not a recap>

## Evidence to include
| Claim or section | Evidence needed | Source or owner | Status |
|---|---|---|---|
| <claim> | <stat, quote, screenshot, test result> | <author | URL | open> | <have | needed> |

## Internal links
| Target page | Anchor idea | Where |
|---|---|---|

## Title and meta description options
| Option | Title | Meta description |
|---|---|---|
| A | <...> | <...> |
| B | <...> | <...> |
| C | <...> | <...> |
Recommended: <A | B | C> because <reason>.

## Length
- Range: <min>-<max> words, derived from <pages read> and the outline. A sanity check, not a target.

## Author, dates, disclosure
- Byline: <named author with a bio link>
- Reviewer, if the topic needs one: <name and credential, or n/a>
- AI assistance to disclose: <none | how it was used>

## Do not
- <claims to avoid, competitors not to name, legal limits, off-topic sections>
```

## Field rules

| Field | Rule |
|---|---|
| Target query | One page, one primary query. A second query that needs its own page goes back to `marketing-seo-keyword-strategy` |
| Intent | Tag `verified` only if the results were read; otherwise `assumed` |
| Angle | If it could describe any article on the topic, it is not an angle |
| Must-answer questions | From the results' headings, "People also ask" blocks, support tickets, and sales calls. Real questions only; do not pad to a number |
| Outline | Headings state the answer or the topic, not teasers. Question headings get an answer in their first sentence |
| Evidence | Every number, quote, and "studies show" claim has a row. Nothing fabricated fills a row |
| Title options | Descriptive, not exaggerated, not repeating terms. Brand last if used. Three genuinely different options, not three rewordings |
| Meta description | Page-specific summary of what the reader gets. Google may rewrite it; write it to be accurate and useful |
| Length | Range from the matching results and the outline. Never one fixed number |

## Title and meta description

Google sets no title or snippet length limit; it truncates to fit the device width. The script `article_check.py` warns at 30-60 characters for titles and 70-160 for descriptions as rules of thumb. Re-check the current title-link and snippet documentation before quoting a limit to a client.

A title that fits the query and promises what the page delivers beats a clever one. Google may replace a title that is inaccurate, boilerplate, or stuffed with repeated terms.

## Brief JSON for the script

`article_check.py --brief` reads this subset. Write it from the brief above.

```json
{
  "keyword": "descale a kettle",
  "required_questions": ["How often should you descale a kettle?"],
  "required_headings": ["Descale a kettle with citric acid"],
  "required_link_targets": ["/guides/hard-water"],
  "length_words": {"min": 600, "max": 1500}
}
```

| Key | Check it drives |
|---|---|
| `required_questions` | Fails if no heading or body text covers the question's terms |
| `required_headings` | Warns if no heading covers the terms |
| `required_link_targets` | Warns if the page lacks a link to the path or URL |
| `length_words` | Warns outside the range; `[min, max]` also works |

Matching is on word stems, not meaning. A reworded heading that keeps the key terms matches; a heading that answers the question in other words does not. Read each miss before acting on it.

## Handing the brief to a writer

1. State the evidence status at the top: which findings are `verified` and which `assumed`.
2. List the open items the writer or author must close before drafting.
3. Say what the writer must not invent: statistics, quotes, credentials, first-hand experience.
4. For brand voice and tone, point to `marketing-content-brand-copywriter`; this brief covers search intent and substance.
