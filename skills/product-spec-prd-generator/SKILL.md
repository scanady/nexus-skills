---
name: product-spec-prd-generator
disable-model-invocation: true
description: 'Use when the user wants a product requirements document (PRD) written from a rough idea: asks clarifying questions, then writes a structured Markdown PRD ready for AI coding assistants or stakeholders. Scales from a one-page brief to a full 23-section PRD. Not for documenting existing code (product-spec-reverse-engineer) or feature-level EARS specs (product-spec-feature-forge).'
license: MIT
metadata:
  version: "1.1.0"
  domain: product
  triggers: write a PRD, product requirements document, PRD for an AI coding assistant, one-page PRD, agile epic, feature brief, turn this idea into requirements
  role: specialist
  scope: specification
  output-format: document
  related-skills: product-spec-feature-forge, product-strategy-validator, product-discovery-spec-toolkit, product-spec-reverse-engineer
---

# PRD Generator

Turn a rough product idea into a Markdown PRD through targeted discovery questions. Product-level document: problem, personas, metrics, scope, requirements, launch. For an engineer-facing feature spec in EARS, use product-spec-feature-forge.

## Reference loading

| Step | Load |
|------|------|
| 1 Scope the document | the tier table below; `references/prd_short_forms.md` for any tier except Full |
| 7 Generate (Full tier) | `references/prd_template.md` |

## Choose the scope tier

Ask the user, or infer from the idea, then state the choice.

| Scope | Template |
|---|---|
| New product from scratch, or work needing every section (API, data model, launch) | **Full PRD**: all 23 sections of `references/prd_template.md` |
| Major feature, 6+ weeks, cross-functional alignment | Standard PRD (`references/prd_short_forms.md`) |
| Mid-size feature, 2-5 weeks | One-Page PRD (`references/prd_short_forms.md`) |
| Sprint delivery | Agile Epic (`references/prd_short_forms.md`) |
| Exploration before a PRD | Feature Brief (`references/prd_short_forms.md`) |

Do not write 23 sections for a one-week feature. For the Full tier, fill every applicable section and write "N/A - [reason]" instead of leaving it blank.

## Workflow

### 1. Scope the document
Pick the tier. If the user did not give a product idea, ask for it and wait.

### 2. Analyze the input
Extract what is given: product name, core problem, target users, key capabilities, technical constraints, success criteria, competitive context, scope signals. Note what is missing; that drives step 5.

### 3. Problem framing gate
Can you state the product as the Universal Idea Model?

> "An [object] for [class of users] that [does something] in order to [achieve a goal]. Users benefit by [getting something back] when [they are in a specific situation]."

If not, the first questions must resolve who, what and why, not how or which features. A PRD written before the problem is understood is fiction.

### 4. Reflect and confirm
Before asking questions, play back your understanding (product, problem, user, core value, the Universal Idea Model sentence) and ask whether it is right. Wait for confirmation or correction.

### 5. Ask clarifying questions
Ask the user directly. At most 8 questions in total, in batches of 2-4, questions 1-3 first; stop when you have enough. Never ask what is already answered.

| # | Question | Skip if |
|---|----------|---------|
| 1 | Who is the primary user: role, technical level, biggest frustration today? | Persona with role, context and pain is explicit |
| 2 | What does the user do today without this product? | Current workaround is described |
| 3 | Which 3-5 capabilities must exist for v1 to be useful? | Must-haves are listed with rationale |
| 4 | Main competitors or alternatives, and the difference users care about? | Differentiator is stated |
| 5 | What does success look like 90 days after launch, and what is the one number? | Metrics are stated |
| 6 | What should explicitly not be in v1? | Out of scope is stated |
| 7 | Required integrations, platforms, or architectural constraints? | Constraints are specified |
| 8 | Known risks, deadlines, budget, or compliance requirements? | Stated |

### 6. Discovery synthesis (confirm before drafting)
Present: Universal Idea Model, core problem, primary user, North Star Metric, failure threshold (what triggers a pivot), P0 capabilities, out of scope, 3-5 key assumptions, top 2-3 risks. Ask for corrections. Do not draft until the user confirms.

### 7. Generate the PRD
Follow the chosen template. Requirements:
1. Every feature has a user story ("As a [persona], I want [action] so that [outcome]"); the outcome clause matters most.
2. Every feature has binary, testable acceptance criteria (checkboxes). If QA could not write a test case from it, rewrite it.
3. MoSCoW priority with a stated rationale per tier; not everything is Must-have.
4. One North Star Metric, plus leading and lagging metrics, plus a failure threshold.
5. Explicit out-of-scope section and 3-7 named assumptions.
6. Specific numbers ("loads in under 2s"), not vague terms.
7. State what users need, not how the UI or code does it. Technical architecture describes components, data flow and boundaries, not frameworks.
8. Never invent requirements the user did not give; log them as open questions with owners.
9. In the Full tier, "Implementation Notes for AI" is mandatory.
10. Data models include field types, constraints, relationships; API specs include request/response examples with placeholder sample data.

Defaults unless the user says otherwise: version 1.0, status Draft, author "PRD Generator", at most 3 personas, REST APIs, MoSCoW split roughly 30-40% Must, 30-40% Should, 15-20% Could. List any applied default in the Assumptions section.

### 8. Quality gate (before saving)
Fix any failure.

- An engineer could estimate effort without asking questions.
- A designer could start wireframing from the stories.
- A stakeholder could explain purpose and scope back.
- Success is defined without post-launch data.
- Out of scope would surprise no stakeholder.
- None of: prescribed UI details, generic personas ("users who want productivity"), unmeasurable metrics, features without acceptance criteria, unstated assumptions, a missing risk section (top 3-5 risks with likelihood, impact, mitigation).

### 9. Save
Create `./prd_outputs/<project-slug>/` and write `<project_slug>_PRD.md`. Make the slug lowercase letters, digits and hyphens or underscores only; strip path separators and other characters from the product name.

### 10. Confirm
Report: the full path, the Universal Idea Model sentence, the North Star Metric, Must-have count versus total features, and open questions still needing decisions.

## Format
Markdown headers (# title, ## sections, ### subsections); tables for metrics, data models, API specs, risks and open questions; code blocks for JSON; checkboxes for acceptance criteria; bold key terms on first use. PRDs written without engineering or design input often contain impossible requirements; recommend review by both.
