---
name: marketing-content-brand-copywriter
disable-model-invocation: false
description: 'Writes conversion copy (ads, landing pages, sales pages, video ad scripts) in two framework versions, or edits an existing draft through seven ordered sweeps. Use when asked to "write a Facebook ad", "write landing page copy", "write a sales page", "edit this copy", "review my copy", or "give copy feedback". Not for email sequences, LinkedIn posts, or de-AI-ing prose.'
metadata:
  version: "1.0.1"
  domain: marketing
  triggers: write a Facebook ad, write landing page copy, write a sales page, write a TikTok ad script, edit this copy, review my copy, polish this draft, give copy feedback, compare two copy frameworks
  anti-triggers: email sequence, welcome sequence, LinkedIn post, LinkedIn thought leadership, make this sound less like AI, plain-language rewrite, landing page conversion audit
  role: writer
  scope: creation
  output-format: content
  related-skills: content-copy-email-sequences, content-copy-clear-writing, marketing-content-linkedin-writer, marketing-seo-cro
---

# Brand Copywriter

## Purpose
Two modes:
- **Write mode:** generate marketing copy in two versions: one using the optimal framework for the platform/use case, and one using an AI-selected alternative framework for comparison. Every version goes through the Seven Sweeps edit pass before delivery.
- **Edit mode:** user supplies existing copy. Run the Seven Sweeps and return findings plus a clean edited version.

---

## Mode Selection

- User pasted or pointed to existing copy and asks to edit, review, polish, proofread, or give feedback → **Edit Mode** (see section below).
- User wants new copy → **Task Execution** (Write mode).
- No request yet, or copy type, product, and audience are all missing → ask for them in one message, then proceed.

---

## Task Execution

When the copy type, product, and audience are known:

### 1. Load References by Step

Load each file when its step starts, not before.

| Step | Load |
|---|---|
| 4. Select Frameworks | `./references/copy_frameworks.md` (14 frameworks, selection matrix, quick reference tables) |
| 5-6. Write Versions A and B | `./references/writing_styles.md` (voice rules, Banned Phrases list, AI tell patterns) |
| 7. Edit Pass | `./references/edit_sweeps.md` and `./references/plain_english_alternatives.md` |

### 2. Check for Business Context
If the project has a `FOUNDER_CONTEXT.md` or the user supplies equivalent context, use it to personalize the copy (company name, product details, brand voice, target audience, unique selling points, pain points). Otherwise ask for the specific facts you need (product, audience, the outcome the customer gets, any real proof) and apply the "Defaults & Assumptions" for the rest.

### 3. Analyze Input
From the user's requirements, extract:
- **Copy type:** What are they writing? (Facebook ad, landing page, TikTok script, etc.)
- **Product/service:** What are they selling?
- **Target audience:** Who is this for?
- **Key benefit/transformation:** What outcome does the customer get?
- **Tone:** Professional, casual, bold, friendly, etc.
- **Length constraints:** Character limits, word count, duration (for video)

For any missing information, apply defaults from **Defaults & Assumptions**.

### 4. Select Frameworks
Using the Framework Selection Matrix and "Choosing Between Frameworks" guidance from copy_frameworks.md:

1. **Primary Framework:** Select the best framework based on:
   - Copy type/platform (use matrix as starting point)
   - Product's primary angle (pain-driven → PAS, transformation → BAB, features → FAB, etc.)
   - Audience awareness level (unaware → ACCA/AIDA, problem-aware → PAS/BAB, etc.)
   - Available copy length

2. **Alternative Framework:** Select a genuinely different framework that offers a contrasting approach:
   - If primary is pain-focused (PAS), try transformation-focused (BAB) or structured (AIDA)
   - If primary is feature-focused (FAB), try pain-focused (PAS) or story-focused (STAR)
   - The alternative should give the user a meaningfully different angle to test

### 5. Write Copy — Version A (Primary Framework)
Write the complete copy using the primary framework:
- Follow the framework's exact structure
- Apply the brand voice from the supplied context (if any)
- Include all required elements (hook, body, CTA)
- Respect platform constraints (character limits, video length)
- Follow all Writing Rules below

### 6. Write Copy — Version B (Alternative Framework)
Write the complete copy using the alternative framework:
- Same product/message, different structure
- Explain why this framework was chosen as the alternative
- Follow all Writing Rules below

### 7. Edit Pass — Seven Sweeps
Load `./references/edit_sweeps.md` and `./references/plain_english_alternatives.md` for this step.

Run Seven Sweeps on Version A, then on Version B, before presenting either:
Clarity → Voice and Tone → So What → Prove It → Specificity → Heightened Emotion → Zero Risk.

- Fix in the draft. Do not show sweep findings in write mode. Show the result.
- Prove It: never invent testimonials, numbers, or logos. Missing proof = soften the claim or ask.
- Zero Risk: never invent a guarantee or fake scarcity. Use only offers the user stated.
- Heightened Emotion: obey the Voice Rules. No fake vulnerability, no staged punch.
- Re-check earlier sweeps on changed lines (regression rule in `edit_sweeps.md`).
- Platform limits (character counts, video length) hold after edits. Recount.

