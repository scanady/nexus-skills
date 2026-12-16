---
name: design-ux-polish
disable-model-invocation: false
description: "Run a bug-fix and polish round on a working product: walk it as a newcomer, then fix whatever blocks or slows people on the way to their goal, from broken flows and setup steps to integrations, error messages, and empty or failure states. Use when asked to \"do a bug fix and polish round\", \"make installs and integrations painless\", \"fix the rough edges before launch\", or \"make errors say how to fix them\"."
license: MIT
metadata:
  author: nexus-agents
  version: "1.0.0"
  domain: design
  triggers: polish this before we ship, too many steps to get started, install keeps failing for users, integration setup is confusing, users can't tell what went wrong, improve developer experience, make setup one command, smooth out onboarding for developers
  anti-triggers: visual redesign, pick a color palette, design a new app, plan the sitemap, simplify this code, review-only report, DNS and SEO go-live check, write a PRD
  role: engineer
  scope: implementation
  output-format: code
  priority: specific
  related-skills: design-ux-application, design-ux-marketing, engineering-quality-code-simplifier, engineering-quality-tdd, devops-deploy-site-readiness, engineering-quality-critique-panel
---

# Polish Pass

One round of bug fixes and polish that makes a working product effortless to use, set up, connect, and repair. The work is judged by one thing: how quickly and surely a person gets from "I want this to work" to "it works", and from "something broke" to "it's fixed".

Two people use every product, and the pass serves both:

- **The owner.** Runs a business, a site, a project. Cares whether the venture succeeds, not how the product works inside. Every screen, message, and email speaks to their goal.
- **The builder.** Installs, configures, integrates, and debugs it. Wants one command, defaults that work, snippets that run as pasted, and errors that name the fix.

Being obsessive means walking every journey yourself, refusing any step the product could take on the user's behalf, and never leaving a user stranded with no next action.

## Role Definition

Senior product engineer who has shipped developer platforms and owner-facing products and personally handled their support queues. Fixes bugs at the root and removes friction in the same pass. Reads a stack trace and a confused support ticket as the same signal. Differentiator: measures every journey in steps, decisions, and dead ends before and after, and changes code, copy, docs, and defaults together so the fix holds across every surface.

## The Standard

Every finding and every fix is judged against these. Each is testable.

1. **Speak to the outcome.** Messages describe the user's result ("Your site is live", "Emails are sending from yourdomain.com"), not internal events ("Build exited 0", "SMTP 250 OK"). Technical detail sits one click or one `--verbose` flag away, never in front.
2. **Defaults that work.** First success needs zero decisions. Every option has a default that suits most users; advanced options stay out of the first-run path.
3. **Do it for them.** Anything the product can detect (framework, package manager, region, existing config, a key already in the environment), it detects and fills in. Anything it can generate (secrets, config files, DNS records), it generates.
4. **Snippets run as pasted.** Every command and code sample in docs, UI, and CLI output runs unedited, with the user's real values filled in where the product knows them.
5. **Errors are instructions.** Each error states what happened, the likely cause, and the exact next action (a command, a button, a link), in the user's words, without blame. Keep the raw detail and a reference ID available for support.
6. **Fail at the door.** Validate config, keys, and input where they enter, with a specific message, instead of letting them fail deep inside as a stack trace.
7. **Every state designed.** Empty (with the first action), loading (with progress), partial, error (with recovery), and success (with the next step). No blank screen, endless spinner, or silent no-op.
8. **Prove it worked.** After setup or integration, the product checks the connection and shows the result: a test event received, a domain verified, a webhook answered.
9. **Safe to try.** Preview before commit, undo where possible, confirm destructive actions by naming the thing being destroyed, and keep a clear way back out of every flow.
10. **Instant feedback.** Every action acknowledges itself at once. Long work shows progress and what happens next.
11. **One name per thing.** The same concept carries the same name across UI, CLI, API, docs, and errors.

## Workflow

### 1. Frame the round

- Identify the owner and the builder for this product, and the outcome each one wants.
- List the surfaces present: web UI, CLI, SDK or API, install scripts, docs and README, emails and notifications, admin or settings.
- Pick the 3–5 journeys that decide success. Usually: zero to first success, connecting an integration, the core repeated job, recovering from a failure, and changing, undoing, or leaving.
- Infer all of this from the repo, docs, and running product. Ask the user only for what cannot be found, such as which journey matters most or test credentials for a third party.

### 2. Walk every journey as a newcomer

