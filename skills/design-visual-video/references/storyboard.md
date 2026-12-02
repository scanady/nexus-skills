# Storyboard and review gate

The user approves the plan by looking at it, not by reading it. `storyboard.mjs` turns `storyboard.json` into `storyboard.html`:

- **Concept:** its own section at the top, above the animatic, so the user judges it first: the takeaway, through-line, tension, signature moment, and the alternatives considered.
- **Animatic:** the key frames advance in time with the narration. Lines already voiced play the real clip; new lines use the browser's speech voice as a stand-in. A timeline sized by duration, colored by chapter, marks changed scenes.
- **Filmstrip:** one card per scene: the key frame, the time range, the link from the last scene, the narration (changed lines highlighted), the on-screen text, the motion, the images, and a note box. The signature scene carries a badge.
- **Viewer, look, and sound:** the viewer from `brief.json` (who, wants, knows, never called) and the brand tone, palette swatches, font samples in the real fonts, the motion level and what it feels like, the image style, the voice and its speed, and the music.
- **Questions, images to generate, sources.**
- **Copy feedback:** gathers every note and answer into one markdown block for the chat. Notes persist in the browser between reloads.
- **Clear feedback:** after a confirmation, removes every saved note and answer, so the next review round starts empty. Copy first; cleared notes cannot be recovered.

It also writes `REVIEW.md`, a plain-text record of the same plan. Both stay in `work/` and ship with the output folder.

## Where the key frames come from

| Scene state | Frame |
|---|---|
| Unchanged since the last build (same `name` in the built `out.html`, no new or changed lines) | A frame from the real video, about 85% through the scene, badge "From the current video" |
| New or changed, with a `frame` spec | A sketch drawn with `assets/layouts.js` in the video's theme and fonts, badge "Sketch" |
| No `frame` spec | A text card with the scene's `visual` description (avoid this) |

`--sketch-all` forces sketches for every scene. Use it after you change `design.theme` or the fonts: a scene that did not change otherwise keeps its old frame. The first review of a new video always uses sketches, because there is no build yet.

## The Direction panel

The page opens with six controls set to what the storyboard was built with: the audience, the pace, the feel (the motion level), the voice (female or male), the length, and the tone. Changing the pace changes how the animatic plays. The user's choices come back in the pasted feedback as a `## Direction` section: apply those lines first (`references/direction.md` → The Direction panel on the storyboard), then the scene notes.

## `storyboard.json`

```json
{
  "design": {
    "concept": {
      "takeaway": "One touch starts a sitting, and nothing else is asked of you.",
      "throughLine": "The same device on the same desk, from first unboxing to the hundredth sitting",
      "tension": "How can a device that records everything need no setup? Resolved in the 'light' scene",
      "signature": "One tap; the glow comes on; the room goes quiet",
      "alternatives": ["A day of sittings, sped up", "Everything you no longer do, crossed off a list"]
    },
    "summary": "Warm editorial, matching the brand site",
    "palette": { "paper": "#f6f5f2", "ink": "#111110", "accent": "#e07a2e" },
    "theme": {
      "light": "#f6f5f2", "dark": "#171614", "ink": "#111110", "inkOnDark": "#f5f3ee", "accent": "#e07a2e",
      "muted": "#55524d", "mutedOnDark": "#a9a59d", "card": "#ffffff", "cardOnDark": "#201e1b", "border": "#e6e3dd",
      "display": "Manrope", "serif": "Instrument Serif", "mono": "JetBrains Mono"
    },
    "fonts": ["Manrope 800 (headlines)", "Instrument Serif italic (quotes)", "JetBrains Mono (labels)"],
    "motion": "Fade-up entrances keyed to spoken words, slow push-ins on photos, crossfades in the pauses",
    "voice": "Gemini Sulafat: warm, natural conversational pace",
    "music": "Soft felt piano and acoustic guitar, 84 BPM"
  },
  "scenes": [
    {
      "name": "light",
      "title": "Touch to start, touch to stop",
      "chapter": "How it works",
      "signature": true,
      "bridge": "Callback: 'Once it's on' picks up the setup scene; the device stays in frame through a fade",
      "lines": [6, 7],
      "visual": "The device glowing on a dark desk, one fingertip about to touch its screen",
      "onScreen": ["One touch to start.", "Another to stop.", "Light on: listening."],
      "motion": "Ripple + chime on 'starts'; ripple + click on 'ends'; glow returns on 'light'",
      "assets": ["device"],
      "notes": "Interaction confirmed by the user",
      "frame": {
        "layout": "device", "bg": "dark", "image": "device",
        "kicker": "Starting a sitting", "headline": "One touch to start.", "headline2": "Another to stop.",
        "items": ["Light on: listening."],
        "callouts": [{ "x": 0.70, "y": 0.47, "text": "Touch the screen" }]
      }
    }
  ],
  "changes": ["Revisions only: what changed since the last approved version"],
  "questions": ["Anything the user must decide"],
  "userFacts": ["Facts the user stated in chat, with the date"]
}
```

