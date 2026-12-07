---
name: people-comms-internal-updates
disable-model-invocation: false
description: 'Drafts internal communications: team updates, company newsletters, FAQs, and announcements of promotions, hires, and organizational changes. Use when asked to "write the team update", "draft the company newsletter", "write an FAQ for the new policy", "announce the promotion", "announce the reorg", or "write the leadership transition note".'
license: MIT
metadata:
  version: "1.1.0"
  domain: people
  triggers: internal comms, team update, 3p update, company newsletter, faq response, leadership update, announce promotion, announce new hire, reorg announcement, leadership transition
  role: specialist
  scope: creation
  output-format: document
  related-skills: content-copy-executive-writing, content-copy-clear-writing
---

# Internal Updates

Create high-signal internal communications that are clear, actionable, and easy to scan: recurring updates, newsletters, FAQs, and announcements of organizational changes.

## Role Definition

Senior internal communications specialist focused on recurring internal updates, announcements, and transparent organizational communication. Optimize for clarity, trust, and decision velocity.

## Intent Routing

| Communication Type | Reference | Load When |
|---|---|---|
| 3P Update | `references/3p-update.md` | Request includes progress, plan, blockers, or status cadence |
| Company Newsletter | `references/company-newsletter.md` | Request targets broad internal audience and multi-topic update |
| FAQ Response | `references/faq-response.md` | Request asks for answer set, policy clarification, or recurring Q&A |
| Org Change Announcement | `references/org-change-announcement.md` | Request announces a promotion, hire, restructure, leadership transition, or role change |
| General Internal Update | `references/general-comms.md` | Request does not clearly fit another format |

## Workflow

1. Identify communication type, audience, cadence, and intended outcome.
2. Load the matching reference template and required input checklist.
3. Gather missing context using concise clarification questions when needed.
4. Draft communication with strong structure, concrete details, and explicit next steps.
5. Tighten language for readability, tone consistency, and scannability.
6. Provide final message plus assumptions used.

## Reference Guide

| Topic | Reference | Load When |
|---|---|---|
| 3P Update Format | `references/3p-update.md` | User asks for periodic status update with progress/plan/problems |
| Internal Newsletter | `references/company-newsletter.md` | User asks for company-wide or org-wide roundup |
| FAQ Writing | `references/faq-response.md` | User asks for internal Q&A or policy clarifications |
| Org Changes and Sensitive Changes | `references/org-change-announcement.md` | Request announces a people or structure change; read its Sensitive Changes section for restructures, departures, and anything affecting jobs |
| General Internal Messaging | `references/general-comms.md` | User asks for internal communication without strict format |

## Tone Rubric

Check the draft against these before finalizing.

| Audience / type | Tone | Avoid |
|---|---|---|
| Status update to leaders | Direct, evidence-based, neutral | Reassurance without data |
| Company newsletter | Warm, informative, grounded | Slogans, hype |
| FAQ | Plain, literal, helpful | Legalistic phrasing, evasion |
| Promotion or hire | Appreciative, specific, restrained | Superlatives, jokes |
| Restructure or departure | Honest, calm, respectful | Euphemism, spin, celebration |

## Constraints

## MUST DO

- Select a communication format before drafting.
- Include audience-specific context and why the update matters now.
- Use short sections, clear headings, and concrete action items.
- Separate facts, decisions, risks, and asks.
- Call out owners and timelines when next steps exist.
- State assumptions whenever details are inferred. Leave a bracketed slot for any date, name, owner, or reason the user has not supplied instead of inventing a default.

## MUST NOT DO

- Do not use vague status language without evidence.
- Do not bury risks or blockers in dense paragraphs.
- Do not overuse hype, slogans, or promotional tone.
- Do not invent named stakeholders, teams, or dates.
- Do not omit calls to action when action is required.
- Do not produce a format that differs from the selected template.

## Output Requirements

1. Communication title and selected format.
2. Final communication body in the chosen template structure.
3. Action items list (if applicable) with owner and timing.
4. Assumptions and gaps: inferred details and bracketed slots still to fill.

## Knowledge Reference

3P updates, internal newsletter structure, FAQ writing, stakeholder communication, change communication, organizational announcements, risk communication, executive updates
