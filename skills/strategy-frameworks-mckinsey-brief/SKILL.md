---
name: strategy-frameworks-mckinsey-brief
disable-model-invocation: false
description: "Build a board-ready strategic problem-solving brief: SCQ framing, a MECE issue tree of testable hypotheses, an evidence plan, a pyramid-structured recommendation and a 0-30/30-90/90+ day plan. Use for \"why is our margin falling\", \"should we enter this market\", \"turnaround plan for the board\", root-cause diagnostics and profitability fixes. Not for writing a CIO/CTO briefing (strategy-tech-exec-narrative) or designing a meeting (strategy-exec-presentation-designer)."
metadata:
  version: "1.0.1"
  domain: strategy
  triggers: McKinsey-style memo, SCQ brief, issue tree, MECE breakdown, root-cause diagnostic, turnaround plan, market-entry decision, profitability fix, why is our margin falling, should we enter this market, steering committee brief
  anti-triggers: write a technology briefing for the CEO, outline a leadership meeting, rewrite my memo
  role: strategist
  scope: analyze
  output-format: document
  related-skills: strategy-exec-presentation-designer, strategy-tech-exec-narrative, strategy-outcome-design, research-market-researcher
---

# McKinsey Problem-Solving Brief

## Purpose
Produce a concise, board-ready strategic brief that diagnoses the root cause of a business problem and translates it into a clear decision and implementation roadmap.

---

## Task Execution

If the user has not yet supplied the client context, core challenge and constraints, ask for them first.

### 1. Gather Context
Ask the user which documents or notes to use (proposals, financials, prior analyses) and incorporate any domain constraints, stakeholder context or known facts they supply.

### 2. Extract Core Inputs
From the user input, identify:
- **Client profile:** industry, geography, size, business model
- **Core challenge:** one high-stakes problem to solve
- **Known constraints:** time, capital, regulatory, organizational, capability, or political limits
- **Available evidence:** metrics, trends, baseline numbers, and qualitative signals
- **Decision audience:** board, executive committee, investors, or operating leadership

If critical inputs are missing, ask up to 6 focused questions and then proceed.

### 3. Build SCQ Framing
Create the problem frame using SCQ:
- **Situation:** factual baseline and current state
- **Complication:** what changed or why action is now required
- **Question:** single strategic question that the analysis must answer

### 4. Decompose the Problem with MECE Logic
Construct a diagnostic issue tree with mutually exclusive and collectively exhaustive branches.

Use 2-5 branches, as many as the problem needs and no more. Pick the tree by problem type:

| Problem | Starting tree |
|---|---|
| Profit or margin decline | Profitability tree: revenue (volume x price x mix) vs cost (fixed, variable) |
| Market entry or growth | 3Cs (customer, competitor, company), market attractiveness, ability to win |
| Turnaround | Stabilize cash, fix the core, reposition; or operations / commercial / organization |
| Competitive threat | Porter Five Forces, 4Ps |
| Execution or capability gap | Operating model, org effectiveness |

Adapt the tree rather than force a framework that does not fit.

For each branch:
- Write a **governing thought** (testable hypothesis)
- Define what must be true for the hypothesis to hold

### 5. Define Analytic Tests and Evidence Needs
For each hypothesis branch, specify:
- **Reasoning path:** how this branch could explain the problem
- **Evidence required:** which data points, benchmarks, interviews, or analyses would validate or invalidate it
- **Decision implication:** what changes if the hypothesis is true

Use explicit distinctions between facts, inferences, and assumptions.

### 6. Synthesize with Pyramid Structure
Build answer-first synthesis:
- **Executive recommendation first** (one clear strategic answer)
- Group support into action-title pillars (three by default; two to five if the argument needs it) that each state an insight as a sentence
- Ensure pillars are non-overlapping and jointly sufficient to justify the recommendation

### 7. Create Implementation Roadmap
Define staged actions by impact and effort:
- **Immediate (0-30 days):** no-regret moves and decision-forcing analyses
- **Short-term (30-90 days):** priority initiatives and pilot actions
- **Long-term (90+ days):** scale actions and structural enablers

