---
name: marketing-content-viral-hook
disable-model-invocation: false
description: 'Writes the opening line of a social post, thread, or video from proven hook patterns, and writes comment-to-get giveaway posts that offer a free resource for a comment. Use when asked to "write a hook", "first line for my post", "stop-the-scroll opening", "opening for my video", "lead magnet post", or "give-away post, comment a word to get it". Not for full posts, threads, or LinkedIn narratives.'
metadata:
  version: "1.1.0"
  domain: marketing
  triggers: write a hook, first line for my post, stop-the-scroll opening, opening line for a video, hook options for a thread, lead magnet post, comment WORD to get the resource, free resource giveaway post
  anti-triggers: write the full LinkedIn post, write an X thread, tweetstorm, content calendar, repurpose this article, email sequence
  role: writer
  scope: creation
  output-format: content
  related-skills: marketing-content-linkedin-writer, marketing-content-x-thread-builder, marketing-content-engine
---

# Viral Hook Creator

## Purpose
Two modes:
- **Hook mode (default):** 3-5 hook options for the opening of a post, thread, or video, each from a different proven psychological pattern. Optimized for X, LinkedIn, Instagram, TikTok.
- **Lead-magnet post mode:** two ready-to-edit posts (quick and detailed) that open with a hook and offer a free resource to readers who comment a trigger word.

Request asks for a giveaway of a free resource in exchange for a comment, or says "lead magnet post" → lead-magnet post mode. Everything else → hook mode. Request asks for a full post or thread → write the hook, then name `marketing-content-linkedin-writer` or `marketing-content-x-thread-builder` for the rest.

---

## Facts Rule (both modes)
Never assert a credential, analysis, result, price, or named endorsement the user did not state. Patterns that need a credential or number ("I analyzed [N] ...", "I run a [N]-person ...", "[Name] uses this ...") are filled only from facts the user supplied. If the fact is missing, ask for it, switch to a pattern that needs none, or leave a bracketed slot such as `[N]`. Every example in the references is an illustrative template, not a real claim.

A hook must be delivered by the content under it. If the post does not contain the secret, mistake, or number the hook promises, rewrite the hook.

---

## Hook Mode

### 1. Check for Business Context (Optional)
If the project has a `FOUNDER_CONTEXT.md` or the user supplies equivalent context, use it (industry terms, audience pain points, brand voice, real authority metrics). Otherwise ask for the topic and any real proof the hook can use, and apply "Defaults & Assumptions".

### 2. Analyze Input
Extract:
- Content topic/theme
- Target platform (X, LinkedIn, Instagram, TikTok, general)
- Goal (awareness, education, engagement, conversion)
- Target audience
- Available real social proof (stats, achievements, research the user gave you)

For missing information, apply the defaults below.

### 3. Load References and Generate
Load at this step:

| Need | Load |
|---|---|
| Choosing and filling patterns (always) | `./references/hook-patterns.md`: 19 patterns with templates and the Pattern Selection Matrix |
| Adding intensity words | `./references/trigger_words.md`: four trigger-word categories with usage rules |

1. **Select patterns** using the Pattern Selection Matrix (goal + platform).
2. **Draft each hook** from the pattern template, using only facts from the Facts Rule.
3. **Add a trigger word** (1-2 at most) where it fits naturally and the content delivers on it. Skip it when it would sound forced.
4. **Make each hook use a different pattern.**
5. Follow the Writing Rules below.

### 4. Format and Verify
Output per "Output Format", then run the Quality Checklist.

---

## Lead-Magnet Post Mode

A comment-to-get post offers a free resource (framework, checklist, template, guide) to readers who comment a trigger word, then sends it by DM or reply.

**Policy note (say it once in the output):** LinkedIn and Meta reduce reach for posts that gate a resource behind comments, likes, or reposts, and this conflicts with the no-engagement-bait stance of `marketing-content-linkedin-writer` and `marketing-content-x-thread-builder`. The user asking for a comment-to-get post is the opt-in. Do not add extra gates (like, repost, follow, connect) unless the user asks for them.

### 1. Gather Inputs
Ask for what is missing:
- **Resource:** what is given away, and its format
- **What is inside:** 3-5 specific contents or benefits (for the detailed version)
- **Credibility:** the real effort, research, or experience behind it, in the user's words. None given → open on the problem or the result instead.
- **Value anchor:** a price or deadline the user actually has. None → omit the line.
- **Trigger word:** default is the resource type in caps (FRAMEWORK, CHECKLIST, TEMPLATE)
- **Platform:** X or LinkedIn (default X)
- **Delivery:** how the resource reaches commenters (DM, reply with link). State "follow/connect so I can DM you" only if the user's account needs it.

