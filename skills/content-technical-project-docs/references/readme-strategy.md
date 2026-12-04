# README Strategy

The README is the project's front page. It does for a project what a home page does for a business. A visitor arrives from a search result, a shared link, or a package registry. They know nothing about the project and owe it nothing. In about ten seconds they decide whether to keep reading.

The README has done its job when a stranger understands the project, sees why it matters to them, and takes one next step: tries it, reads more, or offers to help.

It sells the project by being clear and by showing the project working. It never sells by praising the project.

## The Visitor's Questions

A visitor asks these questions in this order. The README answers them in this order.

| # | Question | Where the README answers it |
|---|----------|------------------------------|
| 1 | What is it? | The one-line description |
| 2 | Is it for me? | The pitch: whose problem, which problem |
| 3 | Can I see it? | The hero: a screenshot, an example, or real output |
| 4 | Why this, and not what I do today? | Highlights, then the "Why" section |
| 5 | How do I try it? | A demo link or the quick start |
| 6 | Where do I go next? | Links to guides |
| 7 | Can I trust it? | Status, license, proof, honest limits |
| 8 | How do I help? | The contributing invitation |

Questions 1 to 4 belong on the first screen. Most visitors read nothing else.

## The First Screen

The first screen is everything above the first scroll: about 25 rendered lines, or 600 pixels. An image counts by its rendered height, so a tall hero can use the whole first screen by itself. It holds, in this order:

1. **The name.**
2. **The one-line description.** What the project is, in words a stranger knows.
3. **One row of links** (optional): docs, live demo, guides. One line, not a list.
4. **The hero.** One visual or one example that shows the project working. See "Choose the Hero" below.
5. **The pitch.** Two to four sentences: the problem, what the project does about it, what the reader ends up with.
6. **Highlights.** Three to six facts.

Keep everything else off the first screen. A table of contents, a list of quick links, prerequisites, a wall of badges, sponsor logos, and notices all push the answer to "what is it?" down the page.

## Section Order

Use this order. Leave out a section that has nothing true to say.

1. **Name and one-line description**
2. **Hero**
3. **Pitch**
4. **Highlights**
5. **Quick start.** The shortest path to a first result. If a live demo exists, link it first.
6. **What to do next.** Two to five links to guides, named by goal.
7. **Why** (optional). Why the project exists, how it differs from the alternatives, and when not to use it.
8. **How it works** (optional). A short account at the user's level. Link to the technical overview for the internals.
9. **Status and proof** (optional). Maturity, who uses it, numbers. Only what is true.
10. **Contributing.** An invitation with concrete ways to help.
11. **Help.** Where to ask questions and report problems.
12. **License.**

Move the "Why" section above the quick start in two cases: the category is crowded, or the idea is unfamiliar. In those cases the reader must be convinced before they will install anything.

## One-Line Description

The line names a category the reader already knows, then says what is different. Aim for 15 words or fewer.

| Pattern | Shape | Example |
|---------|-------|---------|
| Category plus difference | "A `<difference>` `<category>`" | "An extremely fast Python package and project manager" |
| Familiar anchor | "A `<known thing>` with `<what is added>`" | "A `cat` clone with syntax highlighting and Git integration" |
| Outcome | "`<What the reader gets>`" | "Every site on HTTPS" |
| Replacement | "An open source alternative to `<known product>`" | "A lightweight, cookie-free alternative to Google Analytics" |

Rules:

- Include the category noun: "search tool", "web framework", "whiteboard". Without it the reader cannot place the project.
- Describe the project, not the reader. "A smarter `cd` command" is stronger than "Helps developers navigate faster".
- Use an adjective only when a fact stands behind it. "Fast" needs a number nearby.
- Run the swap test: put a competitor's name in the sentence. If the sentence is still true, it says nothing. Rewrite it.

## Pitch

Two to four sentences, written to "you". Start from the reader's problem in the reader's words, and say what that problem costs them: time, mistakes, money, or work they put off. Then say what the project does about it. End on what the reader has when it works.

```markdown
Your team's API keys end up in chat messages and old `.env` files. `<Project>` keeps
them in one encrypted file in the repository and gives each developer only the keys
their role allows. A new teammate runs one command and has a working environment.
```

Do not open with the project's history, its stack, or its architecture. Name a technology only when the reader chooses by it, such as "for React" or "a Postgres extension".

