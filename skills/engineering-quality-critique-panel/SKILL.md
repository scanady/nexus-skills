---
name: engineering-quality-critique-panel
disable-model-invocation: true
description: "Review completed work with report-only output in one of two modes: a panel of independent judge agents that debate disagreements and reach a consensus verdict, or a single-reviewer light mode for a quick pre-merge review (also the fallback when sub-agents are unavailable). Use when asked to 'critique my work', 'run a multi-perspective review', 'get a second opinion on these changes', 'request a code review before merging', or 'score my implementation before I ship'."
license: MIT
metadata:
  version: "1.1.0"
  domain: engineering
  triggers: review my code from multiple angles, run a debate review, spin up a judge panel, evaluate implementation quality, find weaknesses in my changes, adversarial review of my work, decide if this is ready to ship, request a code review, review before merge, review this diff against the requirements
  anti-triggers: quick review of one function, fix this, apply the feedback, address PR comments
  role: reviewer
  scope: review
  output-format: report
  related-skills: engineering-quality-receiving-review, engineering-arch-design-reviewer, engineering-quality-code-simplifier
---

# Critique Panel

Review finished work and report. Never edit the work.

Two modes:

- **Panel**: several independent judge agents each review through one lens, then reconcile conflicts into one verdict.
- **Light**: one reviewer, one pass, filled template. Use it for a pre-merge or after-a-task check, and as the fallback when sub-agents are unavailable.

This skill is the review engine. To act on feedback you received, use engineering-quality-receiving-review. For a structural design review of a codebase, use engineering-arch-design-reviewer.

## When to Use

- User asks for a critique, second opinion, or review of completed work
- A quality gate is needed before shipping or merging (light mode by default)
- A single pass feels too narrow and one perspective could miss failure modes (panel mode)

## When NOT to Use

- Work is mid-flight and still changing: review finished units, not moving targets
- User wants fixes applied: this skill reports; route fixes afterwards
- Trivial change where a quick read suffices

## Choosing the Mode

| Situation | Mode |
|---|---|
| After a task, before a merge, quick check, "request a review" | Light |
| High-stakes change, user asked for multiple perspectives or a debate | Panel |
| Panel wanted but no sub-agents available | Light, with the fallback note below |

When to request a review: after finishing a major feature or task, before merging, when stuck (fresh perspective), before a refactor (baseline), after fixing a complex bug.

## Workflow

### 1. Scope the review

Pin down what gets judged before spawning anyone.

- Arguments given: treat as the target (files, commit range, feature, conversation slice)
- No arguments: use recent changes and conversation context
- Unclear: ask once: "What should I review: recent changes, a specific feature, or the whole session?"

Capture: original request or requirements, files touched, approach taken, stated constraints, and the git range (`{BASE_SHA}..{HEAD_SHA}`) when reviewing commits. Echo a 3-line scope summary and proceed.

### 2a. Light mode

Load `references/light-review.md`. Fill its placeholders, then spawn one reviewer sub-agent with the filled prompt. If sub-agents are unavailable, run the prompt yourself as a fresh pass: read the requirements first, then the diff, and write the report. Go to step 5, using the template's Assessment as the verdict.

### 2b. Panel mode

Load `references/judge-prompts.md`. Default panel for code work, three judges with one lens each:

| Judge | Lens | Verdict output |
|-------|------|----------------|
| Requirements Validator | Does the work match what was asked? | coverage map, gaps, scope creep |
| Solution Architect | Is the approach sound? | strengths/weaknesses, alternatives, patterns/anti-patterns |
| Code Quality Reviewer | Is the code clean and correct? | issues by severity, refactors, complexity hot spots |

Non-code work (docs, plans, designs, decisions): swap lenses to fit (Audience Fit, Logical Soundness, Clarity). Keep the panel at 2-4 judges.

### 3. Run judges independently (panel)

Spawn each judge as its own sub-agent with the context block and its lens prompt from the reference. Judges must not see each other's verdicts. Require evidence: a finding without a location or example is dropped.

**No sub-agents available:** do not simulate independence. Run light mode instead, state in the report that judges were not independent, and optionally add one extra written pass per remaining lens, each started from the requirements again without rereading earlier findings.

### 4. Reconcile and debate (panel)

- Map consensus (all agree) vs conflict (disagree)
- Debate only real conflicts: feed the opposing positions back to the relevant judges and ask each to defend or concede
- Resolve to the better-supported position; if neither wins, record "reasonable disagreement" and do not fake a resolution

### 5. Report

Deduplicate overlapping findings, keep the strongest evidence, order by severity. Panel verdict and score follow the rules in `references/judge-prompts.md`.

```markdown
# Critique Report

## Verdict: Ship / Fix-first / Rework
Overall: X/10 (mean of judge scores; panel mode only)

## Judge scorecard (panel mode)
| Judge | Score | Headline |
|-------|-------|----------|

## Strengths
- [claim] — evidence: file:line

## Findings (by severity)
### Critical
- [issue] — where: file:line — impact — recommended action
### High / Medium / Low
- ...

## Consensus (panel mode)
- points all judges agreed on

## Open disagreements (panel mode)
- [topic] — position A vs B — status: unresolved, reader decides

## Action items
- Must / Should / Could — each a concrete next step
```

Light mode maps its template to this report: Critical / Important / Minor become Critical / High+Medium / Low, and "Ready to merge? Yes / With fixes / No" becomes Ship / Fix-first / Rework.

## Constraints

### MUST DO
- Keep panel judges independent during the first pass
- Require `file:line` evidence or a concrete example for every finding
- Debate genuine conflicts before writing the report
- Preserve unresolved disagreements instead of manufacturing consensus
- Stay report-only: recommend, never edit

### MUST NOT DO
- Do not apply fixes or modify the reviewed work
- Do not let one judge's opinion leak into another's independent pass
- Do not average away a strong minority finding
- Do not skip a review because the change seems simple
- Do not pad the report with generic praise: every line carries evidence or a decision

## Output Checklist
1. Mode chosen and scope confirmed
2. Light: template filled, one pass. Panel: lenses fit the work, judges independent with self-verification
3. Conflicts debated and resolved or flagged (panel)
4. Single prioritized report with severity-ranked findings and a clear verdict
