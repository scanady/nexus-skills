---
name: design-research-ux-researcher
disable-model-invocation: false
description: Plan, run, and synthesize user research so design decisions rest on evidence from real users — interviews, usability tests, personas, journey maps, insight synthesis. Use when asked to "plan user research", "run a usability test", "create personas", "map the journey", or "why do users struggle with this". Learns from users; to design or review the product itself, use design-ux-application.
license: MIT
metadata:
  author: nexus-agents
  version: "1.0.1"
  domain: design
  triggers: recruit research participants, write a screener, synthesize interview notes, build an affinity map, jobs to be done analysis, plan a diary study, run a card sort, analyze usability test results, turn research into recommendations
  role: researcher
  scope: design
  output-format: document
  related-skills: design-ux-application, marketing-intel-segmentation, product-discovery-spec-toolkit
---

# Design Research: UX Researcher

End-to-end research from study design through validated design recommendations.

## Workflow

### 1. Scope the Research

Define before recruiting or designing anything.

Clarify:
- Research question: what must be learned, what is already known
- Research type: generative (discover unknowns) vs evaluative (test known design)
- Methods appropriate to question and timeline
- Target participant criteria
- Success definition: what decision does this research enable

Output: research brief (question, method, participants, timeline, decision it enables).

### 2. Select Research Methods

Match method to question and constraint.

| Goal | Method | When |
|---|---|---|
| Understand behavior and motivation | User interviews (semi-structured) | Discovery phase |
| Observe real usage in context | Contextual inquiry / diary study | Naturalistic settings |
| Evaluate design usability | Moderated usability testing | Design validation |
| Measure task success at scale | Unmoderated usability testing | Post-launch or large N |
| Map mental models | Card sorting (open/closed) | IA and nav design |
| Prioritize needs | Survey + conjoint / Kano analysis | Roadmap decisions |
| Quantify behavior | Analytics + session recording | Behavioral baseline |

Mixed methods: pair qualitative (why) with quantitative (how many) when research decision warrants it.

### 3. Design the Study

Write study artifacts before any participant contact.

Artifacts to produce:
- Screener criteria and questions
- Discussion guide or task script (usability)
- Consent form and NDA language (if needed)
- Success metrics or observation framework

Discussion guide rules:
- Open-ended questions first, specific follow-ups later
- No leading questions ("Do you find X difficult?" → "Walk me through what happened when you tried X")
- Build in silence tolerance — 5-second pause before probing

### 4. Execute Research

Conduct sessions and capture data.

Interview best practices:
- Record with consent; never rely on notes alone
- Separate observation from interpretation in real-time notes
- Use probes: "Tell me more", "What did you expect?", "What would you do next?"
- Note exact language — user vocabulary matters for copy and findability

Usability test best practices:
- Think-aloud protocol for moderated sessions
- Define tasks as goals, not steps ("Find a flight to Chicago" not "Click the search bar")
- Observe hesitation, backtracking, silence — not just task completion
- Record SUS score or task success rate for benchmarking

### 5. Synthesize Findings

Move from raw data to insight structure.

Process:
1. Transcribe or tag recordings with observation codes
2. Affinity mapping: cluster observations into themes
3. Identify patterns: frequency + severity for usability issues; recurring themes for discovery
4. Separate observations (what happened) from insights (what it means) from recommendations (what to do)

Frameworks:
- Jobs To Be Done: functional job, emotional job, social job
- Pain/Gain/Job map for journey analysis
- Opportunity scoring: importance × (importance − satisfaction)

### 6. Build Personas

Generate personas from synthesized data, not intuition.

Manual persona construction:
- Minimum viable sample: 5+ interviews per distinct user segment
- Each persona = one dominant behavioral archetype, not demographic average
- Required fields: name/role, goals, frustrations, key behaviors, representative quote, design implications
- Confidence score: low (<5 users), medium (5–15), high (15+)

Persona quality checks:
- Grounded in specific observed behaviors, not assumed traits
- Frustrations come from direct quotes or observed failure states
- Design implications are actionable, not generic ("needs better UX")

### 7. Map the Journey

Chart experience across time and touchpoints.

Journey map structure:
- Phases: stages of the experience from trigger to outcome
- Actions: what the user does at each phase
- Thoughts: what they are thinking (use direct quotes where available)
- Feelings: emotional high/low points (use data from interviews, not assumption)
- Opportunities: design openings at low points or friction moments

Variants:
- Current-state map: documents existing experience
- Future-state map: illustrates desired experience after design changes
- Service blueprint: adds back-stage processes and systems visible to the team, not user

### 8. Validate and Recommend

Close the loop between research and design.

Deliverable structure:
1. Research question restated
2. Key findings (3–5 max; ranked by impact)
3. Supporting evidence per finding (quotes, clips, data)
4. Design recommendations (linked 1:1 to findings)
5. Confidence level per recommendation
6. Open questions for follow-on research

Presentation rule: lead with implications for the team, not the research process. Stakeholders need "therefore do X", not "we ran N sessions".

When findings move into design, hand the recommendations to `design-ux-application` (logged-in products) or `design-web-impactful` (marketing sites).

## Reference Guide

| Topic | Reference | Load When |
|---|---|---|
| Persona template | `references/personas.md` | Step 6: writing up personas from research evidence |
| Journey map template | `references/journey-maps.md` | Step 7: mapping stages, moments, emotions, and pain points |
| Application UX design | `design-ux-application` skill | Research transitions to design |

## Constraints

### MUST DO
- Define research question and decision it enables before selecting methods
- Separate observations from interpretations from recommendations in all outputs
- Ground personas in observed behavioral data, not demographic assumptions
- Include direct user quotes as evidence for every key finding
- Assign confidence levels to recommendations based on sample size and method rigor
- Use think-aloud protocol for moderated usability sessions
- Score usability issues by frequency and severity before prioritizing
- Note participant sample size and method in every deliverable
- Pseudonymize participants in deliverables and share raw recordings or transcripts only with the people the consent covers

### MUST NOT DO
- Never create personas from stakeholder assumptions without user data
- Never lead participants with solution-framing questions during interviews
- Never present observations as insights without synthesis step
- Never recommend design changes without traceable finding as source
- Never combine multiple distinct behavioral archetypes into one persona
- Never skip screener criteria — wrong participants invalidate findings
- Never report task completion rate without defining what "completion" means upfront
- Never generate journey maps from assumption alone without research validation

## Output Checklist

1. Research brief: question, method, participants, decision enabled
2. Study artifacts: screener, discussion guide or task script
3. Synthesized findings: observations → themes → insights (affinity map or equivalent)
4. Personas: archetype-based, data-grounded, with design implications
5. Journey map: phases, actions, feelings, opportunities
6. Recommendations report: findings → evidence → recommendations → confidence levels
