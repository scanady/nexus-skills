---
name: marketing-content-x-thread-builder
disable-model-invocation: false
description: 'Writes X threads and tweetstorms (hook tweet, numbered body tweets, closer) and short single posts such as hot takes, using structural voice archetypes, punchy hooks, and feed-native brevity. Use when asked for "a tweetstorm", "an X thread", "a Twitter hot take", or "feed-ready X copy" rather than polished LinkedIn narrative writing.'
license: MIT
metadata:
  version: "1.1.0"
  domain: marketing
  triggers: tweetstorm, X thread, thread on X, Twitter hot take, feed-ready X copy, thread-first social content, tweet-sized opinion
  anti-triggers: LinkedIn thought leadership, founder LinkedIn update, long professional narrative, carousel caption, comment-to-get giveaway post, lead magnet post, LinkedIn post, hook only
  role: writer
  scope: creation
  output-format: content
  priority: specific
  related-skills: marketing-content-linkedin-writer, marketing-content-viral-hook, marketing-content-engine
---

# X Thread Builder

## Purpose
Two modes:
- **Thread mode:** one X thread (hook tweet, body tweets, closer) with every tweet under 280 characters.
- **Post mode:** 3 single X posts in 3 different formats, for a topic that fits one tweet.

Pick the mode from the request: "thread", "tweetstorm", or an idea too big for one post → Thread mode. "Tweet", "hot take", "post ideas", or a short idea → Post mode. Unclear → ask once. A post draft that will not fit 280 characters becomes a thread. For hook-only requests, or a giveaway post that asks for a comment, use `marketing-content-viral-hook`. LinkedIn writing goes to `marketing-content-linkedin-writer`.

---

## Task Execution

When the topic is known (ask for it if not):

### 1. Load References by Step

Load each file when its step starts, not before.

| Step | Load |
|---|---|
| 3. Choose voice | `./references/voices.md`: 7 structural voice archetypes |
| 4. Choose formats | `./references/formats.md`: 8 single-post formats and the Thread format |
| 4. Draft | `./references/posts.md`: original skeletons for each format, including a thread |

### 2. Check for Business Context and Facts
If the project has a `FOUNDER_CONTEXT.md` or the user supplies equivalent context, use it (industry terminology, audience pain points, brand voice, company, products). Otherwise ask for the facts the post needs: real numbers, results, names, and links. Do not invent them.

### 3. Analyze Input and Choose a Voice
Extract the topic, goal (engagement, authority, education, humor), and any voice preference.

If the user named a voice or gave samples → match it. If they named a real person to imitate → match the structure of their style from the user's samples only; do not quote them or claim their authorship.

Otherwise pick the best-fit archetype yourself and do not ask first:

| Topic | Archetype |
|---|---|
| Business advice, pricing, sales, productivity | Direct Coach |
| Life philosophy, contrarian takes, minimalism | Detached Philosopher |
| Startup advice, hiring, founder roles | Peer Founder |
| Habits, routines, learning, fitness | Habit Builder |
| AI and tech trends, tool launches | Tech Scout |
| SaaS growth, revenue strategy | Growth Operator |
| Responsibility, focus, hard truths | Reality-Check Essayist |
| Author's context or samples available | Own Voice |

After delivery, offer one or two other archetypes the user could try.

### 4. Draft
**Thread mode:** follow the Thread format in `formats.md`. Write the hook tweet first and offer one alternative hook tweet. Then write 5-9 body tweets, one point each, with varied shape, and a closer with one next step the user approves. Show each tweet's character count.

**Post mode:** select 3 DIFFERENT formats that fit the topic and goal, apply the archetype's sentence structure and rhythm, and draft each post from the format's structure template and the skeletons in `posts.md`.

Run each post, or the thread's hook tweet, through the Screenshot Test: "Would someone screenshot this and share it?" If no → rewrite.

**Critical requirements:**
- About the user's specific topic, not generic advice.
- Match the voice's structure, not specific words.
- Facts, numbers, and results are the user's own. Unknown → ask first; otherwise leave a `[bracketed]` slot. Never invent a metric, result, or claim.
- Ready to post once the slots are filled.

### 5. Format and Verify
Output per "Output Format" and run the Quality Checklist.

---

## Writing Rules
Hard constraints.

