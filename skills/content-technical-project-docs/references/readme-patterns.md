# Patterns From Widely Used Projects

These patterns come from reading the READMEs of widely used open-source projects: command-line tools, libraries, frameworks, applications, and platforms. Use them to choose an approach and to see it done well. The observations below are qualitative and were not re-counted against a dated list, so treat them as tendencies, not statistics.

READMEs change. Treat a named project as a place to look, not as a fixed example. Never copy another project's wording.

## What the Sample Shows

| Observation | Tendency |
|-------------|----------|
| Words outside code blocks | A few hundred to under two thousand. Most are short |
| A description of the project above the first section heading | Nearly all |
| A table of contents | Uncommon |
| A section headed "Features" or "Highlights" | A minority. Many more list highlights without a heading |
| A section on why the project exists or how it compares | A minority |
| A statement of when not to use the project | Rare. Memorable where it appears |
| Images besides badges and logos | Usually 1 to 3. Far more only where the output is visual |

Two things follow. First, the README is short, and the detail lives in the docs. Second, almost nobody leads with a table of contents.

## Patterns Worth Using

### 1. Name the category in the first line

The first line places the project among things the reader knows, then says what is different.

- A fast replacement: uv, Ruff ("An extremely fast Python …, written in Rust").
- A familiar tool, improved: bat ("A `cat` clone with …"), zoxide ("a smarter `cd` command"), jq (compared with `sed`, `awk`, and `grep`, for JSON).
- Measured against a known product: Plausible, Supabase.
- An outcome: Caddy ("Every site on HTTPS").

Use when: always.

### 2. Prove the main claim at once

The claim in the first line is followed directly by its evidence.

- A speed claim, then one benchmark chart with a caption naming the workload: uv, Ruff.
- A "what it looks like" claim, then a screenshot per capability: bat, Rich.
- An "it is simple" claim, then the code: Hono, Zod, Deno.

Use when: the one-line description makes a claim a skeptic would question.

### 3. Lead with one tool that replaces several

A highlight that lists the tools the project replaces tells the reader what they can stop doing.

- uv lists the tools it replaces in its first highlight. Ruff does the same in its second paragraph.

Use when: the project consolidates work the reader now does with several tools.

### 4. Show the smallest useful example

A few lines of code or one command, with the result, placed before or as the quick start.

- A complete program in under ten lines: Hono, Deno ("Your first Deno program"), FastAPI ("Create it", "Run it", "Check it").
- A schema defined and used in one block: Zod.
- One query that reads a file directly: DuckDB.

Use when: the project is a library, a framework, a language tool, or an API.

### 5. State the motivation as the reader's own complaint

The "why" is written from the reader's side, not as project history.

- htmx asks four short questions about limits the reader has accepted without noticing.
- lazygit opens its pitch with the frustrations of the tool it wraps, in the author's own voice.
- Plausible lists what makes it different from the product most readers already use.

Use when: the idea is unfamiliar, or the reader does not yet know they have the problem.

### 6. Say when not to use it

- ripgrep has a section titled "Why shouldn't I use ripgrep?" next to "Why should I use ripgrep?".
- bat states its goals and links to a comparison with alternatives.

Use when: alternatives exist. Honest limits make the other claims believable.

### 7. Let the reader try before installing

- A hosted demo with login details in the README: Immich.
- A playground linked from the first lines: Ruff, jq.
- The hosted product named in the first paragraph: Excalidraw.

Use when: the project can be hosted, or has a playground.

### 8. Show real adoption, with sources

- Quotes from named people, each linked to where it was said: FastAPI, Ruff.
- A list of named products that build on it: tldraw, Excalidraw.

Use when: the adoption is real and public. Skip it otherwise.

### 9. Group features by what the reader wants to do

- PostHog groups its features under headings a product team recognizes.
- lazygit gives each feature a heading, one paragraph, and one short recording.

Use when: the project has many capabilities. Grouping keeps the list scannable.

### 10. Make the contributing section an invitation

- Excalidraw and Hono list several ways to help, including reporting bugs, translating, and building on the project.
- uv says it welcomes contributors of all levels and links to the guide.
- tldraw states plainly that it is not accepting contributions, and says what is welcome instead.

Use when: always. Say clearly whether help is wanted.

### 11. Send the reader onward

- A row of links under the description: Ruff, zoxide, Bun, Zod.
- A short list of guides after the quick start: Bun, Deno.

Use when: docs exist beyond the README.

## Patterns Not to Copy

Some of the same READMEs do things that work only because the project is already famous.

| Seen | Why it does not transfer |
|------|--------------------------|
| Sponsor blocks, notices, or translation lists above the description | A known project can afford to delay its pitch. A new one loses the visitor |
| A README of a few lines that only links to a website | Works when the website does the persuading. Without a website, the README must do it |
| Two rows or more of badges | Badges signal activity to people who already know the project. They tell a stranger nothing |
| A full feature reference in the README | These grew over years. Start short and put reference material in the docs |
| An in-joke or a strong personal voice | Charming from an established project. From an unknown one, it can read as unserious. Use it only when it is the author's real voice |

## Choosing by Project Type

| Project | Start from patterns |
|---------|---------------------|
| Command-line tool | 1, 2, 4, 6 |
| Library or framework | 1, 4, 8, 11 |
| Application | 1, 2, 7, 9 |
| Platform | 1, 3, 9, 7 |
| Replacement for a known tool | 1, 3, 5, 6 |
| New idea with no known category | 5, 4, 7 |
| Internal tool | 1, 4, 11 |

Pattern 10 applies to every project that accepts contributions.
