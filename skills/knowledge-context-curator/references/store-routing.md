# Store Routing and Dedupe

Use this when the user says "save this", "where should this live", or "deduplicate my notes", and more than one store could hold the fact. The context repository is one store among several; pick the home first, then write once.

## Which store holds which fact

| Kind of fact | Home | Why |
|---|---|---|
| Active plan, roadmap, release, rollout state | Issue tracker or PR (GitHub, Linear, or the project's tracker) | It is live execution truth; a local copy goes stale |
| Source-backed knowledge that agents must trust and reuse | Context repository (`<context-root>/`), via the ingest workflow | Evidence, citations, lint and packs live here |
| Personal preference or feedback about how to work with the user | The agent's own memory (for example Claude Code memory files) | Loaded automatically at session start, cheap to read |
| Project background an agent needs every session | Agent memory or the project's agent-instruction file, short | Must be in the loaded context, not behind a search |
| Entities and relations needing semantic search across many notes | A knowledge-graph or vector memory tool, if the user already has one | Do not add one unprompted |
| Large documents or data needing SQL or full-text queries | The external data store; keep a one-paragraph summary in the context repository | Pages stay small; the store does the querying |
| Human-facing notes, archives, media | A local folder outside the code repository | Not a shadow code workspace |
| Session progress for the next session | `knowledge-context-session-handover` | A dated, short-lived hand-off, not durable knowledge |

One canonical home per fact set. A second store holds a pointer or a one-line summary, never a parallel copy of the plan or document.

## Dedupe before storing

1. Search the target store first: grep or `scripts/context_search.py` for the context repository, the tool's search for any other store.
2. Check the tracker or repo for the same fact before creating a local note.
3. If a match exists, update it: add the new source, mark the old claim superseded, or record the conflict. Do not create a second entry.
4. If two existing entries cover the same fact, keep the one with better evidence, merge the rest into it, and leave no orphan or dead link behind (confirm with `scripts/context_lint.py`).
5. Report what was found, what was updated, and what was created.

## Do not

- Store secrets, tokens, or credentials in any note.
- Write to an external store (database, memory service) the user has not named, or sync personal data (conversations, bookmarks, workspace maps) to a remote repository. If the user asks for that, confirm the destination and what is included first.
