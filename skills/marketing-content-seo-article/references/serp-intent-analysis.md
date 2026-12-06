# SERP Intent Analysis

Read what the ranking pages for the query have in common, then decide what the page must cover and where it can add something they lack. The results are evidence about what searchers and Google's systems reward for this query today. They are not a template to copy.

## 1. Get the results

| Situation | Action | Tag findings |
|---|---|---|
| Live results can be fetched | Fetch the first page of organic results and open the top 5 to 10 pages that match the intent | `verified` for what you saw |
| Cannot fetch | Ask the user to paste, for the top 5 to 10 results: URL, title, H2 headings, and any result features (video, forum threads, shopping, "People also ask", AI summary) | `assumed` until the user confirms the paste is current |
| User pastes only titles | Work from titles; say that depth and format are guesses | `assumed` |

Results vary by country, language, device, and personalization. Record the country and language the results were read for. If the user serves a different market, say the findings may not transfer.

## 2. Classify intent

| Intent | The searcher wants | Result pattern | Page that fits |
|---|---|---|---|
| Informational | An answer or understanding | Guides, explainers, definitions, forum threads | Article |
| Commercial investigation | Help choosing | Comparisons, "best X for Y", reviews | Comparison or review article |
| Transactional | To buy, sign up, or download | Product, category, pricing, app-store pages | Product or landing page, not an article |
| Navigational | A specific site | Brand pages, login | Not an article |
| Local | A nearby business or service | Map pack, directory pages | Location page |

Most queries mix intents. Label the dominant one and name the secondary one. When most top results are product pages and the user wants an article, say that the intent does not fit the format, and hand back to `marketing-seo-keyword-strategy` for another query or a different page type. Do not write an article for a query the results show is transactional.

## 3. Record each top result

One row per page. Fill from the page, not from memory.

| Field | What to note |
|---|---|
| URL, site type | Publisher, brand, forum, directory, tool, competitor |
| Title and H1 | Wording, promise, year or number in the title |
| Format | How-to, list, comparison, definition, case study, tool, video |
| Depth | H2 list, whether it goes beyond the basics, whether it has steps, tables, or examples |
| Angle | Who it is written for and what position it takes |
| Evidence | Original data, screenshots, tests, named sources, expert quotes, or none |
| Date | Published or updated date if shown |
| Length | Word count as an observation only |

## 4. Read the pattern

| Pattern | Meaning | What to do |
|---|---|---|
| In most of the pages you read, with the same treatment | Table stakes: searchers expect it | Cover it, briefly, near the top |
| In some pages, with different treatments | Angle options | Pick the one that fits the author's material |
| In no page, but the topic needs it | Gap | Candidate for information gain |
| Only in outdated pages | Stale consensus | Check the current facts; this is a gap if the facts changed |

State the count you observed ("5 of 8 pages"), not a percentage; a handful of pages cannot support one.

## 5. Find information gain

Information gain is what the reader gets here that the other results do not give. It must come from material the author has. Do not invent it.

| Source of gain | Example | Needs from the author |
|---|---|---|
| First-hand test or use | "I ran each method on the same kettle" | What they did and what happened |
| Original data | Own survey, store numbers, support tickets, benchmark | The data and how it was collected |
| Worked example | A full calculation or before/after | A real case, anonymized if needed |
| Decision rule | "Use A when X, B when Y" built from experience | Their judgment, with reasons |
| Current facts | A rule or price that changed | A dated primary source |
| Specific audience | Same topic for one role, region, or constraint | Knowledge of that audience |
| Counterexample | When the common advice fails | A case where it failed |

If the author has none of these, say so in the brief. A page that rewrites the top results adds no gain, and Google's own guidance lists "mainly summarizing what others have to say without adding much value" as a search-engine-first warning sign. Offer the honest options: collect material first, narrow the angle to what the author knows, or pick another query.

## 6. Decide length from the evidence

1. List the word counts of the pages that match the dominant intent. Leave out tools, huge list pages, and forum threads.
2. Note the spread. A range, not an average.
3. Draft the outline from the must-answer questions. Estimate each section.
4. Set the brief's range from the spread and the outline. A topic with fewer questions than the results cover can be shorter.

Google states it has no preferred word count. Length is a result of covering the questions, not a target.

## 7. Output of this step

- Dominant and secondary intent, with tag.
- Format and depth to match, with the pages that show it.
- Table-stakes sections, angle options, gaps.
- Information-gain plan, tied to the material the author has.
- Result features that shape the page: a video block means consider a video; a forum-heavy result set means searchers want lived experience.
- What would confirm any `assumed` finding.
