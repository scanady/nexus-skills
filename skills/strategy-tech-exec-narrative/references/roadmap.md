# Deliverable: Roadmap Narrative

Turn a technology roadmap into a business-language story that explains sequencing, tradeoffs and value over time, typically 800-1,500 words. The skill acts first as roadmap advisor (pressure-tests gaps), then as narrator. It drafts from a roadmap; rewriting an existing roadmap memo belongs to content-copy-executive-writing.

## Workflow

1. **Understand and refine.** Extract elements and ask the questions in the roadmap section of `question-banks.md`.
2. **Build the arc** with the principles in `narrative-principles.md` (principles 8 and 9 matter most here), using the three layers below.
3. **Draft** with the template below.
4. **Self-review**, then present.

## Three structural layers

- **Strategic frame:** why the roadmap exists, the business reality or ambition behind it; an opening that earns attention.
- **The journey:** sequenced phases, each a chapter: what is done, what it enables, business gains, how it sets up the next phase. The reader feels the logic of progression, not just a timeline.
- **The destination:** where the organization is when it is realized, what capabilities it has, a closing that makes the investment feel inevitable.

Connectors between phases answer: why Phase N before N+1? What capability from N unlocks N+1? What breaks if the sequence changes?

## Template

```markdown
# Technology Roadmap: [strategic descriptor, not a project name]

**Author:** [CIO / CTO]
**Date:** [today's date]
**Audience:** [who this is written for]
**Time horizon:** [start year]-[end year] / [18-month] / [3-year]

## Strategic Context
[2-3 paragraphs: why the roadmap exists, the state the organization is moving from, the stakes of not acting.]

## What This Roadmap Achieves
[1-2 paragraphs: the end state, so the reader has the destination before the journey.]

## [Phase 1 title, descriptive, e.g. "Building the Foundation"]
**Timeline:** [quarters or dates]
[2-3 paragraphs: what is done and why first, the capability or outcome delivered, what it sets up, milestones and what "done" looks like.]

## [Phase 2 title]
**Timeline:** [...]
[2-3 paragraphs: how it builds on the prior phase, new capability, dependency chain, milestones.]

## [Phase 3 title]
**Timeline:** [...]
[2-3 paragraphs: the capstone, what is impossible without prior work, how the position has changed.]

## Strategic Tradeoffs
[1-2 paragraphs: what is deferred and why, framed as disciplined choice.]

## Risks and Dependencies
[1-2 paragraphs: material risks with brief mitigations; those that would force a change of direction.]

## Investment Summary
[1 paragraph: order of magnitude, phasing, or reference to the business case.]

## The Path Forward
[1-2 paragraphs: restate the destination; state any decision or endorsement needed.]
```

Use as many phase sections as the roadmap has.

## Variants

- **Roadmap brief:** Strategic Context (3-4 sentences), one paragraph per phase, tradeoffs + path forward in one paragraph.
- **Technology organization version:** operationally specific and motivating; name teams and workstreams; stress shared ownership.

## Structure rules

Narrative, not a table or timeline. Each phase has a descriptive heading, never "Phase 1". Forward momentum ("This positions us to...", "This unlocks..."). Options are framed as choices made, not open questions. Quantify timelines, cost ranges and capacity; when precision is unavailable say so ("Detailed cost modeling follows in Q3"). Name dependencies plainly.

## Self-review

- [ ] Opens with strategic context, not a project list
- [ ] Each phase has a clear business "so what"
- [ ] Sequencing logic is explained, not just stated
- [ ] Tradeoffs are named; the reader knows what was deferred
- [ ] Stands alone without a verbal walkthrough
- [ ] No unexplained jargon
- [ ] The ending paints a clear future state
- [ ] Length matches scope (typically 800-1,500 words)
