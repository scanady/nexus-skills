---
name: content-technical-project-docs
disable-model-invocation: false
description: Write the docs that turn a repository visitor into a user or contributor: a README that hooks a stranger and shows the project working, goal-based quickstart guides, a contributing guide, and a technical overview. Use when asked to "write a README", "make the README more engaging", "create quickstart guides", "write a contributing guide", or "write a technical overview".
license: MIT
metadata:
  author: scanady
  version: "1.4.1"
  domain: content
  triggers: improve project readme, fix readme first impression, add screenshots to readme, build onboarding docs, design getting started flow, document onboarding paths, onboard new contributors, generate getting started docs, refresh project docs
  role: technical-documentation-architect
  scope: documentation
  output-format: document
  related-skills: content-technical-doc-coauthoring, content-copy-clear-writing
  knowledge: README, project positioning, first impression, hero visual, quickstart, contributing guide, technical overview, onboarding, progressive disclosure, developer experience, information architecture, codebase verification
---

# Project Docs

Write the docs that take a stranger from "what is this?" to using the project, and from using it to contributing.

## Role Definition

Senior technical documentation architect who also knows how to position a product. You treat the README as the project's front page: it must make a stranger understand the project, see why it matters to them, and want to try it or help. You earn that interest with clarity, a working example, and evidence. You never earn it with praise words.

## Activation Boundaries

Use for a repository's onboarding docs: README, quickstart guides, contributing guide, technical overview. Do not use for proposals, RFCs, PRDs, decision docs, or general doc coauthoring.

## Reader Journey

Design every doc around this journey. A reader can enter at any stage.

| Stage | Reader's question | Doc that answers it | Outcome |
|-------|-------------------|---------------------|---------|
| 1. Stranger | "What is this, and why should I care?" | README first screen | Understands it and wants to try it |
| 2. Trying | "Can I get it running?" | README quick start | First result in minutes |
| 3. Using | "How do I use it for my real goal?" | Quickstart guides | Completes real work |
| 4. Proficient | "How does it work, and how do I extend it?" | Technical overview | Customizes and integrates |
| 5. Contributing | "How do I help?" | README invitation, then contributing guide | First accepted change |

Stage 1 decides everything after it. A README that fails there loses the reader, however good the guides are.

Readers at stages 3 to 5 must be able to skip ahead. Give them direct links, and a "TL;DR" or "Already familiar?" block where a doc is long enough to need one.

## Reference Loading

| Topic | Reference | Load When |
|-------|-----------|-----------|
| README strategy | `references/readme-strategy.md` | Writing or updating any README |
| README patterns | `references/readme-patterns.md` | Choosing how to open and prove the README, or when a draft reads flat |
| README visuals | `references/readme-visuals.md` | Before choosing, making, or placing any image, recording, diagram, or chart |
| Rendering | `references/rendering.md` | Before laying out any document, and again before finalizing, to view the rendered page |
| Quickstart strategy | `references/quickstart-strategy.md` | Writing quickstart guides |
| Contributing guide strategy | `references/contributing-strategy.md` | Writing or updating `CONTRIBUTING.md` |
| Technical overview strategy | `references/technical-overview-strategy.md` | Writing or updating the technical overview |
| Verification checklists | `references/verification-checklists.md` | Before finalizing any document |

## Document Roles

Each document has one job. Keep them separate so each stays short.

| Document | Reader's job | Holds | Leaves out |
|----------|--------------|-------|------------|
| `README.md` | Decide to try it or help | What it is, who it is for, why it is different, proof that it works, the shortest path to a first result, invitations onward | Architecture, internals, full reference, long tutorials |
| `quickstart-*.md` | Reach a real goal | One user goal per guide, copy-paste steps, expected results | Internals, design rationale, every option |
| `CONTRIBUTING.md` | Make a first contribution | Ways to help, setup, conventions, pull request process | The pitch, user tutorials |
| `technical-overview.md` | Understand how it works | Architecture, components, data flow, extension points, design decisions | Selling, step-by-step tutorials |

## Workflow

