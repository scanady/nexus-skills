# The job's files

The files of a shot-led job (a demo, an overview, a walkthrough). Everything you write is in the job folder, `<project>/<dir>/work/`. `init.mjs` creates the first three with placeholders.

| File | Who writes it | What it is |
|---|---|---|
| `brief.json` | You | The viewer, the goal, the motion level, the target length |
| `facts.md` | You | One sourced claim a line: `- <claim> — <source>` |
| `plan.json` | You | Where the product runs, the concept, the look, the voice, and the beats with their spoken lines |
| `shots/<name>.mjs` | You | One recorded task each (`references/shot-capture.md`) |
| `assets/extra/` | You | The logo, and any picture an `image` beat shows |
| `music.json` | You, then `cut.mjs` | Your prompt; the level's style and the sections from the cut |
| `scenes.js` | You, rarely | The drawn scenes of `scene` beats (`references/shot-direction.md` → Drawn scenes) |
| `clips/<name>/` | `capture.mjs` | Frames and `clip.json`, the log of the shot |
| `lines.json`, `vo/` | `voice.mjs` | The spoken lines taken from the plan, and one clip a line |
| `cut.json` | `cut.mjs` | Every beat with its times, camera, and cursor |
| `cues.json`, `narration.wav`, `captions.srt`, `captions.vtt` | `cut.mjs` | Where each spoken line falls, the voice track, and the captions |
| `out.html`, `draft.mp4`, `video.mp4` | `build.mjs`, `render.mjs` | The page the video is rendered from, and the renders |

## brief.json

```json
{
  "type": "demo",
  "title": "OpenLife Engage: know what your outreach changed",
  "product": "OpenLife Engage",
  "audience": "A marketing lead at a life carrier",
  "viewer": {
    "wants": "To know which outreach really keeps policies in force",
    "knows": "Retention well; has not seen the product",
    "thirdPerson": ["the carrier", "carriers", "users"]
  },
  "goal": "Show that Engage tells you what your outreach changed",
  "tone": "Confident, clear, specific. No hype",
  "language": "en",
  "lengthSec": 50,
  "pace": "upbeat",
  "motion": "calm",
  "cta": "",
  "terms": ["control group", "campaign"]
}
```

- `type`: `demo`, `overview`, `walkthrough`, or `hybrid` (`references/video-types.md`). `init.mjs --type` sets it, with the type's `lengthSec`. `check.mjs` takes its limits from it.
- `pace`: `relaxed`, `steady`, `upbeat` (the default), or `fast` (`references/direction.md`). It shortens or lengthens every hold, and sets the voice's speed and the music's tempo with the level.
- `motion`: `minimal`, `calm`, `lively`, or `cinematic` (`references/shot-direction.md` → Motion levels). `cut.mjs` stops without it.
- `viewer` is the profile from `references/narrative-craft.md` §1. `check.mjs` warns when a title or a spoken line uses a `thirdPerson` name.
- `terms`: the words this audience searches for. Each must be on a title or a card.
- `cta`: empty unless the user gave a call to action.

## plan.json

```json
{
  "capture": { "base": "http://localhost:3000", "viewport": [1440, 810], "scale": 2, "hide": ["nextjs-portal", "#cookie-banner"] },
  "concept": {
    "takeaway": "Engage shows what your outreach changed, because every campaign is measured against a control group.",
    "throughLine": "One marketing lead's path: find the leak, run a campaign, read what it changed",
    "tension": "Customers slip away, and you cannot tell which outreach keeps them. Resolved at +24.1 points",
    "signature": "41.5% against 17.4% in the results table, then +24.1 points on its own",
    "alternatives": ["Monday in the Command Center", "One campaign told as a number"]
  },
  "look": { "ground": "#F9F5EC", "ink": "#0B2341", "accent": "#0B5EA8", "muted": "#5B6B7F", "dark": "#0B2341", "onDark": "#F9F5EC", "accentOnDark": "#FFC107", "display": "Montserrat", "text": "Host Grotesk", "frame": "window" },
  "voice": { "voice": "Iapetus", "style": "Confident and clear, a trusted advisor talking to a peer. No hype." },
  "beats": [
    { "kind": "intro", "text": "OpenLife Engage", "sub": "Campaigns you can measure", "logo": "logo" },
    { "kind": "shot", "shot": "journey", "headline": "Where do your customers *slip away*?", "caption": "One week of your book, replayed",
      "say": "Every week, some of your customers slip away. Engage shows you where." },
    { "kind": "title", "text": "Hold back a *control group*", "say": "So you reach them with a campaign, and you hold back a control group that gets nothing." },
    { "kind": "shot", "shot": "campaign", "say": "Then you compare the two." },
    { "kind": "stat", "prefix": "+", "value": "24.1", "unit": "points", "label": "more policies kept in force than the control group", "note": "Demo data: simulated responses",
      "say": "In this demo campaign, your outreach kept twenty-four points more policies in force." },
    { "kind": "outro", "text": "OpenLife Engage", "sub": "Know what your outreach changed.", "logo": "logo", "say": "OpenLife Engage. Know what your outreach changed." }
  ]
}
```

