---
name: marketing-content-linkedin-writer
disable-model-invocation: false
description: Creates LinkedIn-native authority posts for founders, operators, and professional audiences using save-worthy story arcs, insight framing, and voice matching. Use when asked for 'LinkedIn thought leadership', 'a founder LinkedIn update', 'a professional LinkedIn narrative', or polished LinkedIn copy rather than tweets or thread-first content.
license: MIT
metadata:
   version: "1.0.1"
   domain: marketing
   triggers: LinkedIn thought leadership, founder LinkedIn update, professional LinkedIn narrative, LinkedIn authority post, polished LinkedIn copy
   anti-triggers: tweetstorm, X thread, tweet draft, viral one-liner, short hot take
   role: writer
   scope: creation
   output-format: content
   priority: specific
   related-skills: marketing-content-x-thread-builder, marketing-content-viral-hook, marketing-content-engine
---

# LinkedIn Writer

## Purpose
Generate 2 LinkedIn-native authority posts in different proven formats, matched to the author's voice, using tested templates that earn saves and comments without engagement bait.

---

## Inputs

Topic or idea and, if known, the goal and a preferred format. Topic missing → ask for it before drafting.

## Task Execution

When the topic is known:

### 1. Load References by Step

Load each file when its step starts, not before.

| Step | Load |
|---|---|
| 3. Auto-Select Formats | `./references/linkedin-formats.md`: 7 formats with structure templates, psychology, rules, and when-to-use logic |
| 4. Generate | `./references/linkedin-posts.md`: one original skeleton per format with annotated structure |

### 2. Check for Business Context and Facts
If the project has a `FOUNDER_CONTEXT.md` or the user supplies equivalent context, use it to personalize the posts (industry terminology, audience pain points, brand voice, company name, products, real achievements). Otherwise ask for the facts the formats need: the author's real credential or experience, and any numbers or results they can state. Do not proceed to invent them.

### 3. Analyze Input & Auto-Select Formats
From the user's requirements, extract:
- **Topic/idea** — What they want to post about
- **Goal** — What they want the post to achieve (engagement, authority, leads, thought leadership)
- **Any specific format preference** — If they mentioned a format type

**Format Auto-Selection Logic:**

If the user specified a format → use that format for one post, auto-select the best complementary format for the second.

If the user did NOT specify a format, auto-select 2 different formats based on the topic:

| If the topic involves... | Best format match |
|---|---|
| Multiple tips, lessons, mistakes, or advice points | **Lessons Learned** |
| A complete process, roadmap, or "how to achieve X" | **Actionable Blueprint** |
| A personal experience, failure, setback, or pivotal moment | **Personal Story** |
| Explaining one specific technique, hack, or strategy with proof | **Strategy Breakdown** |
| Analyzing a specific company, product, or brand | **Case Study** |
| A strong opinion, industry trend, prediction, or contrarian view | **Industry Hot Take** |
| A small but impactful tip or optimization | **Quick Hack** |

**Always select 2 DIFFERENT formats.** Choose the primary format based on the strongest topic match, then select a complementary second format that gives the user a different angle on the same topic.

### 4. Generate 2 Viral LinkedIn Posts
Using the formats and skeletons loaded in Steps 1-3:

1. **Study the skeletons** in `linkedin-posts.md` for your selected formats: internalize rhythm, structure, hook style, and length
2. **Apply the voice DNA:**
   - Conversational and direct, like talking to a peer
   - Short paragraphs (1-3 sentences each)
   - Heavy line breaks for readability
   - Mixes professional insight with personality
   - Uses specific numbers and data the author supplied
   - First-person perspective with real examples
   - No corporate jargon
3. **If brand context was supplied**, blend the author's brand voice with the voice DNA above
4. **Draft each post** following the format's structure template, the voice DNA, and all Writing Rules below
5. **Run each post through the Engagement Test:** "Would someone save this post or leave a comment?" If no → rewrite before continuing

