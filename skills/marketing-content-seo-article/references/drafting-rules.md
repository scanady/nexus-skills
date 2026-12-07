# Drafting Rules

Rules for writing the article from a brief. The page exists to help the reader finish a task or make a decision. Search visibility follows from that and is never guaranteed.

## 1. Before writing a line

| Check | If it fails |
|---|---|
| The brief names a query, intent, reader, and angle | Run Brief mode first |
| The author's first-hand material is listed | Ask for it. Do not write around the gap with generic advice |
| Every must-answer question has a source: author knowledge, data, or a primary document | Mark the gap (see section 3), do not fill it |

## 2. Structure: answer first

- **Intro:** 2-4 sentences. State the answer or what the reader will get, who it is for, and what the page is based on (a test, a dataset, years of practice). No scene-setting, no "in this article we will".
- **Question headings:** the first sentence under the heading answers it. Then explain, qualify, and show. A list or table is a valid direct answer.
- **Order sections by reader need,** not by how the top results order them. Put the part most readers came for first.
- **One idea per paragraph.** Short paragraphs; a long one needs a reason. `article_check.py` flags outliers for review.
- **Use real lists and tables** for steps, options, and comparisons. Keep the first column of a table specific.
- **Headings say what the section holds.** "Vinegar vs citric acid" beats "The big question".
- **Close with the next step,** a decision rule, or a limit of the advice. Do not restate the article.

## 3. Evidence and honesty

These rules are absolute.

| Never | Do instead |
|---|---|
| Invent a statistic, study, survey, or percentage | State the claim without a number, or insert `[SOURCE NEEDED: what figure, from where]` |
| Invent or paraphrase a quote and attribute it | Use a quote the author supplied, with name and context, or leave a gap |
| Claim credentials, titles, or years of experience the author did not state | Use only the bio the author provided; `[AUTHOR TO ADD: relevant background]` |
| Write "I tested" or "we found" without a test | Write what the author actually did, or write impersonally |
| Present an unchecked fact as settled | `[VERIFY: fact]` for the author or editor to confirm |
| Cite a source you did not read | Link only pages you opened and that say what the sentence says |

Placeholder markers are `[SOURCE NEEDED: ...]`, `[AUTHOR TO ADD: ...]`, and `[VERIFY: ...]`. List every marker in the hand-off notes. `article_check.py` fails the page while any marker remains, so none ships by accident.

**Sources.**
- Prefer the primary source: the law, the standard, the vendor documentation, the original study, the dataset.
- Link where the claim is made, with descriptive anchor text.
- Give the source's date when the fact can change (prices, limits, policies, product behavior) and say when the author last checked.
- Use `rel="sponsored"` or `nofollow` for paid links and affiliate links, and disclose the relationship in the text.

## 4. First-hand evidence

Google's guidance asks whether content shows first-hand expertise, such as having used a product or visited a place. Build it in where the author has it:

- Their own photos, screenshots, and measurements, with captions saying what they show.
- What they did, in order, including what went wrong and what they changed.
- A decision they made and why, with the alternative they rejected.
- Numbers from their own work, with how the numbers were collected.

Where the author has no first-hand material, write as an informed explainer, cite sources, and do not simulate experience.

## 5. Write for the reader

- Plain words. Define a term the first time it appears if the reader may not know it.
- Say the specific thing: the setting name, the number, the file, the step. Cut sentences that could appear in any article.
- Active voice. One claim per sentence.
- Use the query's words where they are natural, and variants where they read better. Never repeat a phrase to hit a target; there is no density goal.
- Leave out filler. `article_check.py` lists the phrases it flags; the list is at the top of the script and can be edited.
- Superlatives ("best", "ultimate", "perfect") need a test, a number, or a source in the same sentence, or must read as stated opinion.
- Do not promise outcomes: no "rank #1", no "guaranteed results".
- Do not use a question heading you do not answer. Put in an FAQ only if the questions are real and each gets a full answer. Markup for it belongs to `marketing-seo-structured-data`.

## 6. AI-assisted drafts

When an AI assistant drafts or edits the text:

- A person who knows the topic must fact-check every claim, including the title, meta description, and image alt text, before publishing. Models predict plausible text; they do not retrieve facts.
- Do not use AI to produce many pages with little added value. Google's spam policies name scaled content abuse; the test is value to the reader, not the tool.
- Say how the content was made when readers would reasonably expect to know. Google's guidance asks whether use of automation is self-evident and whether the page explains how and why it was used. A short note in the byline area or an editorial note meets that.
- Never invent an author, a headshot, or credentials. A real, named, accountable author or organization stands behind the page.
- A draft that reads as machine-written is a quality problem to fix with specifics, not a detection problem. For rewriting stiff prose, consider `content-copy-clear-writing`.

Re-check Google's current guidance on generative AI content and spam policies before advising on edge cases.

## 7. Visible authorship and dates

- Byline with the author's name, linking to a bio that states relevant background.
- A visible publication date, and a visible "last updated" date only when the content changed in substance.
- Reviewer line for health, finance, legal, or safety topics, when a qualified reviewer actually reviewed it.
- Dates in the page text match any date in markup. Markup belongs to `marketing-seo-structured-data`.

## 8. Title, meta description, slug

Write three title options and two meta descriptions in Draft mode. Rules are in `on-page-checklist.md`. Offer them; the author picks.

## 9. Hand-off notes with the draft

1. Open markers: every `[SOURCE NEEDED]`, `[AUTHOR TO ADD]`, `[VERIFY]`, with who closes it.
2. Claims that rest on the author's say-so.
3. Material the author should add to raise the page above the other results.
4. The `article_check.py` result, fails fixed and warns explained.
5. Voice: for brand tone or sales framing, consider `marketing-content-brand-copywriter`.