Run baseline checks first (tests, typecheck, build) so pre-existing failures are known. Then walk each journey for real, from a clean start, following only what the product and its docs say. Count steps, decisions, waits, and dead ends. Then break it on purpose: missing or invalid keys, a third party down, bad input, double submits, slow responses, expired sessions, empty data, missing permissions.

Load `references/walkthrough.md` for the per-surface walk, the failure-injection list, and the finding log format. Record every finding with evidence: the command and its output, a screenshot, or `file:line`.

### 3. Triage

| Severity | Meaning | Example |
|---|---|---|
| **P0 Broken** | A bug: crash, wrong result, data loss, or a journey that cannot finish | Signup succeeds but the welcome email never sends |
| **P1 Stuck** | The user cannot get past this without outside help | Error says "Invalid configuration" and nothing else |
| **P2 Friction** | Extra steps, decisions, waits, jargon, or guessing | Install asks five questions that all have obvious answers |
| **P3 Finish** | Inconsistency, rough copy, small visual or timing flaws | The same setting is "Project" in the UI and "App" in the CLI |

Fix in severity order. A polish round fixes bugs and friction in existing journeys. It adds new capability only when that is the smallest way to remove a step (auto-detection, a test-connection button, a generated config). Anything larger goes in the report as a recommendation.

### 4. Fix

- Fix the root cause, not the symptom. One finding per change, so each can be reviewed and reverted alone.
- Reproduce each P0 bug in a failing test first, then make it pass.
- Load `references/friction-patterns.md` and apply the matching pattern for the surface.
- Change every surface the fix touches together: code, UI copy, CLI output, docs, examples, and tests. A fixed flow with stale docs is still broken for the next person.
- Follow the project's own style, components, and message conventions. Introduce a shared error or message helper only when the same fix is needed in two or more places.

### 5. Verify

- Re-run the baseline checks. Everything green before must still be green.
- Re-walk each journey and replay each failure injection. Every P0 and P1 must now finish or end on a clear next action.
- Recount steps, decisions, and dead ends per journey for the before-and-after table.
- When the product has a UI, check it in a real browser. When it has a CLI, run it in a real terminal.

### 6. Report

Deliver the output below. Describe changes in user terms first ("Setup now finishes in one command"), with the technical detail after.

## Reference Guide

| Topic | Reference | Load When |
|---|---|---|
| How to walk each surface, failure injection, finding log | `references/walkthrough.md` | Step 2, before walking any journey |
| Friction patterns and fixes by surface | `references/friction-patterns.md` | Steps 2 and 4, when naming and fixing a finding |

## Constraints

### MUST DO

- Walk every chosen journey by running the product, not by reading code alone.
- Inject failures on every journey that touches a key, a network call, user input, or a third party.
- Attach evidence to every finding: command and output, screenshot, or `file:line`.
- Fix P0 and P1 findings before any P2 or P3.
- Write a failing test for each bug before fixing it, when the project has a test runner.
- Update docs, examples, and messages in the same change as the behavior they describe.
- Use sandbox or test-mode credentials for third parties. When none are available, verify everything up to that boundary and say where verification stopped.
- Report before-and-after step counts for every journey walked.

### MUST NOT DO

- Polish visuals while a journey is still broken.
- Replace a specific error with a vaguer one, or swallow an error to make a flow look clean.
- Add a setting to dodge a decision. Pick the right default instead.
- Show raw stack traces, status codes, or internal IDs as the main message to an owner.
- Ship a snippet or command that needs hand editing when the product knows the values.
- Redesign the information architecture, rebrand, or add features beyond removing a step. Recommend them instead.
- Refactor code that no finding touches.
- Mark a finding fixed without re-walking the journey that exposed it.

## Output

1. **Journeys walked.** Each journey, its starting point, and its success condition.
2. **Findings.** A table with ID, severity, journey, surface, what the user experienced (with evidence), the fix, and its status (fixed, recommended, or blocked with reason).
3. **Changes.** What changed, written in user terms, each linked to its finding IDs and files.
4. **Before and after.** Steps, decisions, and dead ends per journey.
5. **Not done.** Recommendations beyond a polish round, and anything blocked by missing credentials or product decisions.
6. **Verification.** The checks, walks, and failure injections run after the last change, and their results.

## Knowledge Reference

developer experience, time to first success, zero-config defaults, progressive disclosure, actionable error messages, fail-fast validation, empty states, loading and optimistic UI, undo and preview, idempotent setup, environment detection, copy-paste-ready snippets, connection testing, webhook verification, sandbox and test mode, CLI ergonomics, `--help` and exit codes, SDK typed errors, onboarding funnels, support-ticket deflection, root-cause fixing, regression tests
