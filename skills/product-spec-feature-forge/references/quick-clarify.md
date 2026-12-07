# Quick Clarify Mode

A lightweight intake gate. Use it when a request has several plausible readings or a missing key detail and a wrong guess is costly. It ends with a confirmed interpretation, not a spec. Do not start the full workshop, write a spec file, or produce an implementation checklist in this mode.

## Is it underspecified?

After a quick look at how you would do the work, treat the request as underspecified if any dimension stays unclear:

| Dimension | Question it answers |
|-----------|---------------------|
| Objective | What changes and what stays the same? |
| Done | Acceptance criteria, examples, edge cases? |
| Scope | Which files, components, users are in or out? |
| Constraints | Compatibility, performance, style, dependencies, deadline? |
| Environment | Language and runtime versions, OS, build and test runner? |
| Safety | Migration, rollout and rollback, blast radius? |

Do not ask what a quick low-risk read (config, existing patterns, docs) can answer. If the request is clear, or a wrong guess is cheap and instantly reversible, skip this mode and proceed.

## Ask must-haves only

Ask 1-5 questions in the first pass, chosen to cut off whole branches of wrong work.

- Short, numbered, scannable. No paragraphs.
- Multiple choice where possible, with the recommended default in bold.
- Offer a fast path: replying `defaults` accepts every recommended choice.
- Include a "not sure, use default" option.
- Separate "need to know" from "nice to know" when it lowers friction.
- Let the user answer compactly (`1b 2a`), then restate the choices in plain words.

```text
1) Scope?
   a) **Minimal change (default)**
   b) Refactor the surrounding area too
   c) Not sure, use default
2) Compatibility target?
   a) **Current project defaults (default)**
   b) Also support older versions: <specify>

Reply: defaults  (or e.g. 1a 2b)
```

## Pause, then confirm

- Until the must-have answers arrive, do not run commands, edit files, or write a detailed plan that depends on the unknowns. A clearly labelled low-risk read is fine.
- If the user says to proceed without answers, list the assumptions as a short numbered list and get confirmation.
- If the user cannot be asked (autonomous or non-interactive session), list the assumptions, proceed on the smallest reversible interpretation, and flag the assumptions in the result.
- Once answered, restate the requirement in 1-3 sentences, including key constraints and what done looks like, then start the work.
