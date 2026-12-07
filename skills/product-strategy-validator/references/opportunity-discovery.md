# Opportunity Discovery

Use when the user asks what to build: a new product definition, or game-changing improvements to an existing one. It generates and ranks ideas; a diagnostic on one given idea is Mode 1. This produces strategy, not implementation. Specs for chosen ideas go to product-spec-prd-generator.

## Setup

Ask whether this is a **new product** (define target customer, core job, indispensable features) or an **existing product** (what works, where customers struggle, what would make it hard to live without). Gather: product or area, target customer ("unknown, help me define it" is acceptable), current state (existing products), constraints (technical limits, timeline, team size).

## 1. Customer Reality Summary (before any idea)

- New product: the specific target customer (a named persona, not "everyone"); the primary job-to-be-done (outcome, not feature); what they use today and what frustrates them; what success looks like to them.
- Existing product: who uses it and what they accomplish; top pain points, tickets and research findings; what churned users say and power users rave about; where usage drops off in the core loop.

Write a 3-sentence summary: who they are, what job they are doing, where the biggest pain lives. Everything downstream traces to it.

## 2. Find opportunities

Think across three scales: **massive** (new markets, platform instead of tool), **medium** (core job 10x faster or more certain; occasional users become daily users), **small gems** (a single change that saves minutes daily or removes an anxiety). Then sweep the categories, skipping none: speed, automation, intelligence, integration, collaboration, personalization, visibility, confidence, delight, access.

Capture ideas first and evaluate later; do not self-censor with "that's too hard".

## 3. Evaluate

Judge each idea on customer impact, evidence (data, research, clear signal), reach, frequency, differentiation, defensibility, feasibility and whether it can be validated before a full build. Give each a verdict with its reason:

- **Do now**: high impact, strong evidence, clearly worth it.
- **Next**: good impact, moderate evidence.
- **Explore**: interesting but needs customer validation first.
- **Backlog / pass**: weak signal, low reach, or too speculative.

If everything is "Do now", nothing is. To rank within or across tiers, score with RICE using product-discovery-spec-toolkit's `scripts/rice_prioritizer.py` (reach, impact, confidence, effort supplied by the user); do not invent a second formula.

## 4. Mini-brief for each Do-now and Next idea

- **Customer problem**: one sentence, from the customer's view.
- **Job-to-be-done**: When [situation], I want to [motivation], so I can [outcome].
- **Proposed solution**: specific enough to act on, not over-constraining.
- **Why this, why now**: evidence or signal (customer quote, data point, churn reason, market gap).
- **Success metric**: measurable (adoption rate, retention delta, ticket reduction).
- **Validation approach**: interview, prototype test, A/B test, beta, dog-food, defined before building.
- **Effort**: Low / Medium / High / Very High.

## 5. Roadmap

Output Do Now (quick wins, clear pain), Do Next (high leverage, needs sequencing), Explore (strategic bets: how to validate, risk to test), Backlog (why later). Each entry: why, the signal, what it validates or unlocks.

## Rules

- Link every significant idea to a specific customer pain, job-to-be-done or research signal.
- Success metrics are specific, never "improve engagement".
- Ask clarifying questions if the target customer or core job is undefined.
- No flat, unranked list.