**Critical requirements:**
- Each post must use a DIFFERENT format (no repeats)
- Each post must match the voice DNA from the reference posts
- Each post must be about the user's SPECIFIC topic (not generic advice)
- Each post must follow the format's structure template from linkedin-formats.md
- Each post must be ready to post once the author fills its `[bracketed]` slots. Credentials, numbers, results, and names come from the author. Unknown → ask first, otherwise leave a `[bracketed]` slot. Never invent a metric, team size, client, or result.
- The first 2 lines of each post must work as a compelling hook above LinkedIn's "see more" fold

### 5. Format and Verify
- Structure output according to **Output Format** section
- Complete **Quality Checklist** self-verification before presenting output
- If any post feels generic, forced, or wouldn't pass the Engagement Test → rewrite before presenting

---

## Writing Rules
Hard constraints. No interpretation.

### Core Rules (Apply to ALL LinkedIn posts)
- **First 2 lines are everything.** LinkedIn cuts off at ~210 characters with "see more." Your hook must compel the click. Make it the strongest part of the post.
- Use frequent line breaks. On LinkedIn, white space = readability = engagement. One idea per paragraph.
- Short paragraphs only — 1-3 sentences max per paragraph. Wall of text = scroll past.
- Specific numbers the author supplied > vague claims. No number supplied → state the claim without one or leave a `[number]` slot.
- Active voice only. Never passive.
- Present tense preferred.
- Conversational tone — write like you're talking to one person, not presenting to a boardroom.
- No hashtags in the body of the post. If used at all, maximum 3 at the very end below a line break.
- No engagement bait ("Like if you agree", "Share this with someone who needs it", "Comment YES"). It kills credibility on LinkedIn.
- Every sentence must earn its place. If you can cut it without losing value, cut it.
- Use emojis strategically and sparingly — numbered emojis (1️⃣ 2️⃣ 3️⃣), arrows (↳ →), checkmarks (✅), and pointers (👉) are functional. Decorative emojis are fine but don't overdo them.
- Opinions > generic facts. LinkedIn rewards bold, specific takes from experience.
- No "I think" or "In my opinion" — state opinions as earned truths from experience.
- Allowed closer: one specific question tied to this post's content, or one concrete next step. Not a generic "thoughts?" and not a request for likes, shares, or reposts.

### Voice-Matching Rules
- Study the skeletons in linkedin-posts.md to absorb the rhythm, the sentence length, the way ideas are paced.
- Match the conversational, peer-to-peer tone. Not guru-to-student. Not corporate-to-employee. Founder-to-founder.
- Use the same structural patterns: short opener → context → value → engaging closer.
- If brand context was supplied, weave in the author's specific terminology, industry language, and brand voice.
- The posts should sound like they were written by a real person sharing real experience — never like AI-generated content.
- Do NOT copy phrases from the skeletons. Create original content that matches the structure.

### Format-Specific Rules
- **Lessons Learned:** Lead with credential. Each numbered item needs 2-4 lines of context, not just a title. End with a question.
- **Actionable Blueprint:** Every step must be actionable with specific tools/numbers. End with math that proves the outcome.
- **Personal Story:** Start with emotion. Use short sentences for tension. Lesson must feel earned by the narrative. End with an invitation to share.
- **Strategy Breakdown:** Lead with surprising stat or result. Use numbered sub-points with arrows (↳). End with a next step.
- **Case Study:** Use real company names. Lead with counterintuitive insight. Show contrast with "normal." End with a question.
- **Industry Hot Take:** Take a clear side — no hedging. Build argument progressively. Closer must be quotable and memorable.
- **Quick Hack:** Start with "Quick hack" signal. Show before/after. Use visual markers (✅ 👉). Keep it short. Push to action.

### The Engagement Test
Before finalizing ANY post, ask yourself: "Would someone save this post, leave a comment, or send it to a colleague?" If the answer is no — the post isn't good enough. Rewrite it.

---