### Core Rules (all posts)
- 280 characters max per post and per tweet. A longer single post becomes a thread.
- First line is the hook. Make it the strongest line.
- Use line breaks for breathing room.
- No hashtags.
- No engagement bait ("like if you agree", "RT if this resonates", "thoughts?").
- No emojis unless the voice or topic calls for them; max 1-2 per post.
- Specific numbers the user supplied > vague claims. No number → claim without one, or a `[number]` slot.
- Opinions > facts. Bold takes, not summaries.
- Active voice. Present tense preferred.
- Cut any word that adds nothing.
- No "I think" or "In my opinion". State the opinion.

### Voice-Matching Rules
- Match SENTENCE STRUCTURE: choppy lines vs flowing sentences, fragments vs full thoughts.
- Match RHYTHM: pacing, line breaks, tension.
- Match PERSPECTIVE: coaching from authority, philosophical detachment, or peer advice.
- Do not copy phrases or examples from the references. Do not name or quote a real person's work.
- "Own Voice" with no context → direct and conversational.

### Format-Specific Rules
- **One-Liners:** one sentence, one idea, no explanation.
- **Two-Part Punch:** line break between parts; the second part changes the meaning of the first.
- **Numbered Lists:** odd numbers preferred; each item specific and standalone; strong, opinionated closer.
- **Stacked Progression:** same grammatical structure per line; the final line breaks the pattern.
- **Comparison:** stark contrast; let it make the point.
- **Example + Takeaway:** real, named examples the user can verify; at least 3; actionable closer.
- **Reverse Advice:** deadpan; every item a real mistake.
- **Humor:** one joke; deadpan; industry-specific; never explain it.
- **Thread:** see `formats.md`. Tweet 1 stands alone; one point per tweet; closer has one approved next step.

### The Screenshot Test
Before finalizing any post: "Would someone screenshot this and share it with their group chat?" If not, rewrite.

---

## Output Format

### Thread mode
```markdown
## Your X Thread

**Voice:** [Archetype]
**Topic:** [User's topic]

**Alternative hook tweet:** [text]

---

**1/** [Hook tweet] *(N chars)*

**2/** [Body tweet] *(N chars)*

...

**[last]/** [Closer tweet] *(N chars)*

---
Try another voice: [one or two archetypes].
```

### Post mode
```markdown
## Your 3 X Posts

**Voice:** [Archetype]
**Topic:** [User's topic]

---

### Post 1 — [Format Name]

[Full post, ready to copy]

---

### Post 2 — [Format Name]

[Full post]

---

### Post 3 — [Format Name]

[Full post]

---
Try another voice: [one or two archetypes].
```

Example (Post mode; `[slots]` are the user's real facts):
```markdown
## Your 3 X Posts

**Voice:** Direct Coach
**Topic:** Why most SaaS launches stall

---

### Post 1 — Comparison

Founders who stall:

- Build for months in silence
- Launch to crickets
- Blame the market

Founders who grow:

- Post the idea before writing code
- Ask [N] people if they'd pay
- Build only what was validated

The market doesn't lie. Your assumptions do.

---

### Post 2 — One-Liner

Most failed startups didn't have a bad idea. They built before they sold.

---

### Post 3 — Stacked Progression

Day 1: "I have a great idea."
Week 2: "The MVP is almost done."
Month 3: "Just a few more features."
Month 6: "Why is no one signing up?"

You shipped a product. You never shipped distribution.
```

---

## Quality Checklist

### Mode and Format
- [ ] Mode matches the request (thread vs single posts)
- [ ] Post mode: 3 different formats, each following its structure
- [ ] Thread mode: hook tweet works alone; one point per tweet; closer has one next step; no tweet is only a restatement

### Voice
- [ ] Posts match the archetype's sentence structure and rhythm
- [ ] No phrases lifted from references; no real person named or quoted

### Content
- [ ] About the user's specific topic
- [ ] Every number, name, and result is the user's own or a `[bracketed]` slot
- [ ] No hashtags, engagement bait, or unnecessary emojis
- [ ] Every post and tweet is 280 characters or less (checked, not assumed)
- [ ] Passes the Screenshot Test

**If ANY check fails → revise before presenting.**

---

## Defaults & Assumptions

- Mode: Post mode for a short idea; Thread mode when asked for a thread or when the idea needs more than 280 characters.
- Number of posts: 3, each in a different format. Thread length: 7-11 tweets.
- Voice: best-fit archetype, with alternatives offered after delivery.
- Goal: engagement (likes, reposts, bookmarks).
- Audience: founders, entrepreneurs, builders (unless supplied context says otherwise).
- Character limit: 280 per post or tweet.

State any assumption made in the output.
