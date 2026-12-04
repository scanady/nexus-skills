# Verification Checklists

Run these checks before finalizing the README, quickstart guides, contributing guide, and technical overview.

## First Impression

- The first screen of the README says what the project is, who it is for, and what makes it different.
- The one-line description names a category a stranger knows. With a competitor's name in place of the project's, the sentence is no longer true.
- The reader sees the project working before the quick start: an image, an example, or real output.
- No table of contents, quick-links list, prerequisites, or badge wall sits above the pitch.
- A fresh reader given only the first 40 lines can say what the project is, who it is for, and what to do next.
- No praise words stand in for facts.

## Visuals and Proof

- Every image shows the real project and was captured from it or produced by it.
- Every image loads from the path in the README, has alt text, and answers a question the reader has.
- The README has one hero and at most four other images, unless the project's output is visual.
- No image shows secrets, tokens, or real personal or customer data.
- Every number, benchmark, named user, quote, and comparison has a source that was checked.
- The project's status is stated when the project is not stable.

## Rendering

- Each document was rendered the way its host renders it, and the rendered page was looked at, at desktop width and at phone width.
- The README's first screen shows the name, the one-line description, the hero, and at least the start of the pitch.
- Every image has a set display width and is centered when narrower than the column.
- No image renders larger than 720 pixels wide or 400 pixels tall.
- The text that matters in each image is readable at its rendered size.
- Each image shows one subject and ends on a boundary between elements. None is mostly empty space, cut off mid-element, or scaled above its natural size.
- No table or code block is cut off at the edge of the column.
- No raw markup shows: stray HTML tags, an unrendered diagram, a broken image.
- Nothing depends on a feature a publishing host lacks: CSS, Mermaid, alerts, relative image paths.

## Reader Journey

- The README's quick start is short, shows what success looks like, and ends with links into the guides.
- Each quickstart frames a user goal and links back to the README quick start for prerequisites.
- The README's contributing section says whether help is wanted and names concrete ways to help.
- The technical overview is reachable from the README's "How it works" section and from quickstart next steps.
- Cross-links between the README, the quickstart guides, the contributing guide, and the technical overview form a clear path.

## Document Boundaries

- The README holds the pitch, the hero, highlights, a minimal quick start, the reasons to choose the project, and invitations onward. Nothing deeper.
- Quickstart guides hold walkthroughs of user goals. They avoid internals.
- The contributing guide holds setup, conventions, and the pull request process. It does not repeat the README's pitch.
- The technical overview holds architecture, components, data flow, design decisions, and code pointers. It holds no tutorials and no selling.

## Source Accuracy

- Project name, package name, executable names match source.
- Install commands match package manager files, build files, or scripts.
- Run commands match scripts, CLI entry points, service defs, container files, or tests.
- Env vars match config loaders, examples, compose files, or CI defs.
- Project structure descriptions match actual tree.
- Feature claims map to code, tests, route defs, or schemas.

## API Accuracy

- Endpoint paths match route or controller defs.
- HTTP methods match implementation.
- Request fields match DTOs, schemas, validators, or handler code.
- Response examples match actual return types and envelope conventions.
- Status codes match handler behavior, annotations, middleware, or tests.
- Auth requirements come from source evidence.
- Error examples use actual error response format.

## CLI Accuracy

- Commands exist in package scripts, executables, or command routers.
- Flags and options match parser defs.
- Working directory assumptions correct.
- Expected output reflects actual stdout, generated files, or side effects.
- Setup and validation commands run in documented order.

## User Success

- Every runnable example has expected output or success criterion.
- Happy-path commands copy-paste ready when possible.
- Required substitutions named explicitly and introduced before use.
- Troubleshooting tables address real failures with specific fixes.
- Time estimates, when included, realistic.

## Link and Markdown Quality

- Relative links resolve from file where they appear.
- Links also work wherever the README is published besides the repository, such as a package registry. A link that climbs out of the repository with `../` does not.
- Heading hierarchy consistent within each document.
- Tables render in GitHub-flavored Markdown.
- Code blocks declare language for syntax highlighting.
- Diagrams (when present) match surrounding prose.
- Labels, channels, and external links named in the README and the contributing guide exist.

## Final Report

In completion summary, include:

- Files created or updated.
- The positioning used: what the project is, who it is for, why it is different, the next step.
- Reader journey: README → quickstarts → contributing guide → technical overview.
- Commands or checks run.
- Each image: what it shows and how it was made. Each image that would help but could not be captured.
- Where each document renders, and whether the rendered page was viewed. Name any page the user should open because it could not be viewed.
- Anything not verified, including claims left out for lack of a source.
- Follow-up work to improve onboarding quality.
