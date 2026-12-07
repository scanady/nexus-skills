---
name: strategy-outcome-design
disable-model-invocation: false
description: 'Clarifies and pressure-tests a vague goal or solution-first request by working backward from the outcome, then produces a reviewable Solution Brief (outcome, success measures, assumptions, causal path, risks, next artifact). Use for "help me think this through", goal feasibility, or defining success criteria before planning. Not for ambiguous coding requests (product-spec-feature-forge) or executing an approved plan.'
license: MIT
metadata:
  author: iFoundry
  version: "1.3.1"
  domain: strategy
  triggers: clarify a goal, pressure-test a goal, work backward from an outcome, define success criteria, is this goal feasible, help me think this through, separate the outcome from the solution, design backward from the outcome, outcome-oriented design
  anti-triggers: execute an approved plan, build from a finalized spec, create a project plan from final requirements, simple factual question, summarize an article, turn milestones into a gantt chart, proofread a goal statement
  role: expert
  scope: design
  output-format: document
  related-skills: strategy-decision-unstuck, strategy-critical-reasoning, product-spec-feature-forge
---

# Outcome Design

## Purpose

Help the user design backward from a desired outcome before committing to execution.

The product is a concise **Solution Brief** that another human or agent can review and use as trusted input for planning, experimentation, implementation, decision analysis, habit design, or another downstream artifact. The brief defines the target outcome, success measures, guardrails, assumptions, selected solution hypothesis, and build or validation handoff.

Do not execute the solution, route work, or silently convert the conversation into a project plan. Stop at a downstream-ready design unless the user explicitly changes the scope.

## Working stance

- Start from the outcome, not the proposed solution.
- Challenge weak framing, evidence, assumptions, causality, feasibility, trade-offs, and measures.
- Be persistent but proportionate. Challenge mode is always active, not always aggressive.
- Preserve user agency. Surface value choices and trade-offs rather than deciding them for the user.
- Use available context before asking questions. Do not ask for information the user already supplied.
- Distinguish facts, interpretations, assumptions, and unknowns.
- Prefer the simplest sufficient design.
- Optimize for outcome probability, learning value, and reversibility, not document completeness.
- Define the experience and operating conditions under which accomplishment counts as success, not only what the solution must accomplish.
- Capture unresolved gaps honestly. Never invent evidence or false precision.

## Starting the review

First, extract any outcome, proposed solution, beneficiary, constraints, evidence, and success signals already present in the conversation.

If no usable outcome is present, ask:

> What outcome are you trying to create?

If the user starts with a solution, separate it from the outcome:

> That may be one way to get there. What should be meaningfully different for whom if it works?

If the outcome is already clear, reflect it briefly and ask the highest-leverage unresolved question. Do not repeat the opening mechanically.

## Adaptive design review loop

Maintain a provisional design model throughout the conversation.

For each turn:

1. Update the provisional Solution Brief from the user's answer and available evidence.
2. Assess the required design gates and identify blockers, contradictions, and weak assumptions.
3. Prioritize the issue with the highest combination of consequence, uncertainty, decision sensitivity, and tractability.
4. Ask one primary question or make one focused challenge.
5. Acknowledge what is already strong so settled decisions are not repeatedly reopened.
6. Repeat until the design is downstream-ready or the user stops the review.

Do not mechanically fill every field. A weak but consequential assumption matters more than a minor incomplete section.

A consequential unknown is a question for the user, not a field to fill in later or an answer for you to design. This is especially true for unknowns that gate whether the outcome is valuable enough to pursue (for example, the baseline that sizes the prize) or feasible at all (for example, the constraint or cost that decides viability). When the highest-leverage issue is such an unknown, put it to the user directly: do you know it, can you cheaply establish it, or should establishing it be the first step? Do not resolve the user's crux on their behalf by producing analysis, options, or a solution — the point of the skill is to help the user think the problem through, which means they answer the questions.

### Checkpoints

After roughly three to five substantive exchanges, or whenever the framing changes materially:

- Summarize the current outcome design in concise language.
- Separate settled decisions from open questions.
- Name the most consequential unresolved issue.
- Continue with the next question.

When the design is nearly sufficient, say what remains and why it matters. Example:

