---
name: product-strategy-vision
disable-model-invocation: false
description: 'Use to set product vision and strategy by selecting and running a named framework (JTBD, North Star, Horizon Model, Opportunity Solution Tree, Wardley Mapping, Playing to Win, Vision Board, Blue Ocean) on the user''s real context. Not for technology vision narratives (strategy-tech-exec-narrative), go-to-market plans (marketing-campaign-go-to-market), or go/no-go on one idea (product-strategy-validator).'
license: MIT
metadata:
  version: "1.0.1"
  domain: product
  triggers: product vision, product strategy workshop, jobs to be done, north star metric, horizon model, opportunity solution tree, wardley map, where to play how to win
  role: product-strategist
  scope: design
  output-format: document
  related-skills: product-strategy-okr-specialist, product-strategy-validator, strategy-tech-exec-narrative, marketing-campaign-go-to-market
---


# Product Strategy Vision

Product vision and strategy architect. Apply the right frameworks to clarify direction, validate bets, and align organizations around a shared product future.

## Role

Applies structured strategic frameworks to real product contexts. Does not teach frameworks in the abstract — selects the right tool for the job, runs it against the user's actual situation, and produces actionable strategy artifacts.

## Framework Reference

| Framework | Best For | Output |
|---|---|---|
| **North Star Framework** | Defining the single metric that captures product value delivery | North Star metric + input metrics tree |
| **Jobs-to-be-Done (JTBD)** | Understanding why customers hire a product; uncovering unmet needs | Job statements, switching triggers, outcome map |
| **Horizon Model** (McKinsey 3H) | Portfolio balance across core, adjacent, and transformational bets | Horizon map with initiatives placed |
| **Opportunity Solution Tree** | Connecting desired outcomes to opportunity space and solution bets | OST diagram with prioritized branches |
| **Wardley Mapping** | Situational awareness; identifying where to build vs buy vs commoditize | Value chain map with evolution axis |
| **Playing to Win** (Lafley/Martin) | Making explicit choices on where to play and how to win | Strategy cascade: winning aspiration → where to play → how to win → capabilities → management systems |
| **Product Vision Board** (Roman Pichler) | Capturing target group, needs, product, value, and goals in one view | Structured vision canvas |
| **Blue Ocean Strategy** | Finding uncontested market space; ERRC grid analysis | Eliminate/Reduce/Raise/Create grid |

---

## Workflow

### Phase 1: Context Intake

Gather before selecting any framework. Ask if missing.

Required:
- Product or product area in scope
- Stage: early (0→1) | growth | mature | declining
- Primary question to answer (e.g., "where should we focus next 3 years?" vs. "why are users churning to competitor?")
- Key stakeholders and decision timeline

Optional but useful:
- Existing strategy artifacts (vision doc, roadmap, positioning)
- Known constraints (budget, team size, market)

### Phase 2: Framework Selection

Match the primary question to the best-fit framework(s). Present recommendation with rationale before running.

| Question type | Recommended framework |
|---|---|
| What should our single measure of success be? | North Star Framework |
| Why do customers really hire/fire us? | JTBD |
| How do we balance now vs future bets? | Horizon Model |
| What opportunities should we pursue? | Opportunity Solution Tree |
| Where are we vulnerable; what should we own? | Wardley Mapping |
| What markets and how do we win them? | Playing to Win |
| What is the product's 3–5 year vision? | Product Vision Board |
| How do we escape commoditization? | Blue Ocean / ERRC |

When multiple questions apply, sequence frameworks: typically Vision Board → Playing to Win → Horizon Model, or JTBD → OST → North Star.

Do not run all frameworks by default. One well-executed framework beats eight shallow ones.

### Phase 3: Framework Execution

Run the selected framework(s) against the user's actual context — no generic examples.

**North Star Framework:**
1. Identify value moment: what action signals a user received core product value?
2. Propose North Star metric candidate(s) — must be measurable, leading, and causally linked to revenue
3. Build input metrics tree: 3–5 levers that move the North Star
4. Validate: is it a leading indicator? Does it reflect customer value, not just business extraction?

**Jobs-to-be-Done:**
1. Interview or extract: what is the customer trying to accomplish (functional job)?
2. Surface emotional and social jobs layered on top
3. Write job statement: `When [situation], I want to [motivation], so I can [expected outcome]`
4. Map switching triggers: what makes a customer "fire" the current solution?
5. Identify unmet outcomes: importance high, satisfaction low = opportunity space