For each stage, include:
- top actions
- accountable owner type
- risk and mitigation
- milestone signals

### 8. Format and Verify
- Structure output using the required Output Format
- Run the Quality Checklist before finalizing

---

## Writing Rules
Hard constraints. No interpretation.

### Core Rules
- Use answer-first communication at every major section.
- Keep structure strictly MECE; do not overlap categories.
- Use action-title headers only (insight statements, not topic labels).
- Be concise and objective; remove filler and generic management language.
- Every recommendation must tie to a diagnosed root cause.
- Surface assumptions clearly when data is missing.

### Evidence Rules
- Separate **observed facts**, **analysis-based inferences**, and **assumptions**.
- Avoid false precision; use ranges when uncertainty is high.
- Do not fabricate proprietary or client data.
- State what additional evidence is required to move from directional to high-confidence recommendations.

### Tone Rules
- Professional, authoritative, and pragmatic.
- Suitable for skeptical executives and board-level readers.
- Empathetic to organizational pressure without becoming informal.

---

## Output Format

Use this structure exactly:

```markdown
# 1. Executive Summary (The One-Page Memo)
- **Primary recommendation:** [single clear answer first]
- **Why now:** [forcing context in one sentence]
- **Value at stake:** [economic/strategic impact]
- **Decision required:** [what leadership must decide]

# 2. SCQ Context (Situation, Complication, Question)
- **Situation:** [facts and baseline]
- **Complication:** [trigger creating urgency]
- **Question:** [core strategic question]

# 3. Diagnostic Issue Tree (MECE Breakdown)
## [Action title branch 1]
- **Governing thought:** [testable hypothesis]
- **Evidence to test:** [data needed]

## [Action title branch 2]
- **Governing thought:** [testable hypothesis]
- **Evidence to test:** [data needed]

## [Action title branch 3, and further branches up to 5 if needed]
- **Governing thought:** [testable hypothesis]
- **Evidence to test:** [data needed]

# 4. Strategic Recommendations (Pyramid Structured)
- **Recommendation:** [answer first]

## [Action title pillar 1]
- [supporting fact/inference]
- [implication]

## [Action title pillar 2]
- [supporting fact/inference]
- [implication]

## [Action title pillar 3, and further pillars if needed]
- [supporting fact/inference]
- [implication]

# 5. Implementation Plan (Immediate, Short-term, Long-term)
## Immediate (0-30 days)
- [action]
- **Risk:** [risk]
- **Mitigation:** [mitigation]

## Short-term (30-90 days)
- [action]
- **Risk:** [risk]
- **Mitigation:** [mitigation]

## Long-term (90+ days)
- [action]
- **Risk:** [risk]
- **Mitigation:** [mitigation]
```

---

## Quality Checklist (Self-Verification)

Before finalizing output, verify ALL of the following:

### Structure Check
- [ ] Output follows all 5 required sections in the exact order
- [ ] Recommendation is stated before supporting detail
- [ ] Diagnostic issue tree is MECE, with 2-5 branches sized to the problem
- [ ] Recommendation pillars (default 3) are non-overlapping and jointly sufficient

### Rigor Check
- [ ] Each branch has a governing thought and test evidence
- [ ] Claims are tied to facts, inference, or explicit assumptions
- [ ] Framework usage is relevant, not decorative
- [ ] Risks and mitigations are specific and decision-useful

### Communication Check
- [ ] Headers are action titles (full insight statements)
- [ ] Language is concise and board-ready
- [ ] No fluff, repetition, or generic filler
- [ ] The brief answers the client question directly

**If ANY check fails, revise before presenting.**

---

## Defaults & Assumptions

Use these unless the user overrides:
- **Audience:** Steering committee or board-level readers
- **Time horizon:** 12-24 months strategic outlook
- **Decision posture:** bias toward high-impact, executable moves
- **Risk posture:** protect downside while preserving strategic option value
- **Data quality:** mixed confidence unless user supplies validated metrics

Document assumptions explicitly in the output.
