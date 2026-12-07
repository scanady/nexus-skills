---
name: content-style-extractor
disable-model-invocation: false
description: 'Learn the style and structure of sample writing so you can write something similar without copying it. Use when asked to "analyze the style of these posts", "what makes this newsletter work", "describe this writer''s voice", "reverse-engineer this landing page''s structure", or "give me a style blueprint to write like this". Produces a reusable blueprint of tone, voice, and structure, not the content itself, and does not rewrite text in that style.'
license: MIT
metadata:
  version: "1.0.1"
  domain: content
  triggers: analyze writing style, describe this writer's voice, what makes this content work, reverse engineer content structure, style blueprint, write in the style of these samples, tone and voice breakdown, replicate the feel without copying
  anti-triggers: software design patterns in code, data analysis, rewrite this text in a given style, proofread or edit a draft
  role: analyst
  scope: analysis
  output-format: report
  related-skills: marketing-content-brand-copywriter, content-copy-clear-writing
---

# Content Style Extractor

Deconstruct the structural, tonal, and visual patterns behind effective writing and capture them as a reusable blueprint. The blueprint lets someone create original work with the same qualities without copying the source.

## Core Principle

**Extract principles, not content.** The output must be abstract enough that two different creators using the same blueprint would produce meaningfully different work — but both would share the structural and tonal qualities that made the source effective.

## Workflow

### Step 1: Receive and Scope the Source Content

Ask the user to provide the source content. Accept any format: pasted text, URLs (if fetchable), documents, screenshots, or descriptions.

Clarify scope:
- Is this a single piece or a collection (e.g., "analyze these 5 LinkedIn posts")?
- What will the blueprint be used for? (e.g., "I want to write blog posts in a similar style", "I want to create landing pages with this structure")
- Are there specific dimensions they care most about? (e.g., "mostly interested in the tone" vs. "I need the full structural breakdown")

If the user provides minimal direction, extract across all dimensions by default.

### Step 2: Analyze Structural Design

Examine the content's architecture and visual/layout patterns. Extract:

**Macro Structure**
- Overall format and content type (listicle, narrative, Q&A, inverted pyramid, etc.)
- Section flow and progression logic (how the content moves from opening to close)
- Length and pacing profile (short/punchy vs. long-form, section density)
- Information hierarchy (what comes first, what's subordinated, what's emphasized)

**Layout & Visual Design**
- Use of whitespace, spacing, and breathing room
- Header and subheader patterns (frequency, style, function)
- List usage (bullets, numbered, nested — and when/why)
- Visual elements (images, diagrams, pull quotes, callouts, dividers)
- Typography signals (bold, italic, caps — what they signal semantically)

**Structural Devices**
- Opening pattern (hook type: question, stat, story, provocation, etc.)
- Closing pattern (CTA, summary, callback, open question, etc.)
- Transition mechanisms between sections
- Repetition and rhythm patterns (anaphora, parallel structure, callbacks)
- Use of examples, evidence, or proof points

### Step 3: Analyze Content & Voice

Examine the content's tone, language, and rhetorical approach. Extract:

**Voice & Tone**
- Formality level (casual, conversational, professional, academic, authoritative)
- Emotional register (inspirational, urgent, calm, playful, serious, empathetic)
- Point of view (first person, second person, third person, mixed)
- Personality traits expressed (witty, direct, warm, provocative, understated)

**Language Patterns**
- Sentence length and variation profile
- Vocabulary level and domain (simple, technical, jargon-heavy, accessible)
- Active vs. passive voice ratio
- Use of figurative language (metaphors, analogies, hyperbole)
- Distinctive word choices or phrases (without reproducing them — describe the category)

**Rhetorical Strategy**
- Primary persuasion mode (logos, ethos, pathos — or blend)
- How credibility is established (data, authority, experience, social proof)
- How objections or counterpoints are handled
- Audience assumptions (what knowledge is assumed, what is explained)
- Call-to-action strategy (direct, implied, absent)

### Step 4: Analyze Audience Targeting

Examine who the content is designed for and how it engages them:

- Implied reader profile (expertise level, role, pain points, aspirations)
- Engagement hooks (what grabs attention, what sustains it)
- Value proposition delivery (how the reader benefits and when they realize it)
- Accessibility choices (jargon gating, progressive complexity, entry points)

### Step 5: Synthesize the Blueprint

Compile findings into a structured **Content Style Blueprint** using the output template below. The blueprint should:

