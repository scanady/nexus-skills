# Measurement

Four sources, kept apart. Do not add them together or blend them into one score.

| Source | Answers | Level |
|---|---|---|
| Vendor reports (Search Console, Bing Webmaster Tools) | How often the vendor's own systems showed or cited your site | Documented, but sampled or aggregated |
| Citation log (your fixed prompts, run by you) | Whether an engine cites you for the questions you chose | Verified for the runs you made; a sample of all answers |
| Referral analytics (GA4, Plausible) | Visits that arrived from AI products with a visible referrer | Verified visits; undercounts |
| Server logs | Which AI bots fetched which paths | Verified requests; not a measure of citation |

## 1. Vendor reports

- **Search Console, Generative AI performance report** shows clicks, impressions, CTR by page, country, date, and device for AI Overviews and AI Mode. It excludes Search Labs experiments and the Gemini app. Source: [Google help](https://support.google.com/webmasters/answer/16984139). Reading trends belongs to `marketing-seo-search-performance`.
- **Bing Webmaster Tools, AI Performance** shows citations, cited pages, and grounding queries across Copilot and partner surfaces. Microsoft says the data is aggregated, sampled, and "cannot be attributed to a specific cause." A citation is not a click. Source: [Bing help](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c).
- Neither report covers ChatGPT, Perplexity, or Claude. Those need the citation log.

## 2. Citation log protocol

Use `scripts/citation_log.py`. One CSV row is one run.

1. **Fixed prompt set.** Write prompts from real customer questions, one topic each. Never edit a prompt after the first run; add a new one instead. Start with a working set you can finish each cycle (10 to 20 is a practical start, not a standard).
2. **Engines.** The ones your customers use, with search or browsing switched on: ChatGPT, Perplexity, Google AI Overviews and AI Mode, Copilot, Claude, Gemini.
3. **Controls.** Same country and language, no saved memory or personalization, signed-out or a clean account, same mode and model setting. Write the mode in `notes`.
4. **Runs.** Repeat each prompt on each engine several times in the same sitting; number them 1, 2, 3.
5. **Cadence.** One cycle a month, same week. A cycle is every prompt on every engine.
6. **Record per run:** `date, engine, prompt, run, cited yes/no, cited URL, position if shown, competitors cited, notes`. "Cited" means your domain appears as a source or link, not only a name mention. Log name-only mentions in `notes`.
7. **Competitors.** List the other domains cited. They show who holds the slot you want and which third-party sources the engine leans on (observed, not a rule).

```
python3 scripts/citation_log.py add log.csv --engine ChatGPT --prompt "..." --run 1 --cited yes --url https://example.com/page
python3 scripts/citation_log.py validate log.csv
python3 scripts/citation_log.py summarize log.csv
```

### Why results vary, and how many runs make a signal

Engines sample their answers, retrieve different pages on different runs, personalize, and change models and retrieval systems without notice. Bing lists user demand, content freshness, model updates, and partner refresh cycles as reasons its own counts move. The same prompt can cite you in one run and not the next.

No vendor or standard gives a minimum run count. The script applies arithmetic: a cell with fewer than 5 runs can swing 20 points on one result, so it withholds the rate (`--min-runs` changes this). Intervals below are 95% Wilson intervals computed by the script's own function:

| Cited / runs | Rate | 95% interval |
|---|---|---|
| 3 / 5 | 60% | 23% to 88% |
| 5 / 10 | 50% | 24% to 76% |
| 10 / 20 | 50% | 30% to 70% |
| 15 / 30 | 50% | 33% to 67% |
| 30 / 60 | 50% | 38% to 62% |
| 45 / 90 | 50% | 40% to 60% |

Reading rule (inferred from the statistics, not from a vendor):

- Report counts with every rate.
- Call a change only when the two periods' intervals do not overlap, and confirm it on the next cycle.
- Report engines separately. Never average across engines.
- Say "cited in 8 of 15 runs", never "ranks 53%".

## 3. AI referral traffic

### Referrer hostnames (checked 2026-12-05; re-check in your own reports)

| Source | Hostname seen in referrer or source | Level |
|---|---|---|
| ChatGPT | `chatgpt.com` (older traffic: `chat.openai.com`); links may carry `utm_source=chatgpt.com` | Observed. OpenAI's publisher FAQ was not reachable when checked |
| Perplexity | `perplexity.ai`, `www.perplexity.ai` | Observed |
| Claude | `claude.ai` | Observed |
| Gemini app | `gemini.google.com` | Observed |
| Microsoft Copilot | `copilot.microsoft.com` | Observed |
| Google AI Overviews and AI Mode | Arrive as ordinary Google referrals; no separate referrer. Use the Search Console report. UK users only: links carry `googsrc=ai-uk` | Documented ([Google](https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic)) |

Undercount warning: apps and browsers often strip the referrer, and people copy a link and paste it. Some AI visits land in Direct. Treat the figure as a floor.

### GA4 custom channel group

Google's help shows an "AI assistants" channel built from a source regex ([custom channel groups](https://support.google.com/analytics/answer/13051316)). Steps from that page: Admin, Data display, Channel groups, create a group, add a channel named "AI assistants", condition Source "matches regex", then **reorder so it sits above Referral** (and above Organic Search if needed), because traffic goes to the first matching channel. Standard properties allow 2 custom groups; custom groups apply to reports retroactively.

Tighter regex than Google's example, whose pattern also matches any source containing "ai":

```
^(.*\.)?(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$
```

Update it when hostnames change. Check Traffic acquisition, with the custom group as primary dimension, against Session source to confirm what landed in it. Events, key events, and debugging go to `marketing-analytics-tracking-plan`.

### Plausible

In the dashboard, Filter, Source, operator "contains", and select `chatgpt`, `perplexity`, `claude`, `gemini`, `copilot` ([Plausible filters](https://plausible.io/docs/filters-segments)). Save the result as a segment so the view repeats. Plausible lists real sources, so scan the Sources report for hostnames not on the list.

## 4. Server logs

Count requests by bot token, then verify IPs against the operator's published list before you trust a count. Anyone can fake a User-Agent.

```
grep -Eio 'OAI-SearchBot|GPTBot|ChatGPT-User|Claude-SearchBot|ClaudeBot|Claude-User|PerplexityBot|Perplexity-User|Meta-WebIndexer|Meta-ExternalAgent|Amzn-SearchBot|Amazonbot|Applebot|CCBot' access.log | sort | uniq -c | sort -rn
```

Referrer-based visits from logs: count only landing-page requests, not images or scripts (their referrer is your own page).

```
grep -E '"https?://(www\.)?(chatgpt\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)' access.log | grep -vE '\.(css|js|png|jpg|svg|webp|woff2?) ' | wc -l
```

How to read:

- A search-bot hit means the page is being fetched for an index. It does not mean it was cited.
- A user-fetch hit (`ChatGPT-User`, `Claude-User`, `Perplexity-User`) means a person asked an assistant about the page, per the operators' own descriptions. Rising counts are a useful demand signal (inferred).
- Zero hits from a search bot on pages you want cited points to blocking: run `ai_crawler_check.py`, then check the CDN and firewall.

## Monthly report

1. Citation table per engine: runs, cited, rate with interval, rates withheld where thin.
2. Prompts gained or lost since last cycle, with counts.
3. Competitors that appear most.
4. Vendor-report excerpts, labelled by source.
5. AI-referral visits (floor) and bot hits, each with its caveat.
6. Pages changed this month, so changes can be read against results as association only.
