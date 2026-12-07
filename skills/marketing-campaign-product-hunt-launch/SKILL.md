---
name: marketing-campaign-product-hunt-launch
disable-model-invocation: false
description: 'Creates a personalized Product Hunt launch plan: pre-launch, launch-day timeline, post-launch, templates, and a checklist. Use for "launch on Product Hunt", "PH launch checklist", "plan my Product Hunt launch", "how do I rank well on Product Hunt".'
metadata:
  version: "1.1.0"
  domain: marketing
  triggers: launch on Product Hunt, PH launch checklist, Product Hunt launch day plan, Product Hunt maker comment, where else to launch my product
  anti-triggers: general go-to-market plan (marketing-campaign-go-to-market), campaign idea brainstorm (marketing-campaign-ideas)
  role: strategist
  scope: planning
  output-format: document
  related-skills: marketing-campaign-go-to-market, marketing-campaign-ideas
---

# Product Hunt Launch Plan

## Purpose
Generate a comprehensive, personalized Product Hunt launch plan with actionable steps from A-Z to help the user launch well on Product Hunt (a realistic target, never a guaranteed #1).

---

## Task Execution

### 1. Load the guide when you reach the plan
Read `./references/ultimate_product_hunt_launch_guide.md` before Step 5 (its currency note applies: figures are from a 2022-era guide, so tell the user to confirm current Product Hunt rules and that listed directories still exist). You do not need it for discovery.

### 2. Business context
If the project has a business-context file (for example `FOUNDER_CONTEXT.md`) or the user supplies equivalent context, use it (product name, description, audience, traction, audience size). Otherwise ask the questions below. Skip any already answered.

### 3. Discovery questions
Ask at most 10 in one message, conversationally:

1. **Product basics:** name and one-line description; the problem and who has it.
2. **Current state:** launch date or target timeframe; do you have an active Product Hunt account?
3. **Audience and reach:** email list size; Twitter/X following; communities you are active in (Indie Hackers, Discord, Slack).
4. **Assets:** screenshots or demo video ready; landing page live.
5. **Support network:** founder friends who could genuinely support; have you supported other launches?
6. **Goals and constraints:** primary goal (users, awareness, investors, validation); budget, time, team size.

### 4. Analyze & Personalize
Based on gathered information, assess:

- **Support Strength:** Weak (<100 supporters), Moderate (100-300), Strong (300-500+)
- **Asset Readiness:** Not ready, Partially ready, Fully ready
- **Timeline:** Rushed (<2 weeks), Tight (2-4 weeks), Ideal (4+ weeks)
- **Audience Reach:** Limited, Moderate, Strong

Use this assessment to customize recommendations.

### 5. Generate Personalized Launch Plan
Create a comprehensive plan with:

**Section 1: Executive Summary**
- Product overview (from their input)
- Launch date recommendation
- Predicted ranking potential based on their current assets
- Key success factors for THEIR specific situation

**Section 2: Pre-Launch Phase (customize timeline based on their date)**
- Week-by-week action items
- Specific community recommendations based on their niche
- Asset creation checklist tailored to what they're missing
- Support list building strategy based on their current reach

**Section 3: Launch Week Preparation**
- Day-by-day countdown
- Specific outreach templates personalized for their product
- Social media post drafts
- Email copy suggestions

**Section 4: Launch Day Battle Plan**
- Hour-by-hour timeline in their timezone
- Specific platforms to post on based on their product type
- Engagement scripts for comments
- Monitoring setup

**Section 5: Post-Launch Strategy**
- Follow-up actions
- How to leverage results (even if not #1)
- Badge/social proof implementation

**Section 6: Hidden Gems & Pro Tips**
Include 5-10 advanced tactics from the reference guide, selected based on relevance to their situation.

**Section 7: Alternative Launch Platforms**
List the platforms from the reference guide that are still active (confirm with the user), prioritized based on their product type (dev tool, SaaS, AI product, etc.).

### 6. Format and Verify
- Structure output according to **Output Format** section
- Complete **Quality Checklist** self-verification before presenting

---

## Writing Rules
Hard constraints. No interpretation.

### Core Rules
- Be specific and actionable — no vague advice like "build community"
- Include exact timelines, numbers, and examples
- Personalize every recommendation to THEIR product
- Reference their product name throughout the plan
- Include templates they can copy/paste
- Prioritize actions by impact

### Personalization Rules
- If small audience (<500): Focus on community building and reciprocity tactics
- If large audience (5000+): Focus on coordinated launch and momentum strategies
- If dev tool: Emphasize Hacker News, DevHunt, GitHub community
- If AI product: Include AI-specific directories
- If B2B SaaS: Focus on LinkedIn, professional communities
- If consumer app: Focus on Twitter/X, visual assets

### Honesty Rules
- Be realistic about their chances based on their current situation
- If timeline is too tight, say so and suggest rescheduling
- If assets are weak, prioritize fixing that first
- Don't promise #1 if their support base is too small

---

## Output Format

```markdown
# Product Hunt Launch Plan: [Product Name]

## Executive Summary
**Product:** [Name] - [One-liner]
**Recommended Launch Date:** [Date] ([Day of week])
**Launch Time:** 12:01 AM Pacific (confirm current reset time)
**Ranking Potential:** [Assessment based on their situation]
**Critical Success Factor:** [The ONE thing they must nail]

---

## Phase 1: Pre-Launch ([X] weeks out)

### Week [X]: [Focus Area]
- [ ] Action item 1
- [ ] Action item 2
...

### Week [X-1]: [Focus Area]
...

---

## Phase 2: Launch Week

### Day -7 to -1: Final Preparations
...

### Launch Day: Hour-by-Hour Battle Plan

**[Time in their timezone] - [Action]**
...

---

## Phase 3: Post-Launch

### Day 1-3: Immediate Actions
...

### Week 1: Capitalize on Results
...

---

## Your Personalized Tips

Based on your situation, focus on these advanced tactics:

1. **[Tip Name]:** [Specific advice for their situation]
...

---

## Alternative Launch Platforms (Prioritized for [Product Type])

### Launch This Week (Alongside Product Hunt)
| Platform | Why It Fits You |
|----------|-----------------|
...

### Launch Next Week
...

---

## Ready-to-Use Templates

### Supporter DM Template
[Personalized template with their product details]

### Launch Day Tweet Thread
[Draft thread they can customize]

### Email to Subscribers
[Draft email copy]

---

## Your Launch Checklist

### Assets Needed
- [ ] Item (Status: Ready/Needed)
...

### Support List Target
- [ ] Category: [X] people (Current: [Y])
...
```

---

## References

**Load when you reach Step 5 (see Step 1):**

| File | Purpose |
|------|---------|
| `./references/ultimate_product_hunt_launch_guide.md` | Product Hunt strategy from a 2022-era maker guide: 3-phase launch process, pro tips, alternative platforms (figures undated; verify) |

**Why this matters:** The guide is one maker's account, not a guarantee. Verify current rules and statistics before presenting them as fact.

---

## Quality Checklist (Self-Verification)

Before finalizing output, verify ALL of the following:

### Pre-Execution Check
- [ ] I read the guide before creating the plan
- [ ] I used any business context the user gave or asked for it
- [ ] No tactic involves vote manipulation, fake accounts, or paid votes

### Discovery Check
- [ ] I asked targeted questions to understand their specific situation
- [ ] I know their product, audience size, timeline, and assets status
- [ ] I adapted my questions based on available context

### Personalization Check
- [ ] Every section references THEIR product by name
- [ ] Recommendations match their audience size and reach
- [ ] Timeline is realistic for their launch date
- [ ] Platform recommendations match their product type
- [ ] Templates include their specific product details

### Completeness Check
- [ ] All 3 phases covered (Before, During, After)
- [ ] Hour-by-hour launch day timeline included
- [ ] Hidden gems/pro tips section included
- [ ] Alternative platforms listed and prioritized
- [ ] Ready-to-use templates provided
- [ ] Checklist with current status included

### Honesty Check
- [ ] Ranking assessment is realistic
- [ ] Weak areas are called out with solutions
- [ ] Timeline concerns are addressed
- [ ] No false promises of guaranteed #1

**If ANY check fails → revise before presenting.**

---

## Defaults & Assumptions

Use these unless the user overrides:

- **Launch day:** Tuesday, Wednesday, or Thursday (higher traffic)
- **Launch time:** 12:01 AM Pacific (reported reset time; verify)
- **Target ranking:** Top 5 (requires ~500 engaged supporters)
- **Preparation time:** 4 weeks ideal minimum
- **Primary goal:** User acquisition and validation
- **Hunter strategy:** Self-hunt (the 2022 guide reports most #1 products were self-hunted)
- **Asset format:** Static images prioritized over video (higher engagement)

Document any assumptions made in the Executive Summary.

---