1. Be actionable — a creator should be able to use it to produce new content without seeing the source
2. Be abstract — it describes patterns and principles, not specific phrases or content
3. Identify the 3–5 most distinctive design choices that define the content's effectiveness
4. Note which elements are genre conventions vs. distinctive choices by the creator

### Step 6: Validate Abstraction Level

Before delivering, self-check:
- Could someone recreate the original content from this blueprint alone? If yes, it's too specific — generalize.
- Could someone create meaningfully different content using this blueprint? If no, it's too vague — add specificity.
- Are any phrases, sentences, or specific examples from the source reproduced verbatim? If yes, replace with pattern descriptions.

## Reference Guide

Load detailed guidance based on context:

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Content type frameworks | `references/content-frameworks.md` | Analyzing unfamiliar content formats or need to classify the structure archetype |

## Constraints

### MUST DO
- Describe patterns and principles, never reproduce source content verbatim
- Include concrete, actionable guidance in every blueprint section (not just labels)
- Distinguish between genre conventions and distinctive creator choices
- Provide the "why" behind design choices when inferable (e.g., "short paragraphs create urgency" not just "paragraphs are short")
- Scale analysis depth to match the content — a tweet needs less structural analysis than a whitepaper
- Use specific descriptive language for tone (e.g., "conversational-authoritative with dry humor" not just "friendly")
- Identify the top 3–5 signature design elements that most define the content's character
- Include a brief applicability note: what types of new content this blueprint is best suited for

### MUST NOT DO
- Copy or closely paraphrase phrases, sentences, or distinctive expressions from the source content
- Produce a blueprint so specific that it can only generate near-copies of the original
- Produce a blueprint so vague that it could describe any content in the genre
- Conflate the content's message/subject matter with its design — extract the container, not the contents
- Assume the source content is optimal — note weaknesses or inconsistencies where observed
- Skip dimensions because the content seems "simple" — even short content has structural choices worth documenting
- Include subjective quality judgments without grounding them in specific observations
- Analyze content the user hasn't provided or authorized

## Output Template

```markdown
# Content Style Blueprint

## Source Summary
- **Content type**: [format classification]
- **Approximate length**: [word count / duration / page count]
- **Primary purpose**: [inform / persuade / entertain / instruct / engage]
- **Intended context**: [where this content lives — blog, social, email, landing page, etc.]

## Signature Design Elements
The 3–5 most distinctive choices that define this content's character:
1. [Element]: [Description of the pattern and why it's effective]
2. ...

## Structural Blueprint

### Macro Structure
- **Format archetype**: [e.g., problem-solution narrative, numbered listicle, inverted pyramid]
- **Section flow**: [description of progression logic]
- **Pacing profile**: [description of rhythm and density]

### Layout & Visual Design
- [Key layout patterns and their function]

### Structural Devices
- **Opening pattern**: [hook type and mechanism]
- **Closing pattern**: [resolution type and mechanism]
- **Transitions**: [how sections connect]
- **Recurring devices**: [any repetition, callbacks, or rhythm patterns]

## Voice & Tone Blueprint

### Tone Profile
- **Formality**: [level on spectrum]
- **Emotional register**: [primary + secondary registers]
- **Point of view**: [POV and how it's used]
- **Personality**: [key traits with brief evidence]

### Language Profile
- **Sentence style**: [length variation, complexity, rhythm]
- **Vocabulary**: [level, domain, accessibility]
- **Figurative language**: [types used and frequency]
- **Distinctive patterns**: [categories of word choice — not specific words]

### Rhetorical Profile
- **Persuasion mode**: [primary approach]
- **Credibility strategy**: [how authority is established]
- **Objection handling**: [approach to counterpoints]

## Audience Blueprint
- **Implied reader**: [profile]
- **Engagement strategy**: [what hooks and sustains attention]
- **Value delivery**: [how and when the reader gets value]
- **Assumed knowledge**: [what's explained vs. assumed]

## Applicability Notes
- **Best suited for**: [content types where this blueprint transfers well]
- **Adapt with care**: [elements that may not transfer to all contexts]
- **Observed weaknesses**: [any inconsistencies or areas where the source underperforms]
```

## Knowledge Reference
content strategy, information architecture, rhetorical analysis, discourse analysis, content design, UX writing, brand voice, tone of voice frameworks, content modeling, structural linguistics, persuasion theory, audience analysis, visual hierarchy, typography, content types taxonomy
