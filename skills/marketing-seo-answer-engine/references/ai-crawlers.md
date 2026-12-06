# AI Crawlers

Matrix verified against each vendor's own page on **2026-12-05**. Every row's URL was opened for this snapshot. Operators rename and add crawlers; re-open the vendor page before acting. `scripts/ai_crawler_check.py` carries the same table at the top of the script. Edit both together.

Purpose classes:

- **Search index**: builds or queries an index that feeds AI answers and citations.
- **Training**: collects content to train models, or builds an open dataset others train on.
- **User-triggered fetch**: retrieves one page because a person asked an assistant. Operators often say robots.txt may not apply.

## Matrix

"robots.txt" = what the operator documents about robots.txt for that token.

| Token | Operator | Class | robots.txt | Vendor page |
|---|---|---|---|---|
| `OAI-SearchBot` | OpenAI | Search index | Governed | [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| `GPTBot` | OpenAI | Training | Governed | same |
| `ChatGPT-User` | OpenAI | User fetch | "may not apply" | same |
| `Claude-SearchBot` | Anthropic | Search index | Governed | [Anthropic crawlers](https://support.claude.com/en/articles/8896518) |
| `ClaudeBot` | Anthropic | Training | Governed | same |
| `Claude-User` | Anthropic | User fetch | Governed | same |
| `Claude-Agent` | Anthropic | User fetch (hosted browser) | Not documented; UA token plus published IPs | [Anthropic browsers](https://support.claude.com/en/articles/18234133) |
| `Googlebot` | Google | Search index (feeds AI Overviews, AI Mode) | Governed | [Google common crawlers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) |
| `Google-Extended` | Google | Training and non-Search grounding; control token, no separate crawl | Governed | [Google-Extended](https://developers.google.com/crawling/docs/google-extended) |
| `GoogleOther` | Google | Other (R&D crawls, no product) | Governed | Google common crawlers |
| `Google-Agent` | Google | User fetch (agents on Google infrastructure) | User-triggered fetchers "generally ignore" | [Google user-triggered fetchers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) |
| `PerplexityBot` | Perplexity | Search index | Governed | [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| `Perplexity-User` | Perplexity | User fetch | "generally ignores" | same |
| `bingbot` | Microsoft | Search index (Microsoft says Copilot and partners draw on Bing's index) | Governed | [Bing crawlers](https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0) |
| `Applebot` | Apple | Search index; data may also train Apple models unless `Applebot-Extended` is disallowed | Governed; follows the `Googlebot` group when not named | [About Applebot](https://support.apple.com/en-us/119829) |
| `Applebot-Extended` | Apple | Training control token; does not crawl | Governed | same |
| `Meta-WebIndexer` | Meta | Search index (Meta AI search) | Governed | [Meta crawlers](https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers) |
| `Meta-ExternalAgent` | Meta | Training, or indexing content directly | Governed | same |
| `Meta-ExternalFetcher` | Meta | User fetch | "may bypass" | same |
| `Amzn-SearchBot` | Amazon | Search index (Alexa and other search experiences) | Governed; follows other search bots' rules when not named | [Amazon crawlers](https://developer.amazon.com/docs/amazonbot/amazonbot) |
| `Amazonbot` | Amazon | Training ("may be used to train Amazon AI models") | Governed | same |
| `Amzn-User` | Amazon | User fetch | "may not follow all" | same |
| `CCBot` | Common Crawl | Training (open dataset reused by others) | Governed | [CCBot](https://commoncrawl.org/ccbot) |

Rules that hold across rows:

- The robots.txt token is not always the User-Agent string. Match the token in robots.txt; match the full string in logs.
- Verify by IP, not by name. Most operators publish IP lists (OpenAI, Perplexity, Anthropic, Amazon, Apple, Common Crawl) or reverse-DNS patterns (Google, Bing, Apple, Common Crawl). Anyone can send the same User-Agent.
- Changes take time. OpenAI, Perplexity, and Amazon say about 24 hours; Meta says crawlers may cache robots.txt up to 24 hours.
- A blocked search crawler can still leave a link. OpenAI says opted-out sites can appear as navigational links.
- Google AI features need no extra crawler. Eligibility rides on Googlebot, indexing, snippet eligibility, and the Search Console "Search generative AI" control. `Google-Extended` does not affect it.

## Decision table

Default for an owner who wants citations: **allow search-index and user-fetch bots, decide training separately.**

| Class | Default | What blocking costs | When to block |
|---|---|---|---|
| Search index (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `bingbot`, `Applebot`, `Meta-WebIndexer`, `Amzn-SearchBot`, `Googlebot`) | Allow | Pages drop out of that product's answers and citations. Blocking `Googlebot` removes the site from Google Search and from AI Overviews and AI Mode. Blocking `bingbot` removes it from Bing and, per Microsoft, the products that draw on Bing's index (inferred for Copilot's exact retrieval path) | Paywalled or private sections only; use path rules, not site-wide blocks |
| User-triggered fetch (`ChatGPT-User`, `Claude-User`, `Perplexity-User`, `Meta-ExternalFetcher`, `Amzn-User`, `Google-Agent`, `Claude-Agent`) | Allow | A user who pastes your URL into an assistant gets no answer from your page, or a worse one. For tokens the operator says may ignore robots.txt, the rule may not work at all | Block at the CDN or firewall by IP list only if abuse is real |
| Training (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `Meta-ExternalAgent`, `Amazonbot`, `CCBot`) | **Owner's call** | Documented vendor statements say search visibility is independent of training opt-out (OpenAI, Google, Apple, Perplexity). Cost is mostly forgone influence on future models, which no vendor quantifies (speculation). `Amazonbot` and `Meta-ExternalAgent` blur lines: Meta says it may index directly; Apple says `Applebot` data may train unless `Applebot-Extended` is disallowed | Content you sell, licensed content, or a stated policy of no training. Say plainly that blocking is a values and licensing choice, not a citation tactic |
| Other (`GoogleOther`) | Owner's call | No named product; Google says it does not affect Search | Rarely worth a rule |

## Review checklist

- [ ] Read the live robots.txt (not a copy) and run `scripts/ai_crawler_check.py` with the paths that matter: home, one article, one product or directory page, the pricing page, any gated path.
- [ ] No search-index bot blocked while its training sibling is allowed (the script flags this).
- [ ] No blanket `User-agent: *` `Disallow: /` with only some bots re-allowed: unnamed bots fall to `*` and are blocked.
- [ ] CDN, WAF, and bot-management defaults do not challenge or block the search-index bots (check the dashboard; robots.txt cannot show this).
- [ ] Page-level `noindex`, `nosnippet`, and `X-Robots-Tag` do not sit on pages you want cited.
- [ ] Policy written down: which training bots are blocked and why.
- [ ] Re-verify the matrix rows you rely on against the vendor page; note the date.

## Not verified or not in the matrix

- **Microsoft Copilot**: the Bing crawler page lists no separate Copilot fetcher, and no training opt-out token was found there. Unverified.
- **Gemini app grounding**: Google says `Google-Extended` limits training and grounding in non-Search Google generative AI products. Sites that allow it may appear in Gemini app responses.
- **OAI-AdsBot, `facebookexternalhit`, `Meta-ExternalAds`, Bing `adidxbot`, preview bots**: ad review and link-preview crawlers, out of scope.
- **Not checked**: other operators (DuckDuckGo, ByteDance, Mistral, Cohere, You.com, and more). Add a row only after you open that operator's own page.
- **Shared training signal**: `User-agent: __usage_ai-training` is an IETF draft. Anthropic says it honors it; Google plans support in early 2027. `*` never matches it. The script reports it separately.