- `capture.base`: where the shots open the product. `viewport`: CSS pixels, 16:9. `scale`: 2 for sharp close framing. `hide`: CSS selectors of things that are not the product.
- `concept`: decide it before the beats (`references/narrative-craft.md` §2). The reviewer never sees it: their recall is compared with `takeaway`.
- `look`: `ground`, `ink`, `accent`, `muted` are colors. `dark`, `onDark`, and `accentOnDark` are the deep ground of the `cinematic` level, the text on it, and the accent on it; without them it uses `ink`, `ground`, and a lighter `accent`. `display` and `text` are font families you passed to `fonts.mjs`. `frame` is `window` or `bleed`. Missing colors come from `shared/brand.json`.
- `voice`: `voice` (a voice name of the TTS model), `style` (a delivery note in the brand's tone), and optionally `speed` and `model`. Without `speed`, the motion level sets it. Leave `voice` out, and every `say`, for a video with no voice.

### Beats

| Kind | Fields | Shows |
|---|---|---|
| `intro` | `text` (the product's name), `sub`, `logo` (an id in `assets/extra/`), `dur` | The logo, the name, and a few words under it. The first beat |
| `title` | `text` (mark the accent phrase with `*asterisks*`), `kicker`, `dur` | Words arriving on the ground, the level's way. `kicker`: a small line above them that names the part ("Part 2 of 4", "Campaigns"), for a video over 90 seconds |
| `shot` | `shot` (the name of `shots/<name>.mjs`), `headline`, `caption`, `zoom`, `speed`, `trim: [from, to]`, `open`, `frame` | The recorded product under the camera. `headline`: title words over the shot's opening, for the first shot of the video (same `*accent*` marks as a title). `caption`: a short label at the bottom as the shot opens, for a shot that needs one. `zoom`: this shot's closest zoom. `speed`: play the whole shot faster. `trim`: clip seconds to keep. `open`: `"close"` starts the shot already framed on its first look, in place of the whole page. It works only when the shot's first action after `goto` is an `act.look()` |
| `stat` | `value`, `prefix`, `unit`, `label`, `note`, `dur` | One number (it counts up at `lively` and `cinematic`), its label, and a small source note |
| `image` | `image` (an id in `assets/extra/`), `text`, `dur` | A full-frame picture with words over it |
| `scene` | `scene` (a name), `visual` (what it shows, for the storyboard), `dur` | A scene drawn in code by the job's `scenes.js`: `drawn("<name>", (t, b) => { … })` |
| `outro` | `text`, `sub`, `cta`, `logo`, `dur` | The logo, the product's name, the takeaway, and a call to action when the user gave one. The last beat |

Every kind also takes `say`: the line the voice speaks on that beat (`references/shot-direction.md` → Voice), and `sayAs`: the same line respelled for the voice when it gets a name wrong. The captions show `say`. A line starts as its beat does. On a shot, `sayOn` starts it on one action instead: give the `label` of that `act` call (`"sayOn": "the Results tab"`), and the words fall on the picture they are about at every motion level.

`dur` is optional everywhere: the motion level sets it, and a beat stays until its spoken line has ended. A title's line may run on into the shot after it.

## Voice files

`voice.mjs` reads the `say` lines and `plan.json` → `voice`, writes `lines.json`, and makes one clip a line in `vo/`. It keeps each clip by its words, voice, style, and speed, so only a changed line costs again. `voice.mjs --provider silent` writes silent clips of about the right length, for the rough cut. Never edit `lines.json`: change the plan and run `voice.mjs` again, then `cut.mjs`.

## music.json

```json
{
  "prompt": "Modern and warm, for a software product: piano and soft synths, optimistic and assured, D major",
  "style": "Warm and unhurried: felt piano over a soft pad with a light pulse, brushed percussion at most, 86 to 96 BPM.",
  "sections": [
    { "at": 0, "text": "opens small and simple: one instrument, setting the mood", "gain": -3 },
    { "at": 2, "text": "the pulse arrives and the piece starts to move", "gain": 0 },
    { "at": 31, "text": "the high point: the fullest and brightest moment of the piece", "gain": 3 },
    { "at": 36, "text": "settles back, lighter, and moves on", "gain": 0 },
    { "at": 57, "text": "resolves: the main motif once more, a warm final chord, and a ring-out", "gain": 2 }
  ]
}
```

You write `prompt`: the instruments and the mood for this brand, with no tempo. `cut.mjs` writes `style` (the motion level's energy) and `sections` (the opening, the first shot, the stat, the close) every time it runs, so a track always matches its cut. A section's `gain` is how many dB `mix.mjs` raises or lowers the music there: the opening sits 3 dB down, the stat 3 dB up, the close 2 dB up. Edit a `gain` after `cut.mjs` to shape one cut; the next `cut.mjs` writes the defaults again. The times are hints to the model, not sync points. A changed prompt, level, or cut length makes a new track (about $0.08): run `music.mjs` when the cut is settled.

## cut.json

`cut.mjs` writes it and prints a summary: each beat's times, and for a shot its camera moves, clicks, and typed lines. Read the summary; open the file when a frame on the contact sheet needs explaining.

- `beats[].start`, `end`: seconds in the video. Beats overlap by the level's transition. `say`: the line spoken on the beat.
- A shot's `map`: `[clipFrom, clipTo, videoFrom, videoTo]` rows, the clip's time laid onto the beat's. A row with equal clip times is a held frame.
- A shot's `cam`: `{ a, b, x, y, z, on }` rows. The camera moves between `a` and `b` (seconds in the beat) to look at viewport point `(x, y)` at zoom `z`. `on` is the label of the action it serves.
- You may edit a value by hand for a last nudge. `cut.mjs` overwrites the file, so fix the shot or the plan when you can.
