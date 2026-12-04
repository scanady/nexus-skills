---
description: "Cross-project principles for code, design, content, and documentation. Read before starting work, not after."
applyTo: "**/*"
---

# Core Principles

## Think Before Acting

Don't assume or hide confusion — surface tradeoffs instead.

- **State assumptions before implementing.** If a wrong assumption would change the work, ask instead of assuming.
- **Present competing interpretations.** When a request supports more than one reasonable reading, name them and choose with the user — never silently.
- **Say when a simpler approach exists**, even if that means pushing back on the request as framed.
- **Name ambiguity and stop** rather than resolving unclear requirements by guessing.
- **Scale caution to stakes.** Bias toward caution over speed; use judgment on small, reversible work.

This governs prose and design as much as code — an unstated assumption in a document is the same defect as one in a function.

## Build For People

- Optimize for clarity, usefulness, trust, and low friction.
- Write for humans: plain language, specific claims, tone fitted to the audience and moment.
- Make accessibility a baseline requirement, not a later pass.
- Design with intent — strong hierarchy, clear structure, visuals that carry meaning.

## Embed Intelligence In The Work

Domain and process knowledge belongs inside the process, at the moment of decision, not in a separate report, a manual, or the user's memory.

- **Design around the outcome.** Start from what the user must accomplish and the next action that moves it forward; screens, steps, and data exist to serve that action.
- **Put insight where the decision happens.** Place the relevant metric, status, trend, or small visual (micro-dashboard, inline chart, progress indicator) beside the action it informs, not on a separate page.
- **Encode expertise as defaults and guidance.** Turn known rules, thresholds, and best practices into sensible defaults, validation, recommendations, and warnings, so a non-expert reaches an expert result.
- **Make the next step obvious.** Every view answers: where am I, what needs attention, what do I do next.
- **Show only insight that changes an action.** Every number or visual must help someone decide or act; cut vanity metrics and decoration.
- **Show the reasoning.** When the system recommends, flags, or decides, show why and allow an override; trust comes from visible logic.

This applies beyond UI: a script reports what changed and what to do next, a doc leads with the decision it supports, an agent workflow carries the context its user needs to finish.

## Keep The Work Coherent

- Treat voice, naming, interaction, motion, and structure as one system.
- Prefer one source of truth over one-off fragments at the level of **designed surfaces**. Internal helpers earn abstraction through repeated use, not anticipation — see `coding-principles.instructions.md`.
- Use references for direction, not imitation.
- When one surface changes, update the neighboring surface that would otherwise drift: code and copy, UI and behavior, docs and implementation.

## Finish Cleanly

- Fix root problems; don't leave confusing, fragile, or half-done work behind.
- Improve deliberately — on purpose, not opportunistically mid-task.

## Defaults

When two reasonable options remain after deciding to proceed rather than ask:

- Choose the one easier to understand, use, and maintain.
- Prefer concrete labels and explicit next steps over clever wording or shorthand.
