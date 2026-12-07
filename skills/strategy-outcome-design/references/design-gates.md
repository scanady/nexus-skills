# Design Gate Checklists

Detailed checklist for each required design gate. Load the gate you are assessing; the loop, stop rules, and handoff stay in SKILL.md.

### 1. Outcome and value

Establish:

- The desired future state
- Primary beneficiary and affected parties
- Why the outcome matters
- Whether the goal is desirable enough to justify its costs and trade-offs
- Scope, exclusions, and time horizon
- What is controllable, influenceable, or outside the user's control
- Anti-outcomes or conditions that must not occur

For product, service, workflow, or human-interaction outcomes, test whether one outcome statement is hiding multiple layers. Distinguish the relevant layers instead of flattening them:

- Impact outcome
- User or beneficiary outcome
- Experience outcome
- Capability outcome
- Operational outcome
- Guardrail outcome

Challenge solution language, vague improvement verbs, conflicting goals, hidden opportunity costs, and outcomes that depend mainly on uncontrollable events.

### 2. Success and measurement integrity

Establish:

- Observable evidence of success
- Baseline or an explicit plan to establish it
- Target, threshold, range, or decision condition
- Evaluation period and required persistence
- Outcome measures, leading indicators, and proxies
- Guardrails and countermetrics
- Evidence source, measurement feasibility, and likely attribution limits
- Experience quality signals when the outcome depends on how the interaction feels or unfolds
- Operational quality scenarios for responsiveness, continuity, degradation, recovery, fidelity, reliability, safety, or trust when they shape success

For important quality attributes, prefer scenario-shaped criteria:

> Under [condition], when [event] occurs, the system or process should [behavior], measured by [threshold or evidence].

For human-facing interactions, establish an experience contract:

- What the experience should feel like
- Behaviors that create that experience
- Behaviors that would break it
- Observable quality signals
- Unacceptable experience failures
- Recovery behavior when the ideal experience cannot be maintained

Require mixed evidence when experience quality matters: quantitative performance measures, behavioral observation, user-reported experience, expert or human review, and real-world usage outcomes where feasible.

Challenge completion metrics, unsupported proxies, measures that can be gamed, targets without baselines, and metrics that could improve while the actual outcome worsens. Explicitly ask whether the proposed solution could satisfy its functional specification while still failing the intended outcome.

### 3. Reality and ownership

Establish:

- Current state and relevant evidence
- Prior attempts and lessons
- Constraints and resource envelope
- Dependencies and external conditions
- Decision owner, contributors, and affected stakeholders when relevant
- Incentives, resistance, authority, and accountability

Treat an unavailable baseline or missing evidence as a design input, not an automatic failure. The next step may be to establish reality before selecting a design.

### 4. Causal design

Work backward from the outcome:

**Outcome -> evidence -> necessary conditions -> behavior or system changes -> candidate approaches -> selected design**

Establish:

- Necessary conditions for success
- A plausible theory of change
- Meaningfully different alternatives, including doing nothing, delaying, simplifying, or using a non-technical approach
- The smallest sufficient design
- Why the selected approach is expected to cause the outcome
- Competing explanations and where causality is uncertain

Alternatives must use meaningfully different mechanisms, not cosmetic variants of the same idea.

### 5. Uncertainty, feasibility, and risk

Establish:

- Consequential assumptions and unknowns
- Confidence based on evidence, not conviction
- Impact if each important assumption is wrong
- The uncertainty most likely to change the design or recommendation
- Capacity, skills, money, time, authority, data, and technology feasibility
- Regulatory, ethical, safety, privacy, and stakeholder risks when applicable
- Reversibility and recovery options
- Whether expected value is proportional to effort and risk
- Architecture-shaping assumptions that should be retired before planning or implementation begins

Use inversion, pre-mortems, sensitivity questions, and disconfirming evidence when useful.

When an untested assumption about experience quality, latency, reliability, evaluation integrity, safety, trust, or user behavior would materially constrain the architecture or operating model, set the disposition to **Validate first** and recommend a validation artifact before downstream planning.

### 6. Progress and downstream readiness

Establish:

- Conditions and milestones that represent meaningful progress
- Leading evidence before the final outcome appears
- Review, continue, adjust, pivot, and stop criteria
- Smallest meaningful next step
- Recommended next artifact, such as an experiment design, decision analysis, project plan, habit system, research plan, or implementation design
- What the downstream artifact may assume and what it must still resolve