- `name` must match the `scene({name})` in `scenes.js`, so later revisions can reuse frames from the build.
- Every script line (by index in `lines.json`) belongs to exactly one scene, in order. Every image id is in `assets.json`, `assets/extra/`, or already made. `storyboard.mjs` checks both (exit 7).
- `visual` describes one focal picture a person could sketch. `onScreen` holds the exact words, at most 8 per item.
- `design.concept` is the idea the video is built on (`references/narrative-craft.md` §2): the takeaway, the through-line, the tension, the signature moment, and the two alternatives you did not pick. Write it before the script. The plan and video packs leave it out, so the reviewers' recall can be compared with the takeaway.
- `signature: true` marks the one scene that stages the signature moment. Exactly one scene has it. The staging is in `references/motion-craft.md` → Rhythm and the signature moment.
- `motion` holds the eye path: "the eye goes to X on the word Y, then to Z" (`references/motion-craft.md`). Write it at the video's motion level: a `minimal` scene names one fade and a hold, not five entrances.
- `design.motion` is one sentence on how this video moves. The level itself is in `brief.json` → `motion` (`minimal`, `calm`, `lively`, or `cinematic`; `references/motion-craft.md` → Motion levels). `storyboard.mjs` stops with exit 7 until it is set, and shows it in the page, `REVIEW.md`, and the plan pack.
- `bridge` says how the scene picks up from the one before: the kind of link (lead-in, callback, or carry-over), the words that make it, and what stays on screen, if anything. Every scene after the first needs one, and its lines carry it out; `storyboard.mjs` notes each scene without one. The craft is in `references/narrative-craft.md` §6.
- `chapter` groups scenes on the timeline. Use 3–6 chapters that match the story's structure (for example: Why, What it is, How it works, What you keep, What's next).
- `theme` feeds the sketch layouts. Take the colors from the palette and the families from `fonts.json`. When the project has `shared/brand.json`, take the palette and fonts from it.
- `shot` makes the scene play a recorded product shot: `"shot": "results"`, or `"shot": { "name": "results", "zoom": 1.8, "speed": 1.2, "trim": [0, 9] }`. Its frame in the storyboard is a still of the product from the sketched shot, so it needs no `frame` (`references/workflow-script.md` → Playing a recorded product shot in a scene).

## Frame layouts (`assets/layouts.js`)

