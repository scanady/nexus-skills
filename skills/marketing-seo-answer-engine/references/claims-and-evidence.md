# Claims and Evidence

Use this table before you recommend anything. Every practice carries one of three levels. Checked against primary pages on 2026-12-05. Vendors change these pages; re-open the source before you quote it.

| Level | Meaning | How to use it |
|---|---|---|
| **Documented** | A vendor states it on its own page (URL given) | Recommend. Quote the vendor, say whose statement it is |
| **Observed** | Third-party research or practitioner reports; plausible, not vendor-confirmed | Recommend only if cheap and harmless for readers. Say "observed, not documented" |
| **Speculation** | A mechanism someone guessed, or no source found | Do not recommend as a lever. Name it as unproven if the owner asks |

No engine publishes a ranking formula for citations. Any claim of the form "engine X prefers Y" that is not in the table below is speculation until a vendor page says it.

## Access and eligibility

| Practice | Level | Basis |
|---|---|---|
| Page must be indexed and snippet-eligible, and the site not excluded by the Search generative AI control, to appear in AI Overviews and AI Mode | Documented | [Google: optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) |
| Google AI features retrieve from the Search index (grounding) and issue related fan-out queries | Documented | Same page |
| Allow `OAI-SearchBot` to be shown in ChatGPT search; sites opted out are not shown in answers but can appear as links | Documented | [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| Allow `PerplexityBot` to surface and link the site in Perplexity | Documented | [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| Blocking `Claude-SearchBot` may reduce visibility and accuracy in Claude search | Documented | [Anthropic crawlers](https://support.claude.com/en/articles/8896518) |
| Allowing `Meta-WebIndexer` helps Meta cite and link content in its AI products | Documented | [Meta crawlers](https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers) |
| Training opt-out is separate from search opt-in (`GPTBot` vs `OAI-SearchBot`; `Google-Extended` vs Googlebot; `Applebot-Extended` vs Applebot) | Documented | The OpenAI, Google (`gen-ai-controls`, `google-extended`), and Apple pages in `ai-crawlers.md` |
| User-triggered fetchers (`ChatGPT-User`, `Perplexity-User`, `Meta-ExternalFetcher`, `Amzn-User`, Google user-triggered fetchers) may ignore robots.txt | Documented | Same vendor pages |
| `Google-Extended` does not stop a site appearing in AI Overviews or AI Mode; the Search Console "Search generative AI" control does | Documented | [Google: gen AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls) |
| `nosnippet`, `max-snippet`, `data-nosnippet` can keep content out of AI Overviews and AI Mode inputs | Documented | Same page |
| Allow vendor IP ranges at the CDN or firewall; a WAF can block search bots even when robots.txt allows them | Documented | OpenAI and Perplexity pages recommend allowing published IP ranges |
| Key answers in the initial HTML, not behind tabs, accordions, or script-only rendering | Documented (Microsoft: hidden content may not render) + inferred for other engines | [Microsoft Advertising guide](https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers). Google says it processes JavaScript content that is not blocked. No page found documents JavaScript rendering for the other AI crawlers |

## Content

| Practice | Level | Basis |
|---|---|---|
| Original, non-commodity content with a unique point of view | Documented | Google guide, "Create valuable, non-commodity content" |
| Keep facts accurate and current | Documented | Google guide; Microsoft guide ("keep content fresh and accurate") |
| Headings, short sections, lists, tables, question-and-answer blocks, self-contained sentences | Documented as a Microsoft recommendation; Google says "organize content in a way that helps your readers" and that it needs no AI-specific rewrite | Microsoft guide; Google guide. The vendors differ on emphasis. Do it for readers; do not fragment pages |
| One- to two-sentence direct answers under a clear heading | Documented (Microsoft) | Microsoft guide, snippet section |
| Support claims with data and cited sources | Documented (Microsoft) / Observed | Microsoft guide. The academic GEO study reports gains from added citations and statistics on its own benchmark ([arXiv 2311.09735](https://arxiv.org/abs/2311.09735)); it is not a vendor statement and not a live-engine result |
| Visible author, dates, and update date | Inferred | Google's people-first guidance covers authorship and accuracy. No page found ties them to AI citation |
| Breaking content into tiny "chunks" for AI | Documented as unnecessary (Google) | Google guide, mythbusting |
| Rewriting pages "just for AI" | Documented as unnecessary (Google) | Same |
| Separate pages for every fan-out or long-tail variant | Documented as risky (scaled content abuse) | Same |
| Exact word counts for answer blocks, "citation-ready" lengths | Speculation | No vendor page gives one |

## Markup and files

| Practice | Level | Basis |
|---|---|---|
| Structured data is required or special for AI search | Documented as false for Google ("no special schema.org markup you need to add") | Google guide. Keep it for rich-result eligibility |
| Schema helps AI systems interpret content | Documented as a Microsoft statement, no mechanism or effect size given | Microsoft guide. Hand markup work to `marketing-seo-structured-data` |
| `llms.txt` | **Community proposal** (llmstxt.org, Jeremy Howard, v2.1). Google: Search ignores it; creating one neither helps nor harms. Chrome Lighthouse audits for it as optional. No other vendor page in `ai-crawlers.md` says it reads it for answers or citations | [llmstxt.org](https://llmstxt.org/); [Google guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide); [Lighthouse](https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt). Third-party log studies report agent fetches, mostly coding agents on documentation sites (observed) |
| `.md` mirrors of pages | Community proposal (llmstxt.org) | Not documented as read by any search engine here |
| `__usage_ai-training` robots.txt token | Draft (IETF, `draft-kelley-aipref-training-preference-signal`). Anthropic says it honors it from 2026-10-30; Google plans support in early 2027 | [Anthropic](https://support.claude.com/en/articles/8896518); [Google blog](https://developers.google.com/search/blog/2026/10/ai-training-control) |

`llms.txt` verdict for an owner: cheap to publish, harmless, unproven for citations. Do not present it as a ranking or citation lever. Hand serving it to `devops-deploy-site-readiness`.

## Off-site

| Practice | Level | Basis |
|---|---|---|
| Generative features can reflect what other sites say (blogs, videos, forums) | Documented | Google guide ("Seeking inauthentic mentions") |
| Seeking inauthentic mentions | Documented as unhelpful | Same |
| Business profile and merchant feed data appear in AI responses | Documented | Google guide, local and ecommerce section |
| Third-party sources dominate which domains get cited | Observed | Third-party citation studies; no vendor page. Use it to choose where to earn real coverage, never as a promise |
| Consistent entity facts across site and profiles | Inferred | Follows from retrieval and grounding; no vendor page ties it to citation. Cheap |

## Measurement

| Practice | Level | Basis |
|---|---|---|
| Search Console Generative AI performance report (AI Overviews, AI Mode clicks and impressions) | Documented | [Google help](https://support.google.com/webmasters/answer/16984139) |
| Bing Webmaster Tools AI Performance report (Copilot and partner citations, grounding queries; sampled) | Documented | [Bing help](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c) |
| `googsrc=ai-uk` on links from Google generative AI features, UK users only | Documented | [Google: identify Search traffic](https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic) |
| GA4 "AI assistants" custom channel with a regex on source | Documented as an example | [GA4 help](https://support.google.com/analytics/answer/13051316) |
| `utm_source=chatgpt.com` on ChatGPT links | Observed. OpenAI's publisher FAQ was not reachable when checked (it redirected to another article), so the claim is unverified against the vendor page | Practitioner reports; re-check |
| Referrer hostnames for Perplexity, Claude, Gemini, Copilot | Observed | See `measurement.md` |

## Claims to refuse

| Claim | Why |
|---|---|
| "AEO score", "AI visibility score" from regex or keyword counts | No vendor publishes a scoring rule; any score invents weights |
| "ChatGPT likes X, Perplexity likes Y" ranking recipes | No vendor documents per-engine ranking factors |
| "Add FAQ schema to get into AI answers" | Google says no special markup; FAQ rich results are limited |
| "Block everything to protect content" with no cost statement | Blocking search bots removes citations; say so (`ai-crawlers.md`) |
| "Guaranteed citations" in any form | Not controllable; answers vary run to run |
| Hidden text or instructions aimed at AI systems | No vendor documents a benefit. Inferred: likely a spam-policy risk (check Google's spam policies); do not recommend |