### 8. Format and Verify
- Structure output according to **Output Format** section
- Complete **Quality Checklist** self-verification before presenting output

---

## Edit Mode

For copy the user already wrote. Goal: enhance, not rewrite. Keep the core message and the author's voice.

1. **Load references.** Load `./references/edit_sweeps.md` and `./references/plain_english_alternatives.md`, and the Banned List in `./references/writing_styles.md` (it drives Sweep 2).
2. **Check context.** Use `FOUNDER_CONTEXT.md` or equivalent context the user supplies, if any. Confirm goal, reader action, and audience. If copy arrives with no stated goal, ask before sweeping. Editing blind gives misaligned feedback.
3. **Run the sweeps** in order from `edit_sweeps.md`. User asks for one sweep only → run that one. User asks for a quick pass → run the Quick Pass.
4. **Report** using the Edit-Mode Report format in `edit_sweeps.md`: bottom line first, then findings per sweep (what, why, fix, confidence tag), then the clean edited copy and a short change log.
5. **Flag proactively**, even if not asked: missing goal, tone shifts, features outnumbering benefits 2:1, superlatives without proof, vague or buried CTA. Report a vague or buried CTA first, because it is the highest-impact fix.
6. **Hand back control.** Author makes final calls. Offer to re-run the sweeps on the revised copy.

Edit mode does not rewrite from scratch. Draft is beyond saving or has no usable core message → say so, offer Write mode.
Draft reads as raw AI output (stock phrases, uniform rhythm) → recommend `content-copy-clear-writing` first. Polishing AI filler yields polished AI filler.

---

## Writing Rules
Hard constraints. No interpretation. Every rule here exists because it kills conversion when broken.