| Layout | Use for | Fields |
|---|---|---|
| `type` | A big statement or question on a plain ground | `headline`, `headline2` (accent), `kicker`, `sub`, `items` |
| `photo-card` | Text beside a photo in a rounded card | `image`, `imageSide` (`right`/`left`), `kicker`, `headline`, `headline2`, `sub`, `items` (chips) |
| `photo-full` | A full-bleed photo with text over a scrim | `image`, `textSide` (`left`/`right`/`bottom`), `focus` `[px, py]`, `kicker`, `headline`, `sub`, `items` |
| `cards` | Three or four parallel ideas | `kicker`, `headline`, `items` (card titles) |
| `list` | A checklist, optionally with a photo card | `kicker`, `headline`, `items` (checks), `image` |
| `quote` | A dialogue or transcript beside a photo | `image`, `kicker`, `quote: [{label, text}]` |
| `diagram` | A flow (`items` in a row with arrows), or sources into one node (`items` + `target`) | `kicker`, `headline`, `items`, `target` |
| `device` | A product close-up with a glow | `image` (a cut-out), `kicker`, `headline`, `headline2`, `items` |
| `map` | A constellation of labeled nodes with a thread between them (topics, areas, a network), plus an optional card | `items` (node labels), `points` `[[x, y]…]` in 0..1 (optional), `path` (labels the thread visits; the last is active), `kicker`, `headline`, `quote: [{label, text}]` (the card), `sub` |
| `ui-zoom` | A real screenshot in a product frame, zoomed to one region | `image`, `focus` (a mark name, or `[x0, y0, x1, y1]` in 0..1 of the screenshot), `chrome` (`browser`, `app`, `phone`, `none`), `kicker`, `headline`, `headline2`, `sub`, `textSide`, `callouts`: `{mark, text}` with a mark from `assets/marks.json` (the box is ringed and labelled beside it; one callout gets a spotlight). Use marks, as in the video (`references/engine-api.md` → Marks) |
| `before-after` | Two images split by a divider | `images: [before, after]`, `labels` (default `["Before", "After"]`), `split` (default 0.5), `kicker`, `headline` |
| `screens` | A flow of 2–3 real screens joined by arrows | `images: [...]` (2–3 ids), `chrome` (default `browser`; as in `ui-zoom`), `items` (one caption under each screen), `kicker`, `headline` |

Every layout also takes `bg` (`light`, `dark`, or a hex color) and `callouts: [{x, y, text}]` (x and y in 0..1 of the frame). A callout draws an accent ring with a label, to show a tap, a highlight, or where the eye should go.

A sketch shows layout, content, and look, not the final motion. Put the motion in `motion`, and it appears beside the frame in the page. When no layout fits, pick the closest one and describe the difference in `visual`.

## Planning rules

- `onScreen`: the voice carries the detail; the screen carries the key noun, number, or label. At most 8 words per item and about 12 words on screen at once. The hold time is in `references/qa-and-failure-modes.md`. Burned-in captions are optional: the MP4 always gets a soft caption track from `captions.srt`.
- One focal picture per scene, matched to its line. No talking-head slide. Plan the opening as a muted viewer sees it: a finished first frame, with the hook as large text.
- Visual metaphors are concrete and literal enough to draw: a queue of envelopes, a funnel, a lock with two keys. Draw diagrams in code; generate only characters, objects, and textures.
- Show real interactions only. How someone turns a device on, starts a session, or uses a feature must come from the sources or the user. When in doubt, ask in `questions`. For a product, sketch its UI with the `ui-zoom`, `before-after`, and `screens` layouts, and animate it with the Product UI helpers (`references/engine-api.md`).
- Plan 2–3 recurring elements (a mascot, a color code, an icon set) so the video reads as one piece. The concept's through-line is the first of them, and the easiest carry-over between scenes.
- Choose examples, screens, and numbers from the viewer's world, not the maker's (`references/narrative-craft.md` §7).

## The review loop

1. Run `storyboard.mjs`. Screenshot the page or open it, and fix frames that overflow or overlap before the user sees them. Fix every note it prints (`references/qa-and-failure-modes.md` → What the viewer checks measure → Plan notes).
2. Get the plan review in `references/reviewer-brief.md`, fix what you agree with, and run `storyboard.mjs` again.
3. Report as `SKILL.md` → Output Template → At the review gate. Stop.
4. The user pastes feedback, or replies in their own words. Apply it: script edits go to `lines.json`, scene edits to `storyboard.json`, image edits to `assets.json`. Add a line to `changes` for each.
5. Run `storyboard.mjs` again and list what changed. Repeat until the user approves.
6. Build from the approved plan. Keep `storyboard.json` in step with `scenes.js` if the build forces a change, and tell the user. `lint.mjs` warns when a scene name or an `onScreen` item from `storyboard.json` is missing from the video.
