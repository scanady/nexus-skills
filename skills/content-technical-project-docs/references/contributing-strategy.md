# Contributing Guide Strategy

`CONTRIBUTING.md` takes a reader who wants to help and gets them to a first accepted change. Write it when the project accepts contributions and the guide is in scope.

The README invites. This guide does the onboarding. Its reader has already decided to help, so it can be longer and more exact than the README.

## What the Reader Needs

A new contributor has four worries. Answer them in this order.

| Worry | Answer |
|-------|--------|
| Is my help wanted, and what kind? | What the project welcomes, and what it will decline |
| What can I work on? | Where starter tasks are, and what needs discussion first |
| Can I get it running? | Setup that works the first time, with the time it takes |
| Will my change be accepted? | What a good pull request contains, and what happens after it is opened |

## Section Order

1. **Welcome.** Two or three sentences. Say that help is welcome and who the guide is for.
2. **Ways to help.** Include ways that need no code: reporting bugs, improving docs, answering questions, translating, sharing examples.
3. **Find something to work on.** Link the labels the project uses for starter tasks. Say which changes need an issue or a discussion before any code is written.
4. **Set up.** Prerequisites with versions, then clone, install, run, and test. Give the expected result of each step.
5. **Make a change.** Branch naming, commit message convention, how to run the tests and the linter for the part you changed.
6. **Open a pull request.** What to include, which checks run, who reviews, and how long review usually takes if the project knows.
7. **Find your way around.** A short map of the folders, or a link to the technical overview.
8. **Get help.** Where to ask: issues, discussions, or a chat channel.
9. **Conduct and licensing.** Link the code of conduct and say how contributions are licensed, when the project has these.

Leave out a section the project has nothing true to say about.

## Patterns From Widely Used Projects

- **Start with how to find work, not with rules.** uv opens its guide with "Finding ways to help" and the labels to look for.
- **Say what will be declined.** uv states that new features need discussion first, and that unrequested feature pull requests are usually closed. This saves a contributor's wasted work.
- **Give a quick guide before the detail.** Astro's guide starts with prerequisites, setup, and the development commands, and leaves maintainer procedures for later sections.
- **Offer a ready-made environment** when one exists, such as a dev container or a hosted workspace. Astro documents one beside the local setup.
- **Show how to run a small part of the tests.** Astro shows how to run one package's tests or one test file, so a contributor gets feedback in seconds.
- **Count more than code as contributing.** Hono lists writing, sharing, and building on the project next to opening issues.

## Rules

- Run every setup, test, and lint command yourself, in order, from a clean copy. Record what you could not run.
- State how long setup takes when you measured it.
- Take conventions from the repository: commit history, lint configuration, CI workflows, pull request template, issue templates.
- Link only labels, channels, and documents that exist. Check each one.
- Do not invent a review time, a code of conduct, a contributor license agreement, or a branch model.
- If the project does not accept code contributions, do not write this guide. Say so in the README's contributing section instead.
- When updating an existing guide, keep its rules. Reorder them so the welcome, the ways to help, and the setup come first.

## Quality Checks

- A reader learns in the first screen whether their kind of help is wanted.
- A reader can go from clone to passing tests using only this guide.
- Every command was run, or is listed as unverified in the completion report.
- The guide says which changes need discussion first.
- Every label, link, and channel exists.
