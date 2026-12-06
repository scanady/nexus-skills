# Seed Research

How to turn a business description into a labeled keyword set when you start with seeds, not exports. Use it in Research mode, and for any topic where the exports show nothing.

## 1. Write the seeds

A seed is a plain phrase a buyer or reader would type. Collect 10 to 30.

| Seed source | Ask |
|---|---|
| What you sell or list | Product, service, category, and item names in customer wording, not internal names |
| Problems solved | The situation that sends someone searching: "invoice not paid", "dog won't stop barking" |
| Jobs and outcomes | What the person wants done: "compare", "fix", "plan", "choose" |
| Audience and context | Who and where: "for small business", "for renters", "in Denver" |
| Existing material | Sales call questions, support tickets, site search logs, review text |
| Competitors | Their navigation labels, category names, and page titles |

Drop seeds you cannot credibly serve. Ranking for a topic you cannot answer well does not convert.

## 2. Expand with free sources

| Method | How | Yields |
|---|---|---|
| Autocomplete | Type a seed, then add each letter a to z, or a modifier, and record the suggestions | Long-tail phrasings people actually type |
| Question prefixes | Seed plus how, what, why, can, does, vs, for, near me | Informational and comparison queries |
| People Also Ask | Search the seed, open questions, note each new one the box adds | Sub-questions and the page sections they imply |
| Related searches | Bottom of the results page | Neighbor topics and synonyms |
| Bing keyword research | Root keyword in Bing Webmaster Tools | Related, question, and newly relevant keywords with Bing volume trends |
| Google Trends | Compare two or three seed phrasings | Which wording is bigger, seasonality, rising terms |
| Communities | Forum and Q&A threads on the topic | Real wording, unmet questions |
| Your Search Console data | Queries with impressions and no good page | Terms you already show for |

Record each phrase with its source. A phrase from autocomplete is a real typed query; a phrase invented by you is not.

## 3. Add tool exports when you have them

Pull Keyword Planner, Ahrefs, or Semrush lists for the seeds and add them as separate files. Keep one file per source. See `data-sources.md` for columns and limits.

## 4. Label the set

For each phrase add: source, intent label (`intent-and-serp-reading.md`), volume or impressions when a file has them, and a relevance note: core, adjacent, or off-topic. Remove off-topic phrases and brand queries before clustering. Run `scripts/keyword_cluster.py` on the files to normalize, dedupe, and label.

## 5. Confirm on the live results page

For the ten to twenty phrases that matter most, read the results page. The seed's wording may return results for a different need than you assumed. Record the page type the results favor. Details in `intent-and-serp-reading.md`.

## Output of this stage

| Phrase | Source | Intent | Demand figure and source, or "unmeasured" | Relevance | Tag |
|---|---|---|---|---|---|

The tag is `verified` for a phrase seen in an export or a live suggestion, `inferred` for one derived from partial data, `assumed` for one that nobody checked. Say plainly which phrases have no demand figure.

## Common failures

- Seeds in internal jargon. Customers do not use your feature names.
- Treating autocomplete order as volume order. It is not.
- Collecting thousands of phrases with no intent label. Intent decides the page, so label before counting.
- Copying a competitor's whole list. Take only what you can serve and what fits your goal.
