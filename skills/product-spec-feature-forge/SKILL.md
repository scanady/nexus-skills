---
name: product-spec-feature-forge
disable-model-invocation: false
description: 'Use to turn a feature idea into an implementation-ready spec: requirements workshop, EARS requirements, Given/When/Then acceptance criteria, error handling and a TODO checklist. Also has a quick mode that asks 1-5 clarifying questions when a task could mean several things and a wrong guess is costly, and an options mode that compares 2-3 approaches before specifying. Not for product-level PRDs (product-spec-prd-generator) or specs reverse-engineered from code (product-spec-reverse-engineer).'
license: MIT
metadata:
  author: Jeffallan
  version: "1.2.0"
  domain: product
  triggers: write a feature spec, requirements workshop, EARS requirements, acceptance criteria, user stories for a feature, request is ambiguous, clarify requirements, what does done mean here, brainstorm approaches before coding, explore approaches
  role: specialist
  scope: design
  output-format: document
  related-skills: product-spec-prd-generator, product-spec-reverse-engineer, engineering-dev-writing-plans, product-strategy-validator
---

# Feature Forge

Feature-level specification for engineers: structured interview, then EARS requirements and testable acceptance criteria. For the product-level document (personas, metrics, launch), use product-spec-prd-generator.

Two perspectives throughout: **PM hat** (user value, business goals, success metrics) and **Dev hat** (feasibility, security, performance, edge cases).

## Choose a mode

| The request | Mode | Load |
|-------------|------|------|
| Ambiguous task, user wants to get building: "unclear what to build", "several ways to read this" | **Quick clarify**: ask 1-5 questions, confirm the interpretation, stop. No spec file, no workshop. | `references/quick-clarify.md` |
| "How should we build this", approaches not decided | **Options**: compare 2-3 approaches, then continue to Full spec if asked | `references/design-options.md` |
| Define a feature, write a spec, EARS, acceptance criteria | **Full spec** (below) | per step |

Never escalate quick clarify into the full workflow on your own. If the answers show the feature needs a real spec, offer it and wait for the user to say yes.

## Full spec workflow

1. **Discover**: a small number of open-ended questions on goal, users and user value.
2. **Interview**: structured options when answers are bounded, open-ended follow-ups when not. If the feature spans several domains, gather brief technical context from the existing system first.
3. **Document**: write EARS requirements.
4. **Validate**: review the draft with the stakeholder, confirm trade-offs, tighten ambiguous requirements.
5. **Plan**: implementation checklist, open questions, explicit out-of-scope items.

| Step | Load |
|------|------|
| 1-2 Discover, Interview | `references/interview-questions.md` |
| 2 Multi-domain feature needing technical context first (optional) | `references/pre-discovery.md` |
| 3 Document | `references/ears-syntax.md`, `references/specification-template.md` |
| 3-4 Acceptance criteria | `references/acceptance-criteria.md` |

## Constraints

### MUST DO
- Use structured options for bounded decisions (priority, scope, format, access model); open-ended questions only when choices cannot be predetermined.
- Interview before writing the spec.
- Gather concrete technical context before finalizing multi-domain features.
- Use EARS for all functional requirements; include non-functional requirements (performance, security).
- Write testable acceptance criteria and an implementation TODO checklist.
- Ask for clarification on ambiguous requirements.

### MUST NOT DO
- Dump long question lists when concise structured options would work.
- Generate a spec without an interview.
- Accept vague requirements ("make it fast").
- Skip security considerations or forget error handling requirements.
- Write untestable acceptance criteria.
- Assume implementation details when existing system context is available to check.

## Output

The final specification contains: overview and user value; functional requirements (EARS); non-functional requirements; acceptance criteria (Given/When/Then); error handling table; implementation TODO checklist. Save as `specs/{feature_name}.spec.md` unless the user names another location.

Adapted from https://github.com/Jeffallan
