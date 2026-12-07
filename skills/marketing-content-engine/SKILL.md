---
name: marketing-content-engine
disable-model-invocation: false
description: 'Repurposes one source asset (article, podcast, demo, doc, changelog) into platform-native content, plans a multi-platform content calendar, and drafts short-video scripts, YouTube outlines, and newsletters, handing X and LinkedIn posts to the specialist skills. Use when asked to "repurpose this article", "turn this into posts", "plan a content calendar", "write a video script from this", or "make a newsletter from this". Not for a single X thread, a single LinkedIn post, or hooks only.'
metadata:
  version: "1.1.0"
  domain: marketing
  triggers: repurpose this article, turn this podcast into posts, plan a content calendar, content plan for a product launch, write a short video script from this, YouTube outline from this, newsletter from this source, one asset into several platforms
  anti-triggers: write an X thread, write a tweetstorm, single LinkedIn post, LinkedIn thought leadership, hooks only, first line for my post, comment-to-get giveaway post, SEO article
  role: orchestrator
  scope: creation
  output-format: content
  related-skills: marketing-content-x-thread-builder, marketing-content-linkedin-writer, marketing-content-viral-hook, marketing-content-seo-article
---

# Content Engine

Turn one real source asset into several platform-native pieces and a plan for publishing them, without flattening the author's voice into platform stereotypes. This skill owns repurposing, calendars, short-video scripts, YouTube outlines, and newsletters. X and LinkedIn writing belongs to the specialist skills.

## Modes

| Mode | Use when | Output |
|---|---|---|
| **Repurpose** | One source asset should become content for several platforms | Core angle, claim list, one draft or brief per platform |
| **Calendar** | The user wants a posting plan over a period | Calendar table (`references/templates.md`) |
| **Video / YouTube** | A short-video script or YouTube outline is wanted | Script or outline from `references/templates.md` |
| **Newsletter** | A source should become an issue | Newsletter draft from `references/templates.md` |

State the mode in one line. A request for a single X thread, a single LinkedIn post, or only hooks is not this skill: use the specialist (see Hand-offs).

## Non-Negotiables

1. Start from source material, not generic post formulas.
2. Adapt the format for the platform, not the persona.
3. One piece carries one actual claim.
4. Specificity beats adjectives.
5. No engagement bait unless the user explicitly asks for it.
6. Facts, numbers, quotes, and results come from the source or the user. Unknown → ask or leave a `[bracketed]` slot. Never invent.
7. This skill drafts; it does not publish. The user posts and approves any call to action.

## Source-First Workflow

Before drafting, list the source set the user has: published articles, notes or memos, demos, docs or changelogs, transcripts, screenshots, and prior posts by the same author. No source → ask for one; do not write from a topic alone.

### Voice profile (when voice consistency matters)
Build one when there are several outputs, the user cares about style, or the content is launch- or reputation-sensitive. Ask for 3-5 real samples of the author's writing, then write a profile of at most six lines:
- Typical sentence length and rhythm
- How they open and close
- Vocabulary they use and words they never use
- Stance (blunt, curious, humble, technical)
- Formatting habits (lists, line breaks, emoji)
- One thing to avoid

Reuse the profile for every output in the session. No samples available → say so, write in a plain direct voice, and flag it.

## Repurposing Flow

1. **Pick the anchor asset** and state it.
2. **Extract 3 to 7 atomic claims or scenes**, each with where in the source it comes from.
3. **Rank** them by sharpness, novelty, and proof.
4. **Assign one claim per output.** Different platforms may use different claims; reusing a claim is fine if each piece opens and is structured differently.
5. **Draft per platform:**
   - X posts or threads → hand to `marketing-content-x-thread-builder`.
   - LinkedIn posts → hand to `marketing-content-linkedin-writer`.
   - Hooks only → `marketing-content-viral-hook`.
   - A long SEO article → `marketing-content-seo-article`.
   - Short video, YouTube, newsletter → draft here with `references/templates.md`.
6. **Run the quality gate.**

When handing off, give the specialist: the assigned claim, the source excerpt that supports it, the audience, the voice profile (if any), and the facts it may use. Specialist output is returned to the user as-is; do not rewrite its platform rules here.

## Hand-offs

| Work | Skill |
|---|---|
| X posts, X threads, tweetstorms | `marketing-content-x-thread-builder` |
| LinkedIn posts | `marketing-content-linkedin-writer` |
| Hook lines, comment-to-get giveaway posts | `marketing-content-viral-hook` |
| One search-targeted article | `marketing-content-seo-article` |

## Hard Bans

Delete and rewrite any of these:
- "In today's rapidly evolving landscape"
- "game-changer", "revolutionary", "cutting-edge"
- "here's why this matters" unless followed immediately by something concrete
- ending with a question just to farm replies
- forced casualness
- fake engagement padding that was not in the source material

## Short-Video, YouTube, and Newsletter Rules

- **Short video:** script around the visual sequence and proof points. First seconds show the result, problem, or punch. Narration that reads better on paper than aloud gets rewritten.
- **YouTube:** show the result or tension early. Organize by argument or progression, not filler. Use chapters only when they help.
- **Newsletter:** open with the point, conflict, or artifact. No warm-up paragraph. Every section adds something new.

Templates and length defaults are in `references/templates.md`. Load it for Video / YouTube, Newsletter, and Calendar modes.

## Calendar Mode

1. Ask for the period, the platforms, the cadence the user can sustain, the anchor assets, and the goal. No start date → use Week 1, Week 2, and so on.
2. Build the calendar from the claim list: each anchor yields a main piece and derived pieces spaced across days and platforms.
3. Fill the table in `references/templates.md`. Do not schedule more pieces than the user can produce.
4. Mark which pieces need a specialist skill and which are drafted here.
5. Flag gaps: assets or facts the author must supply before a piece can ship.

## Deliverables

For a campaign or repurposing request return:
- a short voice profile if voice matching matters
- the anchor asset and the claim list
- the core angle
- per-platform drafts or briefs, with specialist hand-offs named
- posting order only if it helps execution
- gaps that must be filled before publishing

## Quality Gate

Before delivering:
- every draft sounds like the intended author, not the platform stereotype
- every draft carries one real claim, proof point, or concrete observation from the source
- no generic hype language remains
- no engagement bait remains
- no platform piece is a copy of another; each has its own opening and structure
- any call to action is earned and approved by the user
- every number, quote, and result traces to the source or the user