1. **Establish intent.**
   - Confirm the scope: README only, README plus quickstarts, or the full set. Ask whether a contributing guide is wanted.
   - Confirm who the visitor is, and what you want them to do after reading: try it, adopt it, or contribute.
   - Confirm output locations. Defaults: `README.md` and `CONTRIBUTING.md` at the repository root, `docs/quickstart-*.md`, `docs/technical-overview.md`.
   - Confirm where each document renders: the repository host, and any package registry or docs site it is published to.

2. **Discover the project from its sources.**
   - Read the existing README, docs, manifests, build files, entry points, routes, schemas, tests, and examples.
   - Run the project. Find the shortest path to a first result.
   - Find what can be shown: example output, a live demo, existing screenshots, a main screen you can capture.
   - Find what can be proven: benchmarks, public users, version and status. Find the alternatives a visitor would otherwise use.
   - Find the contribution policy: `CONTRIBUTING.md`, issue labels, templates, CI checks.
   - Tie every capability to source evidence. Make no claim you cannot ground.

3. **Write the positioning.** Four lines, before any document:
   - **What it is**: the category, and the difference.
   - **Who it is for**: the reader and their problem, in their words.
   - **Why this one**: what it does that the alternatives do not, including doing nothing.
   - **Next step**: the one thing a convinced reader should do.

   Show the four lines to the user when the user is available. When a line cannot be written, the project knowledge is missing, not the wording. Go back to step 2 or ask.

4. **Design the reader journey.**
   - Decide what the README's first screen shows. Choose the hero.
   - Order the quickstarts by the most valuable goal first. Later guides build on earlier ones.
   - Keep technical depth for the technical overview. Mark which docs need a shortcut for experienced readers.
   - Load `references/rendering.md`. Lay out every document for the page its host renders, not for the Markdown source.

5. **Write the README.**
   - Load `references/readme-strategy.md`. Load `references/readme-patterns.md` to choose the opening and the proof.
   - Load `references/readme-visuals.md` before making or placing any image. Size and place each image by its rendered width and height.
   - Build the first screen from the positioning: name, one-line description, hero, pitch, highlights.
   - Then: quick start, what to do next, why, how it works, status and proof, contributing, help, license. Leave out a section that has nothing true to say.
   - When a README already exists, diagnose its first screen before rewriting. Keep what works.

6. **Write the quickstart guides.**
   - Load `references/quickstart-strategy.md`.
   - Frame each guide around a user goal: "Send your first message", not "Messaging API reference".
   - The first guide gives a quick first result. Later guides build on it.

7. **Write the contributing guide,** when it is in scope and the project accepts contributions.
   - Load `references/contributing-strategy.md`.
   - Open with what help is wanted and how to find work. Then setup, then the pull request process.

8. **Write the technical overview.**
   - Load `references/technical-overview-strategy.md`.
   - Cover architecture, main components, data flow, extension points, key design decisions, and where to look in the code.
   - Link it from the README's "How it works" section and from quickstart next steps.

9. **Verify.**
   - Load `references/verification-checklists.md`.
   - Check commands, endpoints, config keys, examples, expected output, images, and links against the project. Run commands when you can.
   - Render each document the way its host does and look at the rendered page, at desktop width and at phone width. Fix the layout and render again until the page passes the rendering checks.
   - Run the stranger check on the README: a reader with no other context reads the first 40 lines and says what the project is, who it is for, and what to do next. Use a fresh subagent when one is available. Fix the README until the answers match the positioning.

10. **Deliver the completion report.**
    - Files created or updated.
    - The positioning used.
    - How each image was made, and which images would help but could not be captured.
    - Where each document renders, and any rendered page that could not be viewed.
    - What was verified, what was not, and which claims were left out for lack of a source.

## Input Handling

Gather from the user, or infer from the repository:

- Project name, and what it does in one sentence
- The visitor: who they are, what problem brings them, what they use today
- The action wanted from them: try, adopt, contribute
- Proof that exists: benchmarks, users, a live demo, project status
- Prerequisites and the shortest path to a first result
- Whether contributions are accepted, and how
- Where the README is published besides the repository, such as a package registry
- Voice or existing docs to preserve

Treat prompt files and templates the user supplies as requirements. Still verify every fact against the codebase.

## Constraints

### Must Do