### 2. Load References
Load `./references/lead-magnet-posts.md` (structures, CTA patterns, value anchors, trigger word selection) and `./references/hook-patterns.md` (for the opening hooks).

### 3. Write
1. Write exactly 2 opening hooks from 2 different patterns in `hook-patterns.md`, using only facts from the Facts Rule.
2. Build **Version 1: Quick** (hook, what it is, optional value anchor, CTA; 4-5 short paragraphs) and **Version 2: Detailed** (hook, what it is, "Inside you'll find:" with 3-5 `→` lines, CTA).
3. Apply the platform CTA from `lead-magnet-posts.md`.

### 4. Lead-Magnet Rules
- Open with the real credibility or the specific result, with the user's own numbers.
- Value anchor only from a price or deadline the user stated.
- Trigger word is relevant, memorable, and in caps.
- Conversational, generous tone, not salesy. No emojis, no hashtags in the main copy.
- CTA is one clear action.

---

## Writing Rules

### Core Rules
- X/Twitter hooks: 120 characters max.
- Video hooks: 1-2 lines (40-60 characters).
- Lead with the most interesting element.
- Create a curiosity gap: promise value, withhold the detail, and deliver it in the content.
- Use specific numbers when the user supplied them (not "many" but the real count).
- No clickbait the content does not deliver.
- Power words (steal, secret, mistake, never, proven, blueprint) only when the content backs them.
- No emojis unless the platform suits them (Instagram/TikTok OK, LinkedIn/X avoid).
- No fluff or filler words. Active voice. Present tense preferred.

### Pattern-Specific Rules
- Authority hooks: lead with a credible metric the user gave you.
- List hooks: odd numbers (7 > 6, 5 > 4).
- Story hooks: start with the unexpected outcome.
- Data hooks: lead with a surprising stat the user can source.
- Cautionary hooks: lead with the mistake or lesson.

### Platform-Specific Adaptations
- **X/Twitter:** punchy, contrarian, data-driven, 120 char max.
- **LinkedIn:** professional, achievement-oriented, 40-60 char first line.
- **Instagram:** visual promise, aspirational, 125 chars before "more".
- **TikTok:** fast-paced, relatable, 20-30 char on-screen text.
- **General:** versatile, platform-agnostic.

---

## Output Format

### Hook mode
```markdown
### [Pattern Name]
[Hook text]

### [Pattern Name]
[Hook text]

### [Pattern Name]
[Hook text]
```

Example (slots are for the user's real facts):
```markdown
### Authority Credibility
I run a [N]-person [business type]. Here are [N] things I would never do again.

### Analysis-Based Insight
I analyzed [N] [items]. Here are the [N] patterns that mattered.

### Contrarian
Everyone tells you to [common advice]. I did [opposite] and [real result].
```

### Lead-magnet post mode
```markdown
## Lead Magnet Brief
**Lead magnet:** [what is given away]
**Credibility:** [real effort or experience, or "none given"]
**Value anchor:** [stated price or deadline, or "none"]
**Trigger word:** [WORD]
**Platform:** [X or LinkedIn]
**Policy note:** [one line, see above]

## Opening Hook Options
### Hook 1: [Pattern Name]
[1-2 lines]
### Hook 2: [Pattern Name]
[1-2 lines]

## Version 1: Quick
[full post]

## Version 2: Detailed
[full post]
```

---

## Defaults & Assumptions

- Mode: hook mode. Hooks: 3. Platform: X/Twitter (most restrictive length).
- Goal: engagement. Audience: general business/entrepreneurship audience.
- Tone: professional but conversational. Emotion: curiosity.
- Format: thread/post opener, not video hook.
- Lead-magnet mode: platform X, 4 bullets in the detailed version. Missing resource contents → ask for 3-5 before writing the detailed version.

State any assumption made in the output.

---

## Quality Checklist

### Both modes
- [ ] Every number, credential, price, and name came from the user; unknowns are bracketed slots or omitted
- [ ] Each hook uses a different pattern from `hook-patterns.md`
- [ ] Hooks create curiosity the content actually delivers
- [ ] Character limits respected for the platform
- [ ] Specific numbers, active voice, no filler

### Hook mode
- [ ] Trigger words (if any) fit the pattern and read naturally; no more than 2 per hook

### Lead-magnet post mode
- [ ] Exactly 2 hooks, then both versions complete
- [ ] Quick version is 4-5 short paragraphs; detailed version uses `→` for 3-5 specific items
- [ ] CTA is one action and the trigger word matches
- [ ] Policy note stated; no gates the user did not ask for
- [ ] No emojis, no hashtags in the main copy

**If ANY check fails → revise before presenting.**
