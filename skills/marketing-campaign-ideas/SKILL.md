---
name: marketing-campaign-ideas
disable-model-invocation: false
description: 'Picks the 5 best marketing ideas for a business from a curated database of 170 tactics, each with a tailored action plan and a risk flag. Use for "give me marketing ideas", "how do I get more leads without paid ads", "ideas to get customers sharing us", "how do we beat a bigger competitor".'
metadata:
  version: "1.1.0"
  domain: marketing
  triggers: give me marketing ideas, creative marketing tactics, buzz without paid ads, ideas to increase referrals, ways to beat a competitor, retention ideas, guerrilla marketing for a startup
  anti-triggers: full go-to-market plan (marketing-campaign-go-to-market), Product Hunt launch (marketing-campaign-product-hunt-launch), writing the ad or post copy (marketing-content-brand-copywriter)
  role: strategist
  scope: ideation
  output-format: document
  related-skills: marketing-campaign-go-to-market, marketing-campaign-psychology, marketing-campaign-product-hunt-launch
---

# Marketing Ideas

Pick the 5 best ideas from the database for this business and write a specific plan for each.

## Workflow

### 1. Get business context
If the project has a business-context file (for example `FOUNDER_CONTEXT.md`) or the user supplies equivalent context, use it. Otherwise ask five questions in one message: what the business sells, who the target audience is, the current marketing goal, budget and team size, channels already in use. Do not proceed without this.

### 2. Frame the request
Extract goal (leads, buzz, virality, beating competitors, retention, events, brand, acquisition, monetization), business type, stage, constraints, and current channels. If no goal is given, infer the most impactful one from stage; default to leads and conversions. State assumptions at the top of the output.

### 3. Load only what matches (step-scoped)
| Step | Load |
|---|---|
| Shortlist | `references/ideas-index.md` (id, title, category file, risk, applicability) |
| Write-up | Only the `references/ideas/<category>.md` files containing your shortlisted ideas |

Categories: leads-conversions, buzz-without-paid-ads, customer-sharing-virality, crushing-competitors, retention, winning-at-events, future-proofing-your-marketing, buzz-generation-one-time-stunts, brand-awareness-long-term, acquisition, monetization.

### 4. Select 5
Score candidates on relevance, impact for the goal, feasibility with their resources, and uniqueness in their industry. Pick the top 5 from at least 3 categories where possible, no two alike. Skip ideas the business cannot resource (for example physical shipping for a solo bootstrapper).

Risk rule: every idea has a Risk field. Skip **High** ideas unless the user explicitly asks for them. Flag any **Medium** idea you choose with its caveat (disclosure, competitor claims, privacy). Never recommend deceptive tactics (undisclosed promotion, fake products presented as real).

Every recommendation comes from the database; do not invent strategies. Context: B2B SaaS favors product-led growth, LinkedIn, content, competitor positioning; B2C favors virality, sharing, retention, UGC; early-stage favors low-cost guerrilla ideas; established companies can take bolder, budgeted ideas.

### 5. Write each recommendation
- **The Strategy** (3-5 sentences): what it is and why it works psychologically. Quote the database example as "reported" (examples are unverified); never present its figures as proven.
- **How to Apply This to [Company]** (4-8 sentences): specific plan using their product, audience, and channels, with a concrete first step this week.
- **Risk:** only when Medium or High.

Highest-impact idea first. Active voice, no filler.

## Output format

```markdown
## Your Top 5 Marketing Ideas
Assumptions: [list]

Based on [Company] ([one-line description]), here are the 5 highest-impact strategies:

### 1. [Idea title]
**The Strategy:** [...]
**How to Apply This to [Company]:** [...]
**Risk:** [only if Medium/High]

### 2-5. (same shape)

## Quick-Start Action Plan
- **Idea to start with:** [fastest time-to-impact]
- **First step:** [one action for the next 30 minutes]
- **Expected timeline:** [when initial signal appears; state it as an assumption]
```

## Illustration of the application level (placeholders)

> **How to Apply This to [Company]:** Create a sandbox at [subdomain] where visitors simulate [core job] with sample data and no signup. End it with: "Want this on your real [data]? Connect [tool] in 30 seconds." Track [sandbox visits] to [connect clicks] over [4 weeks] against your current demo-request rate.

## Defaults
5 ideas; goal inferred from stage, else leads and conversions; business type inferred from context, else B2B SaaS; limited budget; direct, actionable tone.