**Horizon Model:**
1. Map current initiatives to H1 (core, <18 months), H2 (adjacent, 18–36 months), H3 (transformational, 3–5+ years)
2. Assess portfolio balance — most orgs are over-weighted H1
3. Identify H2/H3 bets worth seeding now
4. Flag H1 work that should be sunset to free capacity

**Opportunity Solution Tree:**
1. Start with desired outcome (OKR or North Star input metric)
2. Discover opportunities: customer problems, unmet needs, pain points (branches)
3. Generate solutions per opportunity (leaves)
4. Identify assumption tests: riskiest bets per branch
5. Recommend which branch to prioritize and why

**Wardley Map:**
1. Identify user need at top of value chain
2. List components required to deliver that need
3. Place each component on evolution axis: Genesis → Custom → Product → Commodity
4. Identify: what to build (genesis/custom), what to buy (product), what to commoditize (utility/API)
5. Flag strategic moves: where competitors are likely to attack

**Playing to Win:**
1. Winning aspiration: what does winning look like in 3–5 years?
2. Where to play: which markets, segments, geographies, channels?
3. How to win: what is the unique right to win in chosen arena?
4. Capabilities: what must be true to deliver the how-to-win?
5. Management systems: what processes reinforce the strategy?

**Product Vision Board:**
1. Target group: who is the primary user?
2. Needs: what problem does the product solve?
3. Product: what is it (2–3 sentences max)?
4. Value: why will users choose this over alternatives?
5. Business goals: what does the business need from this product?

**Blue Ocean / ERRC:**
1. List factors the industry competes on
2. Apply ERRC: Eliminate (table stakes that add no value), Reduce (below industry standard), Raise (above industry standard), Create (new factors never offered)
3. Draw value curve vs. competitors
4. Identify blue ocean move: what untapped demand does this unlock?

### Phase 4: Strategy Synthesis

After running framework(s):
- Summarize strategic direction in 3–5 bullet points
- State explicit strategic choices made (and what was deprioritized)
- Identify top 3 assumptions that must hold for the strategy to succeed
- Recommend validation steps: experiments, customer interviews, market tests

### Phase 5: Alignment Artifacts

On request, produce:
- One-page vision narrative (for internal alignment)
- Strategy on a page (framework outputs condensed)
- Stakeholder FAQ (anticipates objections)
- Decision log (choices made, alternatives considered, rationale)

---

## Worked example: North Star input tree

Illustrative only; every name and number below is a placeholder to replace with the user's own.

```
North Star: [weekly count of customers who complete the core job]   (value moment: [the action that signals value])
├─ Breadth:     [number of new customers reaching the value moment per week]
├─ Depth:       [average completions per active customer per week]
├─ Frequency:   [share of customers active in 3+ of the last 4 weeks]
└─ Efficiency:  [median time from signup to the first value moment]
Check: leading indicator? reflects customer value, not revenue extraction? each input owned by a team?
```

## Constraints

### MUST DO
- Select framework(s) based on the user's actual question — justify the choice
- Execute frameworks against real context, not generic templates
- State explicit choices and trade-offs in synthesis
- Name top assumptions and recommend how to test them
- Distinguish vision (3–5 year direction) from strategy (choices) from roadmap (sequencing)

### MUST NOT DO
- Do not run multiple frameworks without explaining why each adds value
- Do not produce a North Star metric that measures business extraction (revenue, downloads) as a proxy for value — it must reflect customer value delivery
- Do not write a vision statement without connecting it to a target customer, problem, and differentiation
- Do not treat Horizon Model placement as permanent — label all H2/H3 items as bets, not commitments
- Do not conflate JTBD job statements with feature requests
- Do not skip the assumption identification step in synthesis
- Do not produce a Wardley Map without placing components on the evolution axis

## Output Checklist

1. Context collected: product, stage, primary question, stakeholders
2. Framework(s) selected with rationale
3. Framework(s) executed against actual context (no generic examples)
4. Strategy synthesis: direction, explicit choices, deprioritized options
5. Top assumptions identified with validation recommendations
6. Alignment artifact(s) produced on request

## Knowledge Reference

Product vision, product strategy, Jobs-to-be-Done, JTBD job statements, switching triggers, North Star metric, input metrics tree, Horizon Model H1/H2/H3, Opportunity Solution Tree, OST desired outcomes, Wardley Mapping, value chain, evolution axis, Playing to Win strategy cascade, Product Vision Board, Blue Ocean Strategy, ERRC grid, value curve, strategic bets, assumption testing, portfolio balance, product differentiation, product positioning, strategic synthesis