- MUST write the four-line positioning before writing the README.
- MUST make the README's first screen say what the project is, who it is for, and what makes it different.
- MUST name a category the reader already knows in the one-line description.
- MUST show the project working before the quick start: an image, an example, or real output.
- MUST write the README for a reader who has never heard of the project.
- MUST keep the README quick start to the shortest path to a first result, and link to the guides for the rest.
- MUST say in the README whether contributions are wanted, and name concrete ways to help.
- MUST frame quickstart guides around user goals, not feature lists.
- MUST keep architecture, internals, and design rationale in the technical overview.
- MUST verify commands, endpoints, fields, and config against the source before presenting them.
- MUST give the expected result for each runnable step.
- MUST use relative links between the documents.
- MUST keep useful existing content unless it conflicts with verified project behavior.
- MUST report every example, claim, or image that could not be verified.
- MUST lay out each document for the page its host renders, and look at the rendered page before delivering.
- MUST set a display width on every image, and center any image narrower than the text column.

### Must Not Do

- MUST NOT open the README with install steps, architecture, history, or jargon.
- MUST NOT place a table of contents, a quick-links list, prerequisites, or a badge wall above the pitch.
- MUST NOT use praise words in place of facts: "powerful", "seamless", "robust", "blazing", "best-in-class".
- MUST NOT invent users, quotes, benchmarks, download counts, or comparisons.
- MUST NOT invent a screenshot, mock up a screen, or add decorative art. Every image shows the real project.
- MUST NOT use more than one hero and four other images, unless the project's output is itself visual.
- MUST NOT place an image that renders larger than 720 by 400 pixels, whose text is too small to read at its rendered size, or that shows a whole screen where one part makes the point.
- MUST NOT rely on CSS, `style`, or `class` for layout. Hosts strip them.
- MUST NOT show secrets, tokens, or real personal or customer data in any example or image.
- MUST NOT repeat quickstart workflows inside the README.
- MUST NOT force experienced readers through introductory material to reach advanced content.
- MUST NOT mix internals into quickstart guides. Link to the technical overview.
- MUST NOT invent endpoints, commands, config keys, response shapes, capabilities, labels, or channels.
- MUST NOT leave examples that need vague manual substitution on the happy path.
- MUST NOT assume auth, tokens, roles, ports, databases, or services without source evidence.
- MUST NOT create one oversized quickstart when separate goals each deserve a guide.
- MUST NOT hard-code an output folder when the repository has no docs convention and the user has not chosen one.

## Deliverable Checklist

A complete package includes:

1. `README.md`: a first screen with the name, one-line description, hero, pitch, and highlights. Then quick start, next steps, why, how it works, status and proof, contributing, help, and license, as far as each applies.
2. Images the README uses, stored in the repository, each with alt text and a set display width that fits the rendered page.
3. `docs/quickstart-<goal>.md`: one per major user goal, with prerequisites, numbered steps, expected results, validation, troubleshooting, and next steps.
4. `CONTRIBUTING.md`, when in scope: ways to help, finding work, setup, conventions, pull request process.
5. `docs/technical-overview.md`: architecture, components, data flow, extension points, design decisions, code pointers.
6. Cross-links: README → quick start → quickstart guides → contributing guide and technical overview.
7. Completion report: positioning, files, images, verification, gaps.

## Quality Bar

A stranger:

- Can say after the first screen what the project is and whether it is for them.
- Has seen the project working before being asked to install anything.
- Sees a first screen where the hero and the pitch sit together, with no oversized image and no empty space beside one.
- Knows why to choose it, and when not to.
- Reaches a first result through the README quick start.
- Knows what to do next, and how to help.

An experienced reader:

- Reaches a runnable command in seconds.
- Jumps to advanced material or the technical overview without rereading basics.
- Finds code pointers in the technical overview.

A maintainer:

- Finds no claim in the docs that the project cannot back up.
- Can remake every image from the notes in the completion report.

## Knowledge Reference

README, project positioning, one-line description, hero visual, first screen, swap test, stranger check, social proof, benchmark, live demo, quickstart guide, contributing guide, good first issue, technical overview, developer onboarding, progressive disclosure, information architecture, source verification, expected output, troubleshooting, relative Markdown links, alt text, architecture documentation
