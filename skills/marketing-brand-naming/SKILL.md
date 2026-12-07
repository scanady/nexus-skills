---
name: marketing-brand-naming
disable-model-invocation: false
description: 'Names a business, product, or project and checks domain availability, with 5-8 meaningful candidates per round and a side-by-side finalist comparison. Use for "name my company", "what should I call my app", "domain name ideas", "help me find a name", "I want to rename my product".'
metadata:
  version: "1.1.0"
  domain: marketing
  triggers: name my company, what should I call my app, domain name ideas, brand name for my product, help me choose between these names, rename my product, I need a domain
  anti-triggers: brand voice or positioning (agents-design-visual-identity), website copy (marketing-content-brand-copywriter)
  role: specialist
  scope: ideation
  output-format: document
  related-skills: marketing-content-brand-copywriter, marketing-campaign-go-to-market
---

# Brand Naming

Name companies, products, and ventures. Combine creative naming methodology with practical domain availability validation. Do not generate random word combinations; craft names that carry meaning, tell a story, and work as real brands.

## Before You Start

Load references by step:

| Step | Load |
|---|---|
| 2 Strategize, 3 Generate | `./references/naming-methodology.md` (six strategies, evaluation criteria, anti-patterns) |
| 3 Present, 4 Iterate, 5 Decide | `./references/presentation-workflow.md` (presentation format, iteration, deciding) |

## The Process

### Step 1: Discover

Before generating a single name, understand what you're naming. Ask the user:

1. **What does it do?** Get a plain-language description.
2. **Who is it for?** Understand the audience.
3. **What makes it different?** Find the angle.
4. **What's the scope today vs. tomorrow?** Names need room to grow.
5. **Any existing brand equity to preserve?** Previous names, logos, domains.
6. **TLD preference?** Default to .com, but ask.
7. **Vibes and aesthetics?** Brands they admire, words that resonate, feelings they want to evoke.

Don't skip this step. Don't assume. A 2-minute discovery conversation saves 20 minutes of wrong-direction naming.

If the user has already provided most of this context (in the conversation or from prior discussions), synthesize what you know and confirm before proceeding.

### Step 2: Strategize

Based on discovery, decide which naming strategies to lead with. Reference the six strategies in `naming-methodology.md`:

1. Metaphor and Analogy (strongest brands)
2. Domain-Specific Language (insider credibility)
3. Borrowed Words (fresh, distinctive)
4. Portmanteau / Fusion (two concepts, one word)
5. Modified Spelling (ownable twist on real words)
6. Abstract / Invented Words (hardest, most available)

Tell the user which 2-3 strategies you're leading with and why. This builds trust and calibrates expectations.

### Step 3: Generate and Validate

This is where craft meets reality.

**Generate names in batches of 15-20 per concept direction.** Use the naming strategies from the methodology reference. Think about:
- Sound and rhythm (say every name out loud in your head)
- Visual balance (how it looks written)
- The Phone Test (can someone spell it after hearing it once?)
- The Growth Test (will it still fit in 3 years?)

**Check domains before presenting.** Use a domain-availability tool if one is available in this session (an MCP server or a registrar CLI/API); check in batches of 15-20. If none is available, do not guess: present candidates labelled "availability not checked" and give the user a registrar-neutral step to verify them (a WHOIS/RDAP lookup or any registrar's search box) before they get attached to a name. Filter ruthlessly when you can check:
- Only present standard-price available domains — never include premium or unavailable domains
- Skip any domain that shows a premium price, aftermarket listing, or is already registered
- For promising names, check across the user's preferred TLDs

**Present 5-8 names per round.** Group by strategy or theme. For each name, provide:
- The domain (checked available, or labelled "availability not checked")
- Pronunciation guide (if not obvious)
- One sentence on what makes it work

### Step 4: Read and Iterate

After the user reacts, pay close attention:
- Which names did they gravitate toward? Why?
- Which did they reject? What specifically didn't work?
- Are there unstated preferences emerging?

Use the iteration patterns from the presentation workflow reference. Diagnose before generating more. A targeted second round beats a scattershot second round every time.

### Step 5: Narrow and Decide

When the user has 2-3 finalists:
- Present a side-by-side comparison on the evaluation criteria
- Flag practical considerations (social handles, email, logo potential)
- Recommend the Sleep Test (sit with it for 24-48 hours)
- Remind about trademark searching (without giving legal advice)
- Emphasize registration urgency for chosen names

## Key Principles

**Be honest about constraints.** Short .com domains are brutally competitive. Don't pretend otherwise. Tell the user when a direction is yielding poor availability and suggest pivots.

**Quality over quantity.** Five excellent names beat twenty mediocre ones. Every name you present should pass your own evaluation criteria.

**Names carry meaning.** Every recommendation should have a "why" that connects to the brand's story, not just "it sounds cool" or "it was available."

**Simple is hard.** The best names feel obvious in hindsight. Getting to obvious takes work. Don't settle for complicated when simple hasn't been fully explored.

**Respect the user's taste.** Your job is to expand their options and sharpen their thinking, not override their instincts. If they keep coming back to a word or theme, follow that thread.

## Common Scenarios

### "I need a name for my new company/product"
Full discovery flow. Don't skip steps.

### "Help me find a domain for [existing name]"
Check the exact name first across TLDs. Then check variations (the + name, name + hq, etc.). If nothing is available, discuss whether to adjust the name or the TLD expectation.

### "I have a name but want to rebrand"
Understand why the current name isn't working. What would they keep? What needs to change? This is a discovery conversation, not a blank-slate naming exercise.

### "Give me names like [example]"
Analyze what makes the example work (sound, meaning, structure) and generate names that share those qualities without copying the pattern directly.

### "These names aren't good enough"
Don't just generate more of the same. Stop and ask what's missing. Reframe the approach. Try a completely different naming strategy. Sometimes the constraint is wrong, not the names.