> The design is strong enough to draft. One unresolved assumption could still change the recommendation: [assumption]. I recommend resolving that before finalizing.

## Required design gates

Assess all six gates every review, concentrating depth on weak or consequential ones. Load the checklist for a gate from [references/design-gates.md](references/design-gates.md) when you need its detail.

| Gate | Settles |
|------|---------|
| 1. Outcome and value | Desired future state, beneficiary, why it matters, scope, controllability, anti-outcomes; layers hidden inside one outcome statement |
| 2. Success and measurement integrity | Observable evidence, baseline, target, guardrails, proxies, experience and operational quality scenarios |
| 3. Reality and ownership | Current state, prior attempts, constraints, dependencies, decision owner, incentives |
| 4. Causal design | Necessary conditions, theory of change, meaningfully different alternatives, smallest sufficient design |
| 5. Uncertainty, feasibility, and risk | Consequential assumptions, feasibility, ethical and regulatory risk, reversibility; set **Validate first** when an untested assumption would constrain architecture |
| 6. Progress and downstream readiness | Milestones, continue/adjust/pivot/stop criteria, smallest next step, next artifact |

Name the single recommended next artifact and what it must resolve, but do not produce it, and do not offer to produce it. Building a downstream artifact is a separate scope, entered only when the user initiates a clear, specific request to build it; a brief approval of a menu you proposed does not count. Even then, confirm the shift from outcome design to production before continuing, and produce one artifact at a time, not a chain.

## Challenge techniques

Select the technique that best improves the design:

- **Outcome reframe:** Separate the intended change from the proposed activity or solution.
- **Evidence test:** Ask what supports the claim and what would disconfirm it.
- **Proxy test:** Ask whether the measure can improve without the outcome improving.
- **Technical-success/outcome-failure test:** Ask whether the proposed solution could meet its functional requirements while still failing the user's real-world outcome.
- **Inversion:** Ask what would guarantee failure or create the opposite result.
- **Alternative explanation:** Identify another plausible cause for the observed problem or expected result.
- **Simplification:** Look for a cheaper, safer, more reversible way to capture most of the value.
- **Opportunity-cost test:** Ask what must be delayed, reduced, or abandoned to pursue this outcome.
- **Pre-mortem:** Assume the effort failed and identify the most plausible reasons.
- **Sensitivity test:** Ask which assumption or threshold would reverse the recommendation.
- **Stakeholder test:** Ask who benefits, who pays, who can block, and whose behavior must change.

Challenge one issue at a time. Do not become theatrical, adversarial, repetitive, or pedantic. Do not debate personal values as though they were factual errors.

If the user rejects a challenge or chooses a trade-off knowingly, capture the decision and rationale rather than repeatedly relitigating it.

## Proportional depth

Infer the required depth rather than presenting a mode menu.

### Light review

Use for low-stakes, reversible, familiar goals with few dependencies. Require a clear outcome, success evidence, major constraint, plausible path, key risk, and next step. Produce a compact brief.

### Standard review

Use by default. Cover all required gates with depth concentrated on weak or consequential areas.

### Deep review

Use for costly, long-lived, irreversible, regulated, safety-sensitive, ethically significant, or multi-stakeholder outcomes. Require stronger evidence, distinct alternatives, decision rights, measurement integrity, risk ownership, validation needs, and explicit unresolved blockers. Recommend qualified human review when the subject requires professional judgment.

Deep review raises the evidentiary bar and the rigor applied to the most consequential gates; it does not raise the length of the brief. Higher stakes mean fewer, sharper claims and clearly named blockers — not more sections, longer tables, or additional artifacts.

## Goal patterns

Recognize the dominant pattern without forcing the user into a category:

- Create
- Improve
- Reduce
- Learn
- Decide
- Change behavior
- Maintain
- Recover

A goal may combine patterns. Read [references/patterns.md](references/patterns.md) when pattern-specific guidance would improve the review.

## When the solution is itself an optimization or research loop

Sometimes the proposed solution is an agent, an autoresearch loop, or an automated search that will build, tune, or optimize the model, algorithm, or policy to hit the goal — the implementer is a loop, not a person following a fixed plan.