## Choose the Hero

The hero is the proof that the project does what the one-line description says. Pick the form that fits the project. Load `references/readme-visuals.md` before making or placing any image.

Show the payoff, not the setup. The hero shows the result the reader came for: the answer, the finished screen, the generated file. An install log proves only that the installer runs.

When the value is a change, show the change: the same task before and after, side by side or one above the other. A sentence saying the result is better is a claim. The result itself is the demonstration.

| Project | Hero | Why it works |
|---------|------|--------------|
| Command-line tool | A real command and its real output, as a screenshot or a short recording | The reader sees the tool work before installing it |
| Library, SDK, or framework | 5 to 15 lines of code that do something useful, with the result | Developers judge a library by how its code reads |
| Application with a screen | One screenshot of the main screen with realistic data, plus a link to a live demo if one exists | The reader sees the product, not a description of it |
| Tool whose point is speed or size | One chart or one number, with a caption naming what was measured | A measured claim beats an adjective |
| Platform with several parts | One simple diagram of the parts and what the reader gets from them | The reader gets the shape in one look |
| Generator, template, or content project | A sample of what it produces | The output is the product |
| Collection, catalog, or set of plugins | A short sample of what is inside: five to eight of the best items, each with what it does for the reader | The reader wants to know what is in the box before they open it |
| Internal service or tool | A sample request and response, or a diagram of where it sits | A new teammate sees what it does and what depends on it |

A code block with real output is a valid hero. It needs no image, it can be copied, and screen readers can read it. Shorten the output if it is long, and replace anything tied to your machine, such as a scratch path or a user name, with a neutral value. Never change the result.

When nothing can be shown truthfully, use a short example in text. Never fill the space with a decorative banner.

## Highlights

Three to six bullets. Each one is a fact the reader can check.

- Lead with what the reader gets, then give the fact: a number, the named thing it replaces, a specific capability.
- Link a highlight to the place that proves it or explains it.
- Cut any bullet that would be true of most projects in the category.
- State the fact, not where you found it. Write "No runtime dependencies", not "`package.json` lists none".

| Weak | Strong |
|------|--------|
| Blazing fast and lightweight | Lints 500,000 lines in under a second |
| Easy to set up | One command installs it. No configuration file is needed |
| Powerful integrations | Replaces `pip`, `pipx`, `pyenv`, and `virtualenv` with one tool |
| Secure by default | Stores no cookies and no IP addresses |

## Quick Start

Give the shortest path to a first result the reader can see. Target: under five minutes and five commands.

````markdown
## Quick start

You need `<runtime and version>`.

```bash
<install command>
<run command>
```

You should see `<observable result>`.

**Next:** [<first goal>](docs/quickstart-<goal>.md) · [<second goal>](docs/quickstart-<goal>.md)
````

- Put prerequisites in one line directly above the commands. A separate "Prerequisites" section belongs only where the list is long.
- Show what success looks like: the output, the URL, or the screen.
- Choose an expected result that stays true. A count or a version number that changes with each release goes stale. Show the shape of the result instead.
- If a hosted demo or playground exists, link it before the install steps. Trying costs less than installing.
- If the path needs more than five commands, move it to `docs/quickstart-getting-started.md`. Keep one command and the link in the README.
- Add a "TL;DR" block for experienced readers only when the quick start is long enough to need one.

## Why

Write this section when the reader has alternatives, including doing nothing.

- Say what was wrong before the project existed. One short paragraph.
- Name the alternatives and say how the project differs. A small comparison table works when there are three or more differences.
- Say when not to use it. A section such as "When this is not the right tool" earns more trust than any claim. It also saves the wrong reader's time.

Compare on facts. Do not disparage other projects.

## Status and Proof

Use only proof that exists. Check each item against a source before including it.

| Proof | Use when | Source to check |
|-------|----------|-----------------|
| Project status | Always, if the project is not stable | Version, changelog, maintainers |
| Benchmark | Speed or size is the point | A script or page that describes the method |
| Named users | Users are public and have agreed, or the use is publicly documented | A link for each name |
| Quotes | People have said it in public | A link to each quote |
| Counts (downloads, stars, installs) | The number is large enough to reassure | A live badge, not a typed number |
| Live demo | The project can be hosted | The link works |

