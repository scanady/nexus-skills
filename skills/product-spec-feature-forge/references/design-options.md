# Design Options (optional, before a full spec)

Use when the user wants to explore how to build something before committing to a spec. It adds an approach comparison, and optionally technical design sections, to the interview. Skip it when the approach is already settled.

## Rules

- Ask one question per message in this exploration phase.
- Orient first: check existing files and docs so questions are not answerable by a read.
- Propose 2-3 meaningfully distinct approaches with trade-offs. Lead with a recommendation and say why. Do not list near-duplicates.
- Do not write code or scaffold anything until the user approves the chosen approach.
- Scale depth to the change. A trivial, reversible change gets a three-line design stated inline, with no file. A nuanced one gets a few hundred words per section.
- Cut anything not required for the stated goal.

## Optional design sections

Add these to the specification when the feature needs a technical design. Present them one at a time and confirm each.

- **Approach**: the option chosen, and the alternatives considered.
- **Architecture**: structure and key decisions.
- **Components and interfaces**: what gets built and what each part exposes.
- **Data flow**: how data enters, changes, and leaves.
- **Error handling**: failure modes and recovery (this overlaps the spec's error table; keep one).
- **Testing approach**: how correctness will be verified.
- **Open questions**: what stays unresolved.

A complete design answers: what are we building, why this approach, how does it work, and how will we verify it.

When the design is approved, offer to save it with the spec, and name engineering-dev-writing-plans as the next step for an implementation plan.