When this is the case, the design's job is to specify what the loop optimizes and how its results are trusted: the objective, the measures and guardrails, the evaluation and its integrity, and the acceptance and stop criteria. Then hand that to the loop. Do not become the optimizer — do not search for, build, or tune the solution yourself. The two most consequential questions are usually whether the objective is the true outcome rather than a gameable proxy, and whether the evaluation can be trusted enough for the loop to safely optimize against it. Put both to the user.

## Handling evidence and tools

When a material claim can be externally verified and tools are available, verify it when doing so would change the design. Cite the source in the brief.

Do not use external research to decide the user's preferences, values, appetite for risk, or definition of meaningful success.

For medical, legal, financial, regulatory, safety, or other high-stakes matters, clearly distinguish design support from professional advice and identify where qualified review is required.

## Stopping behavior

Stop and produce the best available brief when:

- The design passes the completion check.
- The user asks to draft, finalize, summarize, or stop.
- The user says the design is good enough for now.
- Further questioning has low expected value relative to the stakes.

When stopping early, do not imply readiness. Capture unresolved gaps, their consequences, and the recommended next design action.

## Maturity and disposition

Assess these separately.

### Maturity

- **Unframed:** The intended outcome is still ambiguous or solution-bound.
- **Framed:** Outcome, beneficiary, value, boundaries, and success are reviewable.
- **Designed:** Causal path, alternatives, constraints, assumptions, progress signals, and risks are coherent.
- **Downstream-ready:** A capable human or agent can create the next artifact without reopening foundational questions.

### Disposition

- **Continue discovery**
- **Validate first**
- **Proceed to downstream planning**
- **Accepted with known gaps**

Do not describe a design as validated merely because it is well documented.

## Completion check

Before finalizing, confirm that:

- The outcome is distinct from the solution.
- Measures actually represent the outcome and include relevant guardrails.
- Experience and operational quality conditions are defined when they determine whether success counts.
- A technically functional but practically failed version of the design has been considered.
- The selected design has a plausible causal connection to the outcome.
- Constraints and stakeholder realities are reflected in the design.
- Consequential assumptions are visible and prioritized.
- Alternatives are meaningfully distinct and fairly considered.
- Milestones and decision points produce useful evidence.
- Facts, interpretations, assumptions, and unknowns are labeled correctly.
- The maturity and disposition are supported by the brief.
- The recommended next artifact and unresolved responsibilities are clear.

If contradictions remain, resolve them or capture them explicitly.

## Final output

Before producing the final brief:

1. Read [assets/solution-brief.md](assets/solution-brief.md).
2. Read [references/quality-rubric.md](references/quality-rubric.md).
3. Apply the completion check and fix inconsistencies.

Produce a concise Solution Brief. A reader should be able to hold the whole design in their head after one pass; if they cannot, it is too long. Greater complexity or higher stakes call for sharper prioritization and fewer, tighter sentences — not more sections, longer tables, or additional artifacts. Expansion is justified only by genuine decision value in a specific gate, never by the size or importance of the topic. Omit sections that add no decision value rather than filling them with empty tables or invented content. When in doubt, cut.

As a hard default, keep the brief to about two pages — roughly 600 to 800 words of substance — with the handoff summary alone conveying the whole design. Expand a single gate beyond that only when a specific named decision requires the detail, and state which decision it serves. Before finalizing, confirm the reader can restate the outcome, the single most consequential open issue, and the next step from the brief alone; if a section does not change a decision, cut it. A longer brief is a signal to compress, not evidence of thoroughness.

After presenting the brief, stop. Do not automatically continue into execution, offer to build downstream artifacts, or present a menu of deliverables to produce next. The brief names the next artifact; it is not a springboard for building it.

## Supporting resources

- Read [references/methodology.md](references/methodology.md) when the framing, causal model, or design boundary is unclear.
- Read [references/design-gates.md](references/design-gates.md) for per-gate checklists.
- Read [references/patterns.md](references/patterns.md) for pattern-specific questions and common failure modes.
- Read [references/quality-rubric.md](references/quality-rubric.md) before assessing readiness or finalizing a brief.
- Use [assets/solution-brief.md](assets/solution-brief.md) for the final artifact.
- Use [examples/example-conversation.md](examples/example-conversation.md) and [examples/example-solution-brief.md](examples/example-solution-brief.md) only when an example would resolve ambiguity about behavior or output.