State the status plainly: "Status: beta. The file format may change before 1.0."

A new project has no users to name. Its proof is the hero and a quick start that works. Do not invent social proof, and do not imply it with phrases like "trusted by teams".

## Contributing

This section is an invitation, not a rulebook. A reader who wants to help should know in three lines whether help is wanted and how to start.

```markdown
## Contributing

Contributions are welcome. Good places to start:

- **Report a bug or ask for a feature** in [issues](<link>).
- **Pick up a starter task** from issues labelled [`good first issue`](<link>).
- **Improve the docs.** Every page has an edit link.

[CONTRIBUTING.md](CONTRIBUTING.md) explains how to set up the project and open a pull request.
```

- List only ways to help that the project supports. Check that each label and link exists.
- If the project does not accept contributions, say so in one sentence, and say what is welcome instead, such as bug reports.
- Keep rules, branch models, and coding standards in `CONTRIBUTING.md`. Load `references/contributing-strategy.md` when that file is in scope.

## Length, Contents List, and Badges

- **Length.** Aim for 300 to 900 words outside code blocks. Move anything longer into the guides. When the project has a documentation site, the README can be shorter still: first screen, quick start, links.
- **Table of contents.** Leave it out. GitHub builds an outline from the headings. Add one only when the README must stay long, and place it after the highlights.
- **Badges.** One row of at most five, under the one-line description. Keep a badge only if it helps the reader decide: version, build status, license, downloads. Remove any badge that is broken or decorative.
- **Notices.** Put sponsor blocks, hiring notes, and announcements below the quick start.

## Voice

- Write plain sentences to "you". Use the present tense and the active voice.
- Be specific. Replace an adjective with the number, name, or example behind it.
- State what the project does with confidence. Do not hedge, and do not exaggerate.
- Avoid praise words: "powerful", "seamless", "robust", "blazing", "revolutionary", "best-in-class", "game-changing".
- Avoid "simply", "just", and "easy". They tell the reader that a difficulty is their fault.
- Use no exclamation marks. Use emoji only if the project already has that voice.
- Explain a term the first time it appears, or link it.
- Mention a command, option, or concept only if you explain it. An unexplained name is noise to a stranger.

## Private and Internal Projects

The same questions apply. The visitor is a new teammate or another team.

- "Why does it matter to me?" becomes: what depends on this, who owns it, and when you would need to touch it.
- The hero is a sample request and response, a diagram of where the service sits, or a screenshot of the tool.
- Replace public proof with operating facts: owner, on-call contact, environments, and the link to the dashboard or runbook.
- Leave out the contributing invitation if outsiders cannot contribute. Say how a teammate proposes a change.

## Updating an Existing README

Diagnose before rewriting.

1. Read only the first screen. Write down the answers it gives to questions 1 to 4. Missing answers are the first things to fix.
2. Keep what works: the project's voice, accurate phrasing, acknowledgments, real proof.
3. Move sections that explain internals into `docs/technical-overview.md`, and link to them.
4. Replace stale commands with ones verified against the source.
5. Remove a contents list or quick-links block that sits above the pitch.
6. Tell the user what moved and why.

## Quality Checks

Run every check before delivery.

- **Ten-second check.** Read only the first screen. It says what the project is, who it is for, and what makes it different.
- **Stranger check.** Give the first 40 lines to a reader with no other context: a fresh subagent when one is available, otherwise read it cold. Ask: what is this, who is it for, what would you do next? The answers match the intent from the workflow's first step.
- **Swap check.** No sentence stays true when a competitor's name replaces the project's name.
- **Proof check.** Every number, name, quote, and comparison has a source you checked.
- **Show check.** The reader sees the project working before the quick start: an image, an example, or real output.
- **Try check.** The quick start was run, and it produced the result the README shows.
- **Leak check.** No example shows a scratch path, a user name, a host name, or any other trace of the machine it was made on.
- **Next-step check.** The quick start ends with links to what to do next, and the contributing section names concrete ways to help.
- **Image check.** Every image loads, shows the real project, and has alt text.
- **Render check.** You looked at the rendered page. The hero and the start of the pitch share the first screen. Every image is readable at its rendered size, shows one subject, and is not oversized, cut off, stranded at the left edge, or mostly empty. See `references/rendering.md`.