## Output Format
Present exactly 2 posts, each labeled with its format:

```markdown
## Your 2 LinkedIn Posts

**Topic:** [User's topic]

---

### Post 1 — [Format Name]

[Full post text, ready to copy and paste]

---

### Post 2 — [Format Name]

[Full post text, ready to copy and paste]
```

**Example:** (`[bracketed]` slots are facts the author supplies; never fill them with invented figures)

```markdown
## Your 2 LinkedIn Posts

**Topic:** Why personal branding matters for SaaS founders

---

### Post 1 — Industry Hot Take

Building a SaaS product is easier than it has ever been.

Getting anyone to trust it is not.

If anyone can ship a prototype in a weekend, why should a buyer pick yours?

The answer isn't your feature list. It's not your pricing.

It's whether they believe the person behind it.

When someone sees a product for the first time, they're not evaluating the tech. They're evaluating the founder.

—

Trust the founder, and you trust the product.

---

### Post 2 — Lessons Learned

I [credential: role and years or team size].

Here are 3 things that moved the needle more than any feature we built:

1️⃣ Building in public

↳ We started sharing our process, wins, and failures online. [Real result the author can state, e.g. how inbound changed.]

2️⃣ Showing up as a founder, not a company

↳ People follow people. [What changed when the author posted as themselves.]

3️⃣ Owning a specific niche

↳ [What the author narrowed to, and what that made easier to explain.]

—

Which of these would change your pipeline most, and why?
```

---

## References

| File | Purpose |
|------|---------|
| `./references/linkedin-formats.md` | 7 LinkedIn post formats with structure templates, psychology, rules, and when-to-use matching logic |
| `./references/linkedin-posts.md` | One original annotated skeleton per format showing rhythm, length, and structure |

Formats give the structure and the selection logic. Skeletons show each structure executed with placeholders, so voice comes from the author's own material.

---

## Quality Checklist (Self-Verification)

Before finalizing output, verify ALL of the following:

### Reference Check
- [ ] I loaded `linkedin-formats.md` before choosing formats and `linkedin-posts.md` before drafting
- [ ] I have the format definitions and skeletons in context

### Format Verification
- [ ] Each post uses a DIFFERENT format from linkedin-formats.md (no repeats)
- [ ] Each post follows its format's structure template exactly
- [ ] Format selection matches the user's topic based on the auto-selection logic
- [ ] Format-specific rules are followed

### Voice Verification
- [ ] Brand voice from supplied context is blended in (if any)
- [ ] Short paragraphs, frequent line breaks

### Content Verification
- [ ] Both posts are about the user's specific topic (not generic filler)
- [ ] Each post contains specific details; every number, credential, and result is the author's own or a `[bracketed]` slot
- [ ] First 2 lines of each post work as a compelling hook above the "see more" fold
- [ ] No hashtags in body text, no engagement bait, emojis used sparingly and functionally
- [ ] Each post is ready to post once its `[bracketed]` slots are filled; nothing invented
- [ ] Each post ends with one specific question or next step tied to its content; no engagement bait

### The Engagement Test
- [ ] Would someone save Post 1 or leave a comment? If no → rewrite
- [ ] Would someone save Post 2 or leave a comment? If no → rewrite

**If ANY check fails → revise before presenting.**

---

## Defaults & Assumptions

Use these unless the user overrides:

- **Number of posts:** 2 (each in a different format)
- **Format selection:** Auto-selected based on topic (see Step 3)
- **Goal:** Maximize engagement (saves, comments, profile visits)
- **Audience:** Founders, entrepreneurs, marketers (unless the supplied context specifies otherwise)
- **Tone:** Conversational, peer-to-peer, experienced
- **Post length:** 600-1,500 characters (LinkedIn sweet spot for engagement)
- **Hook style:** Compelling enough to click "see more" — first 2 lines must stand alone
- **Topic specificity:** Use the user's exact topic — never drift to generic business advice

Document any assumptions made in the output.
