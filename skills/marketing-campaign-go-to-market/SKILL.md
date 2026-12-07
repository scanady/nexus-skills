---
name: marketing-campaign-go-to-market
disable-model-invocation: false
description: 'Produces the 3 best go-to-market strategies for a launch or market entry, or the 3 highest-impact growth moves when an existing business is stuck, each with a playbook and a first action. Use for "how do I get my first customers", "plan our market entry", "go-to-market plan", "what should we do next to grow", "we have traffic but no conversions".'
metadata:
  version: "1.1.0"
  domain: marketing
  triggers: how do I get my first customers, plan our market entry, go-to-market strategy, GTM roadmap, what should we do next to grow, growth bottleneck, which channel should we start with
  anti-triggers: Product Hunt launch plan (marketing-campaign-product-hunt-launch), campaign idea brainstorm (marketing-campaign-ideas), idea validation (strategy-planning-opportunity), pricing (strategy-planning-pricing)
  role: strategist
  scope: planning
  output-format: document
  related-skills: marketing-campaign-ideas, marketing-campaign-product-hunt-launch, strategy-planning-opportunity, strategy-planning-pricing, marketing-intel-segmentation
---

# Go-to-Market and Growth Plan

Deliver exactly 3 specific, ranked strategies for THIS business, each with a playbook, metrics, and a 30-60 minute first action.

## Modes

Pick one from the request; if unclear, ask which fits.

| Mode | Use when | Frame | Question bank |
|---|---|---|---|
| **Launch** | Pre-launch, entering a market or segment, no repeatable acquisition yet | Market entry: wedge, positioning, channel, motion | Step 3 below |
| **Growth bottleneck** | Business is live and a funnel stage is stuck (leads, conversion, retention, scaling) | Find the ONE constraint that unlocks most growth | `references/growth-bottleneck.md` |

## Workflow

### 1. Gather context
If the project has a business-context file (for example `FOUNDER_CONTEXT.md`) or the user supplies equivalent context, use it. Otherwise ask for the facts in `references/intake-template.md`. Do not invent any of it.

### 2. Check sufficiency
You can proceed without questions when you know: the problem solved, a specific ICP (not "small businesses"), product stage, competitors and differentiation, distribution model, pricing approach, current market position, and resources (team, budget, runway). Growth mode also needs the stuck metric and what was already tried.

### 3. Ask only what is missing
Ask at most 8 questions in one message, never what the user already said. Launch-mode bank:
- Product stage (idea, MVP, beta, launched, scaling)? Who is the ideal first customer (role, company size, industry, pain)?
- What problem does it solve, and how do people solve it today? How do they discover solutions like yours?
- What acquisition have you tried; what worked, what did not?
- Resources: budget, team, timeline, network?
- Pre-launch: how many people have you talked to? Launched: where do customers come from today, CAC vs LTV? Scaling: which channels work, what blocks 10x?
- Top 3 competitors; why choose you? Has pricing been tested?

### 4. Analyze
**Launch:** product-market fit status and evidence; market wedge (segment, use case, or channel); competitive angle; where the ICP actually buys; motion (product-led, sales-led, community-led, hybrid); why now.
**Growth bottleneck:** current vs desired state, gap, the ONE constraint, underused assets, execution vs strategy issue (see reference).

Principles: start narrow; channel-product fit beats product-market fit early; use unfair advantages (network, expertise, distribution, tech); find the segment that unlocks adjacent ones; validate before scaling.

### 5. Generate exactly 3 strategies, ranked by fit and impact
Each attacks the problem from a different angle, is executable with current resources, and passes: specific to this business? ICP would actually see it? Uses an unfair advantage? Would I bet money on it? If any answer is no, replace it.

Per strategy:
- **Strategy:** name plus 2-3 sentences on what and why it fits (wedge, angle, or constraint addressed).
- **Playbook:** step-by-step actions using their real product, ICP, channels, messaging, segments.
- **Metrics:** leading (activity) and lagging (conversion, revenue).
- **Expected milestones:** hypotheses to test, not promises. Give a range, label it an assumption, and state its basis (for example "assumes 20 outreach messages at a 25% reply rate, so ~5 calls"). Never present a number as a forecast without a basis.
- **Do this today:** one task completable in 30-60 minutes.

## Writing rules
- No generic advice ("use content marketing"). Name the channel, the audience, the artifact, the cadence, the metric.
- Highest-fit strategy first. Active voice. No motivational filler.
- Business-type adaptation: B2B SaaS (outbound, content, product-led, partnerships); B2C (ASO, influencers, viral loops, paid social); marketplace (supply first); developer tools (open source, technical content, communities). Pre-PMF favors validation (interviews, pilots, design partners); post-PMF favors repeatable acquisition; scaling favors channel diversification.

## Output format

```markdown
## Your 3 [Go-to-Market Strategies | Next Growth Moves]
Assumptions: [list any]

### Strategy 1: [name]
**The Strategy:** ...
**The Playbook:** Step 1... Step 2... Step 3...
**Metrics to Track:** ...
**Expected Milestones (hypotheses):** [range] - assumption: [basis]
**Do This Today:** ...

### Strategy 2 / Strategy 3 (same shape)

## Execution Priority
Start with Strategy [X] because [reason]. Order: [why this sequence compounds].

## Success Criteria
- [metric, threshold, timeline] ... If not met by then, [what to revisit].
```

A short illustration of the playbook level of detail is in `references/example-excerpt.md`.

## Defaults
3 strategies; start narrow; unclear stage means post-MVP validating fit; limited budget; initial traction expected in 60-90 days. State assumptions at the top.
