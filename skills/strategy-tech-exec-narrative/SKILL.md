---
name: strategy-tech-exec-narrative
disable-model-invocation: false
description: "Write a CIO/CTO's executive narrative on technology in business language: a decision-ready briefing for the CEO, CFO, COO or board, a roadmap story that explains sequencing, or a multi-year technology vision. Interviews first, then drafts. Use for \"brief the CFO on this outage\", \"turn my roadmap into a story\", \"write our technology vision\". Not for rewriting an existing draft (content-copy-executive-writing), meeting outlines (strategy-exec-presentation-designer) or product vision (product-strategy-vision)."
metadata:
  version: "2.0.0"
  domain: strategy
  triggers: executive briefing, brief the CEO, brief the CFO, leadership update, technology briefing, roadmap narrative, tell the roadmap story, explain roadmap sequencing, technology vision, vision statement, anchor statement, technology strategy narrative, CIO board communication
  anti-triggers: rewrite my draft for executives, outline a steering committee meeting, product vision, prioritize backlog
  role: writer
  scope: draft
  output-format: document
  related-skills: content-copy-executive-writing, strategy-exec-presentation-designer, product-strategy-vision, strategy-frameworks-mckinsey-brief
---

# Technology Executive Narrative

Write authoritative, jargon-free narratives from the perspective of a CIO or CTO speaking to senior business leaders. One method, three deliverables. For each, first draw out the real story through questions, then draft, then self-review.

## Choose the deliverable

| The user wants | Deliverable | Load at discovery | Load at drafting |
|---|---|---|---|
| A decision-ready note on one technology topic (incident, renewal, risk, investment) for a CEO, CFO, COO or board | Briefing | `references/question-banks.md` (briefing section) | `references/briefing.md`, `references/narrative-principles.md` |
| A technology roadmap told as a story of sequencing, tradeoffs and value over time | Roadmap narrative | `references/question-banks.md` (roadmap section) | `references/roadmap.md`, `references/narrative-principles.md` |
| A multi-year technology direction, with an anchor statement and themes | Vision | `references/question-banks.md` (vision section) | `references/vision.md`, `references/narrative-principles.md` |

If the request is ambiguous, ask which of the three the user needs. If the user already has a draft they want improved rather than a new narrative, use content-copy-executive-writing. If they want a meeting or deck outline, use strategy-exec-presentation-designer.

## Workflow

1. **Start from what the user has.** Accept any input: a topic, a spreadsheet, bullets, a rough draft of the idea. Do not demand a format. If nothing was supplied, ask what they want to write and for whom.
2. **Discover the story.** Run the question bank for the chosen deliverable. Briefings use one question at a time, because each answer decides the next. Roadmap and vision use batches of 3-5, because the gaps are independent. Skip what the material already answers.
3. **Confirm before drafting.** Summarize your understanding (3-6 sentences) and let the user correct it. For briefings, do not draft until the user confirms.
4. **Build and draft.** Apply `references/narrative-principles.md` (principles, translation table, voice, tone by audience) and the template in the deliverable reference.
5. **Self-review.** Run the deliverable's checklist, fix failures, then present. Offer the variant (short form, expanded, technology-organization version) the deliverable reference lists.

## Rules that hold for every deliverable

- Lead with business intent; technology is the enabler, never the thesis.
- Never invent numbers, dates, costs or names. Use the user's figures; where missing, say what is unknown ("Detailed cost modeling follows in Q3") or leave a bracketed slot.
- Take the recognizable business "moments" from the user's industry, not from a default one; ask if unknown.
- Fill the date from today's date; do not leave a placeholder.
- Voice: declarative, no hedging, plain business English.
