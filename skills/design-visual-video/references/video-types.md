# Video types

Which video to make, how long, and which of the two workflows makes it. Read it before `init.mjs`, and again when a subject does not fit one video.

## The types

| Type | It is | Length | Made of | Workflow |
|---|---|---|---|---|
| `explainer` | How an idea, a system, a market, or a product works | 0:50 to 1:00 for an intro; 2:00 to 3:30 for a full explainer | Drawn scenes: diagrams that build, generated art, illustrative UI, captured product screens | script-led |
| `demo` | A punchy product video: the problem, three or four tasks, the result | 0:50 to 1:00 | Recorded product shots, short benefit titles, one short spoken line a beat | shot-led |
| `overview` | A product overview: what it is for, and its main capabilities in order | 2:00 to 3:30 | Recorded product shots in named parts, a voice that explains more | shot-led |
| `walkthrough` | One capability of a product, shown start to finish | 1:00 to 3:00 each | Recorded product shots, step by step | shot-led |
| `hybrid` | The problem and the idea, explained; then the product doing it | 1:00 to 3:30 | Drawn scenes first, then recorded shots, with a drawn scene between them where it helps | shot-led |

- **script-led** (`references/workflow-script.md`): the voice sets the time, and every scene is drawn in code against the spoken words. Files: `lines.json`, `storyboard.json`, `scenes.js`.
- **shot-led** (`references/workflow-shots.md`): the recorded product sets the time, and the composer cuts it. Files: `plan.json`, `shots/`.
- Both pass the same gates: a storyboard the user approves before anything is paid for, a fresh review, measured sound, and the same render, verify, and deliver steps.

The length depends on the subject. Use the user's number when they give one. Otherwise take the type's range, and choose inside it by how much the viewer must take in: one idea is an intro; a mechanism with four or five parts is a full explainer.

## Choose the type

Ask what the viewer should be able to do after watching:

| After watching, the viewer can | Type |
|---|---|
| Say how something works, or why it matters | `explainer` |
| Say what the product does for them, and want to see more | `demo` |
| Name the product's main capabilities and where each fits their work | `overview` |
| Do one task in the product | `walkthrough` |
| Say why the problem matters and how the idea solves it, and has seen the product do it | `hybrid` |

- A subject that is not a running product (a strategy, a process, an architecture, a market shift) is an `explainer`, whatever the user calls it.
- "Explain our product" with no running product to record is an `explainer` with captured screens or illustrative UI.
- "Show our product" with a product you can open is shot-led. When you cannot tell an overview from a demo, ask how long it should run.
- State the type, the length, and why, at the review gate.

## A walkthrough is a series

A comprehensive walkthrough is five to eight minutes of material. One video of that length loses most viewers, and nobody can find the part they need. Make it a series in one project, unless the user asks for a single film:

1. **One `overview`** (2:00 to 3:30): what the product is for, and each capability in one part. It is the entry point, and each part ends where its walkthrough begins.
2. **One `walkthrough` per capability** (1:00 to 3:00 each): `--type walkthrough --dir walkthrough-<capability>`. Each stands alone: it names the task, does it once, and ends on the result.

Plan the series before the first video:

- Write `shared/series.md`: the capabilities, one line each on what the viewer does there, the order, and which video covers what. Nothing is covered twice in depth.
- Get the user's approval of the series plan with the first storyboard, not after three videos.
- Share everything that should match: `shared/brand.json`, `shared/facts.md`, `shared/ui-map.md`, the same `look`, voice, and motion level in every `plan.json`, and the same intro and close. Copy `shots/_session.mjs` and `assets/` from the first job.
- Make and deliver the overview first. The walkthroughs reuse its discovery and often its shots: copy a shot script, and extend it.
- Each video has its own storyboard, review, music track, and spend. Report the series as one table: video, length, status.

When the user asks for one long film, make an `overview` with `lengthSec` up to 480, in parts of 60 to 90 seconds each with a `kicker`, and say in the report that a series would serve viewers better.

## What changes with the type (shot-led)

| | `demo` | `overview` | `walkthrough` |
|---|---|---|---|
| Tasks shown | 3 or 4 | 5 to 8, in 3 to 5 named parts | 1, in 4 to 8 steps |
| Titles | A benefit, 3 to 7 words | The same, with a `kicker` naming the part | The step, as the viewer would say it ("Choose who gets it") |
| Voice | One short line on most beats | One or two sentences a beat: what this part is for, then what to notice | What to do and why, in the order it happens |
| A shot runs | 6 to 14 s | 8 to 25 s | 10 to 30 s |
| The voice talks for | Up to 75% of the video | Up to 90% | Up to 90% |
| Stat card | One, the number worth remembering | One or none | None, unless the result is a number |
| Close | The name and the takeaway | The name, the takeaway, and where to go next when the series has walkthroughs | What the viewer can now do |

`check.mjs` applies these limits from `brief.json` → `type`.

## The hybrid shape

Use a `hybrid` when the viewer does not yet feel the problem, or does not know the idea the product is built on. Showing the product first would answer a question they have not asked.

| Part | Share of the video | Made of | Job |
|---|---|---|---|
| Intro | 2 to 3 s | The name card | Whose video this is |
| The problem | 10 to 20 s | One or two drawn scenes | The viewer's own situation, and what it costs them. A person or a case they recognise, not a market statistic |
| The idea | 10 to 25 s | One or two drawn scenes | The one idea that changes it, as a diagram that builds. The last of these sets up the demo: it names what the viewer is about to see |
| The product doing it | Half the video or more | Recorded shots, with titles; a drawn scene between two shots when a step happens where the product cannot show it | Proof: each shot shows one thing the idea promised |
| The payoff | 4 to 8 s | The stat card, or the result held on screen | The number or the result that answers the opening problem |
| Close | 4 to 5 s | The name and the takeaway | It ends; it does not sell |

- It is shot-led: `init.mjs --type hybrid` starts `plan.json` with the opening `scene` beats and a `scenes.js` to draw them in (`references/workflow-shots.md`).
- The drawn scenes and the shots are one story with one voice. The spoken line that ends the idea hands over to the product ("Here is how that looks in Engage"), and what a scene drew (the two groups, the gap) is what the next shot shows for real.
- The product is on screen for at least 40% of the video, and first appears before 40 seconds. `check.mjs` warns otherwise.
- Draw the opening scenes to an explainer's standard: one person the viewer recognises, diagrams that build with the words, the same palette and type as the cards.

## Other mixes

| The video is mostly | Do this | Where |
|---|---|---|
| Explanation from start to finish, with the product as proof in one or two scenes | An `explainer` that plays a recorded shot inside a scene | `references/workflow-script.md` → Playing a recorded product shot in a scene |
| The product in use, with one idea the product cannot show | A `demo`, `overview`, or `walkthrough` with one or two `scene` beats | `references/shot-direction.md` → Drawn scenes |

Do not mix because both are possible. A drawn scene must explain something the product cannot show. A shot must prove something a drawing cannot.