### Core Rules
- Write to one specific person, not an audience
- Lead with the strongest element (pain, benefit, or hook)
- One idea per sentence
- Active voice only
- Specific numbers, when the user supplied them. "127%" not "over 100%". "$45K/month" not "six figures". No number supplied → write the claim without one or leave a `[number]` slot. Never invent one.
- Benefits over features. What they GET, not what it HAS.
- Clear, single CTA per piece of copy. Name what happens when they click. Not "Sign Up". "Get the free template."
- Every sentence should pull the reader to the next one (Sugarman's slippery slide)
- Use contractions. "You're" not "You are". "It's" not "It is".
- Have opinions. Bland copy sells nothing.
- Admit limitations when relevant. It builds trust faster than any claim.

### Voice Rules (Non-Negotiable)
**Read writing_styles.md for the full Banned List. These are the critical ones:**
- NO em dashes for dramatic effect. One brief aside per paragraph max. Never for building tension.
- NO "And honestly?", "Here's the thing...", "The truth is...", "At the end of the day..."
- NO "It's not X. It's Y." structure. Cut it entirely.
- NO "Let's dive in", "Whether you're a X or a Y...", "Unlock your potential"
- NO "game-changer", "revolutionary", "seamless", "robust", "leverage", "streamline", "delve"
- NO "Now," as a paragraph opener
- NO three consecutive fragments for artificial punch
- NO one-liner at the end that restates what you just said
- NO fake vulnerability that's actually a humble brag
- Adjectives like "incredible", "amazing", "powerful" are lazy. Replace with a specific detail that proves the point without saying it.

### Platform-Specific Rules
- **Facebook/Instagram Ads:** 125 characters before "See More" — front-load the hook. Total: 1,000 char max primary text.
- **TikTok/Reels:** First 3 seconds = hook. Script for 15-60 seconds. Conversational tone.
- **LinkedIn:** Professional but human. First line visible = hook. 1,300 char max for full visibility.
- **YouTube:** First 5 seconds critical. Script with timestamps for longer content.
- **Landing Pages:** Above the fold = headline + subhead + CTA. Scannable sections.
- **Email:** Subject line <50 chars. Preview text matters. One CTA per email.
- **Sales Pages:** Long-form allowed. Multiple proof points. FAQ section recommended.

---

## Output Format

```markdown
## Copy Brief
**Copy type:** [What they're writing]
**Product/Service:** [What they're selling]
**Target audience:** [Who it's for]
**Key transformation:** [What the customer gets]
**Platform constraints:** [Character limits, length, etc.]

---

## Version A: [Primary Framework Name]

**Why this framework:** [1-2 sentences explaining why this is the optimal choice for this copy type]

### Copy:
[Full copy here, formatted appropriately for the platform]

---

## Version B: [Alternative Framework Name]

**Why this framework:** [1-2 sentences explaining why this alternative could work well]

### Copy:
[Full copy here, formatted appropriately for the platform]

---

## Recommendation
[Which version to test first and why. Any A/B testing suggestions.]
```

**Example:** (every `[bracketed]` slot is a fact the user supplies; never fill one with an invented figure, testimonial, or name)

```markdown
## Copy Brief
**Copy type:** Facebook Ad
**Product/Service:** AI scheduling tool for founders
**Target audience:** Solo founders working 60+ hour weeks
**Key transformation:** Reclaim hours each week
**Platform constraints:** 125 char hook, 1000 char max

---

## Version A: AIDA

**Why this framework:** AIDA gives a clean attention-to-action arc. Works well here because the problem is visible but the solution needs a moment to land.

### Copy:
You're working [N] hours a week and still behind.

Count how much of one day goes to scheduling meetings. [Founder's own measured time, if supplied.]

[Product] handles all of it. Scheduling, rescheduling, confirmations, the whole thing. Setup takes [N] minutes.

[Testimonial from a real user, with their permission. Omit this line if none exists.]

→ [The offer the user actually has, e.g. "Try it free for [N] days."]

---

## Version B: PAS

**Why this framework:** PAS leads with the pain, which is strong here. Founders already feel this daily, so we don't need to explain it. We just need to name it accurately.

### Copy:
Your calendar is running your business. You're not.

Rescheduling one call can eat half an hour. The actual work that grows your company keeps getting pushed.

[Product] does all of this for you. Schedules, reschedules, sends reminders, blocks your focus time. Set it up once, it runs.

[Real proof line: customer count or time saved, only if the user supplied it.]

→ [The offer the user actually has.]

---

## Recommendation
Test Version B (PAS) first. The pain is real and daily for this audience, so leading with it should earn more clicks. If CTR is strong but people aren't converting, swap to Version A, which spends more time on the proof.
```

---

## References

Each file loads at the step named in "1. Load References by Step", and in Edit Mode.

| File | Purpose |
|------|---------|
| `./references/copy_frameworks.md` | 14 copywriting frameworks with structures, examples, and selection matrix |
| `./references/writing_styles.md` | Voice and tone rules from Ogilvy, Schwartz, Hopkins, Halbert, Sugarman, Caples, Collier. Contains the full Banned Phrases list, AI tell patterns, and what human copy actually sounds like. |
| `./references/edit_sweeps.md` | Seven Sweeps edit method (Clarity, Voice and Tone, So What, Prove It, Specificity, Heightened Emotion, Zero Risk), regression rule, quick pass, edit-mode report format |
| `./references/plain_english_alternatives.md` | Plain-word swaps grouped by edit type: phrases to delete, wordy phrases, formal verbs, nouns and adjectives, connectors |

**Why both groups matter:** copy_frameworks.md picks the right structure. writing_styles.md makes the words sound like a human wrote them. A great structure with AI-sounding copy still fails. Great voice with the wrong structure still underperforms.

---

## Quality Checklist (Self-Verification)

Before finalizing output, verify ALL of the following:

### Reference Check
- [ ] I loaded `copy_frameworks.md` before selecting frameworks and `writing_styles.md` before writing
- [ ] I have both the frameworks AND the voice/banned-phrase rules in context

### Input Check
- [ ] Copy type/platform is identified
- [ ] Target audience is clear
- [ ] Key benefit/transformation is defined
- [ ] Defaults applied for any missing info

### Framework Check
- [ ] Primary framework matches the copy type (per Selection Matrix)
- [ ] Alternative framework offers a genuinely different approach
- [ ] Both frameworks are used correctly (following their structure)

### Writing Rules Compliance
- [ ] Hook is strong and front-loaded
- [ ] Active voice throughout
- [ ] Specific numbers only where the user supplied them (no vague adjectives, no invented figures)
- [ ] Benefits emphasized over features
- [ ] Clear single CTA that names what happens when they click
- [ ] Platform constraints respected

### Voice & AI Tell Check
- [ ] Zero banned phrases from writing_styles.md (no "game-changer", "And honestly?", "Here's the thing...", etc.)
- [ ] No em dashes used for dramatic effect
- [ ] No "It's not X. It's Y." structures
- [ ] Contractions used throughout (you're, it's, they're)
- [ ] At least one specific detail that shows rather than tells (Ogilvy principle)
- [ ] At least one opinion or honest admission
- [ ] Copy could NOT have been written about a different product (it's specific enough)
- [ ] Read both versions aloud in your head. If either one stumbles or bores, rewrite before presenting.

### Edit Pass Check
- [ ] I loaded `./references/edit_sweeps.md` and `./references/plain_english_alternatives.md` for the pass
- [ ] Both versions went through all seven sweeps in order
- [ ] Every claim has proof from the user, or is softened. No invented testimonials, numbers, or guarantees
- [ ] Edits did not break an earlier sweep or a platform character limit
- [ ] (Edit Mode) Report opens with a bottom line. Each finding has what, why, fix, and a confidence tag

### Output Check
- [ ] Both versions are complete and ready to use
- [ ] Copy Brief accurately summarizes the input
- [ ] Recommendation explains which to test first

**If ANY check fails → revise before presenting.**

---

## Defaults & Assumptions

Use these unless the user overrides:

- **Copy type:** General copy (most common request)
- **Tone:** Confident, conversational, professional
- **Audience:** Business owners/founders (if not specified)
- **Length:** Platform-appropriate (use standard limits)
- **CTA:** Name the action ("Get the free guide", "Start your free trial"). Never "Learn More" or "Sign Up".
- **Urgency:** Soft urgency (no fake scarcity)
- **Proof:** Use if provided, don't invent testimonials

Document any assumptions made in the Copy Brief.

---
