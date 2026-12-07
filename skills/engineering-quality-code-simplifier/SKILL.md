---
name: engineering-quality-code-simplifier
disable-model-invocation: false
description: "Simplify recently changed code for clarity without changing behavior: flatten nesting, inline single-use pass-throughs, clarify names, remove obvious comments, then verify with the project's tests or typecheck. Works in any language and follows the project's own style. Use when asked to 'simplify this code', 'clean up what I just wrote', 'tidy my diff', or 'make this more readable'. Not for design review, rewrites, or legacy migration."
license: MIT
metadata:
  version: "1.1.0"
  domain: engineering
  triggers: simplify this code, clean up what I just wrote, tidy my diff before I push, make this more readable, flatten this nesting, fix these nested ternaries, break up this long function
  anti-triggers: design review, are my modules too shallow, rewrite this, legacy migration, add a feature
  role: engineer
  scope: implementation
  output-format: code
  related-skills: engineering-arch-design-reviewer, engineering-quality-tdd, engineering-arch-legacy-modernizer
---

# Code Simplifier

Make recently changed code clearer while keeping its behavior exactly the same. Any language.

## Scope

Default to the user's recent changes: `git diff` (staged and unstaged), the files the user names, or code touched in this session. Widen scope only when the user says so.

## Style

Follow the project's own lint, format, and standards files (for example an editorconfig, linter config, or contributor guide). If there are none, match the surrounding code. Do not impose a language-specific style of your own.

## Workflow

1. **Scope** the change set as above.
2. **Baseline.** Run the project's tests and typecheck or build first, scoped to the touched code if possible. If none exist, limit changes to renames and nesting reduction, and say so.
3. **Simplify**, smallest edits first:
   - Reduce nesting (early returns, guard clauses)
   - Replace nested ternaries with if/else or switch
   - Inline a "redundant" abstraction only if it is a single-use pass-through that adds no meaning
   - Clarify names; consolidate duplicated logic within the changed code
   - Remove comments that restate the code
4. **Verify.** Re-run the same tests and typecheck or build. If anything fails, revert that edit. Do not change a test to make it pass.
5. **Report** only changes that affect understanding, in a few lines, and note what was and was not verified.

## Guardrails

- Behavior must not change: no new error propagation style, no altered side effects or ordering.
- Clarity over brevity. Do not trade readability for fewer lines.
- Keep abstractions that organize the code; do not combine unrelated concerns into one function.
- Leave structural or design problems for engineering-arch-design-reviewer.
