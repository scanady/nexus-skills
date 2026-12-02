# Engine API for scenes.js

`build.mjs` joins `assets/player.html` + `assets/engine.js` + the job's `scenes.js` into one self-contained `out.html`. You write **only `scenes.js`**. Do not edit `engine.js` for a single video.

`assets/example/scenes.js` is a complete, working example at the `lively` motion level. Copy its patterns, not its content. This file says what the engine can do; `references/motion-craft.md` says how to use it well (the motion level, eye path, timing, camera, transitions, the signature moment). Read both before writing scenes.

## The one rule: pure function of time

Every frame is `drawFrame(t)`. The renderer draws frames out of order and in parallel browser pages. So:

- Compute every position, opacity, and size from `t`. Keep no state that changes between frames.
- Do not use `Date.now()`, `performance.now()`, `setTimeout`, `requestAnimationFrame`, CSS transitions, or DOM elements. The engine replaces `Math.random()` with a seeded version and logs an error when you call it. Use `rng(seed)` or `noise(x)`.
- Precompute expensive things once, at the top level or in an optional `async function setup() {}`. For example: offscreen canvases or a pre-rendered texture. The engine calls `setup()` after it loads images and fonts.

## Globals you can use

| Name | Meaning |
|---|---|
| `W`, `H`, `FPS`, `DUR` | Canvas size, frame rate, video length in seconds (from `timeline.json`) |
| `ctx` | The 2D canvas context. Use it directly for anything the helpers do not cover |
| `DATA` | Build data: `DATA.fontFamilies` (order from `fonts.mjs`), `DATA.seed`, `DATA.title`, `DATA.cues` |
| `MOTION` | The motion level's timings (below) |
| `IMAGES` | Loaded images by id (`IMAGES.robot`), from `assets/<id>.png` and `assets/extra/*` |
| `CUES` | `[{start, dur, text, words:[{w, t}]}]`, one entry per narration line |
| `END` | The time the last word ends |

## Timing: key everything to the narration

| Function | Returns |
|---|---|
| `at(line, "word", nth = 1)` | The time the nth occurrence of `word` is spoken in line `line` (0-based). Case, accents, and punctuation are ignored. A miss logs a console error that `lint.mjs` reports |
| `lineStart(i)`, `lineEnd(i)` | The start and end of line `i` |
| `seg(t, a, b)` | Progress 0→1 of `t` through `[a, b]`, clamped |
| `within(t, a, b)` | `a <= t < b` |
| `enter(t, start, {i, len, rise})` | One entrance in the motion level's timing (below) |
| `pop(t, start, len = 0.45)` | Overshoot entrance curve (`outBack`): 0 → overshoot → 1. Only at the `lively` level, for objects and sprites; not for text or UI (`references/motion-craft.md` → Timing). `lint.mjs` warns at the other levels |
| `fadeIO(t, a, b, f = 0.3)` | Fade in at `a`, fade out at `b`. Pass `MOTION.exit` as `f` |

Never write literal seconds for story beats. Literals desync as soon as a voice, a line, or a pause changes. Derive every time from `at()`, `lineStart()`, or `lineEnd()`, plus small offsets.

When `cues.json` says `"timing": "estimated"` (OpenRouter and Gemini TTS give no word timestamps), word times can be off by about 0.2–0.4 s inside a line. Line starts and ends are exact. Key the big beats to line boundaries or to long, stressed words.

## Motion level

`brief.json` → `motion` names the video's level: `minimal`, `calm`, `lively`, or `cinematic` (`references/motion-craft.md` → Motion levels). `build.mjs` stops when it is missing. The level sets the engine's defaults (`CAM.drift`, `FINISH.grain`, `FINISH.vignette`, a scene's `tlen`, motion blur in the final render) and gives you its timings:

| Name | Meaning |
|---|---|
| `MOTION.level` | The level's name |
| `MOTION.enter`, `MOTION.exit`, `MOTION.stagger`, `MOTION.tlen` | Seconds: an entrance, an exit, the gap between items in a group, a scene change |
| `MOTION.rise`, `MOTION.blurIn` | Pixels: how far an entrance travels, and the defocus it starts from. Both are 0 at `minimal` |
| `MOTION.ease` | The entrance curve, a function 0..1 → 0..1 |
| `enter(t, start, {i, len, rise})` | Returns `{k, a, dy, blur}` for an entrance that starts at `start`: eased progress, alpha, the offset to add to `y`, and the defocus for `blurred()`. `i` is the item's place in a staggered group. `len` and `rise` override the level for one large element |

Build every entrance from these, so a change of level changes the whole video and no scene drifts from it:

```js
draw(t, local, s) {
  // a headline that rises line by line, starting just before the voice says "decision"
  text("A decision the same day", 160, 420, { size: 120, weight: 800, maxWidth: 1200, rise: seg(t, at(3, "decision") - 0.2, at(3, "decision") + MOTION.enter) });
  // three cards, one after another, on the word "three"
  ["Form", "Review", "Decision"].forEach((label, i) => {
    const e = enter(t, at(3, "three"), { i });
    blurred(e.blur, () => {
      rrect(160 + i * 420, 620 + e.dy, 380, 160, 24, { fill: "#fff", shadow: true, alpha: e.a });
      text(label, 350 + i * 420, 716 + e.dy, { size: 44, align: "center", alpha: e.a });
    });
  });
  // an exit: fade out over MOTION.exit before the scene ends
  const out = 1 - ease.inCubic(seg(t, s.end - MOTION.exit, s.end));
}
```

## Scenes

```js
scene({
  name: "mechanism",
  start: lineStart(2) - 0.3,            // absolute seconds
  end: lineEnd(3) + 0.4,
  bg: "#e7f1f4",                        // optional flat background
  transition: "push",                   // "fade" (default) | "cut" | "push" | "zoom" | "wipe" (torn paper)
  tlen: 0.6,                            // transition length; leave it out to use MOTION.tlen
  cam: (t, local) => ({ zoom: lerp(1, 1.05, ease.inOutSine(seg(local, 0, 6))) }),   // optional camera
  draw(t, local, s) { /* t = absolute time, local = t - start */ },
});
```

- Put scene changes in the pause before a line, not on its first word: a boundary at `lineStart(k) - 0.45` with a 0.7 s transition finishes just as line `k` begins. A boundary at `lineStart(k)` makes the new scene's first text fade in over the old scene's text.
- The incoming scene draws over the outgoing scene during the overlap. Make each scene's `start` at least `tlen` (`MOTION.tlen` when you set none) before the previous scene's `end`. A gap between scenes shows black frames, and `lint.mjs` reports it as an error.
- Transitions: `fade` dissolves. `cut` switches at `start`. `push` slides the new scene in from the right and the old one out to the left. `zoom` flies through the old scene into the new one. `wipe` tears across like paper. Which one to use, and which ones the level has, is in `references/motion-craft.md` → Continuity between scenes; `lint.mjs` warns on one the level does not have.
- `underlay(fn)` draws `fn(t)` under every scene. `overlay(fn)` draws `fn(t)` over every scene (captions, a logo bug, a progress bar).
- `FINISH` controls the frame finish: `{grain, vignette, fadeIn: 0, fadeOut: 0.7}`. The level sets `grain` and `vignette`; set a value to `0` to turn that effect off. A vignette suits a dark ground: on a light ground keep it at 0.15 or less, or it reads as dirt. `fadeIn` is off because the first frame is the thumbnail: draw a finished picture at `t = 0`, with the first scene starting at 0.
- Motion blur: at the `cinematic` level, `render.mjs` averages 8 sub-frames for each frame of the final render, so fast moves smear as on film. The draft render, the contact sheets, and the HTML player show sharp frames. The final render takes about three times as long.

### Camera

- `cam(t, local)` returns `{x, y, zoom, rot}`, each optional. The camera looks at canvas point `(x, y)` (default: the centre); `zoom` 1 shows the whole frame; `rot` is in radians. `draw()` runs under it. `bg()` and `gradientBg()` always fill the frame, so a pull-out below zoom 1 never shows an edge, but your own shapes must reach past the frame.
- `depth(d, fn)` draws `fn` as a layer at depth `d`, for parallax: `0` ignores the camera (a far background, a title that stays put), `1` is the scene's own plane, and above `1` is foreground that moves more. Call it at the top level of `draw()`, not inside your own `ctx` transforms.
- `blurred(px, fn)` draws `fn` out of focus by `px`. Use it for a far or near layer, for a focus pull (ease `px` to 0 on the layer the voice names, and up on the other), and for `enter().blur`. It costs render time on large images: blur layers, not the whole frame.
- A slow drift keeps stills alive. `CAM.drift` is a number (the level sets it; `0` turns it off) or a function of time `t => number`, which the engine evaluates on every frame: use it to ease the drift to 0 during a held key moment (`references/motion-craft.md` → Camera language). `shake(time, amp = 10, len = 0.35)` adds an impact shake, at the levels that have one.
- `hit(time, len = 0.15)` says the picture changes suddenly at `time` on purpose (a hard swap of content inside one scene). `verify.mjs` then does not report a small jump there.

```js
// A push toward the subject over the line, with a far layer that moves less and stays soft.
scene({
  name: "queue", start: lineStart(4) - MOTION.tlen, end: lineEnd(4) + 0.5, bg: "#0e0f12",
  cam: t => { const k = ease.inOutQuart(seg(t, lineStart(4), lineEnd(4))); return { x: lerp(W / 2, 1180, k), y: lerp(H / 2, 500, k), zoom: lerp(1, 1.25, k) }; },
  draw(t) {
    depth(0.4, () => blurred(6, () => img("skyline", W / 2, 620, { w: W * 1.2 })));
    img("desk", 1180, 560, { h: 520, shadow: {} });
    depth(0, () => text("Three weeks", 120, 180, { size: 96, weight: 800, color: "#fff", rise: seg(t, at(4, "three") - 0.2, at(4, "three") + MOTION.enter) }));
  },
});
```

## Drawing helpers

| Helper | Notes |
|---|---|
| `text(str, x, y, {font, size, weight, italic, color, align, baseline, maxWidth, lineHeight, reveal, rise, by, alpha, stroke:{width,color}, rot})` | Wraps at `maxWidth`. `reveal` 0..1 types it on. `rise` 0..1 brings it in one unit after another in the level's ease: each line slides up from behind a mask, or with `by: "word"` each word fades up. Pass `rise` a plain `seg()`; the engine eases and staggers it. At `minimal` the units fade in place. Returns `{w, h, lines}`. **Always use this for on-screen words**: lint checks only text drawn with `text()` |
| `measure(str, {font, size, maxWidth})` | Width in pixels, for layout before drawing |
| `tracked(ls, fn)` | Runs `fn` with letter spacing `ls` (`"3px"` for mono labels, `"-2px"` for tight headlines) and restores it. **Never set `ctx.letterSpacing` directly**: Chromium can read it back as `""` inside `save()`, writing `""` back is ignored, and the tracking leaks into every later text |
| `img(id, x, y, {w, h, anchor:[0.5,0.5], rot, scale, alpha, shadow:{blur,x,y,color}, clip})` | Draws an image asset. `clip` 0..1 reveals it left to right |
| `cover(id, x, y, w, h, {r, zoom, px, py, dim, alpha, shadow})` | Cover-fits a photo into a (rounded) box. Animate `zoom` from 1.02 to 1.1 over the scene for a slow push-in. `px`/`py` (0..1) choose the crop focus |
| `clip(id, ct, x, y, w, h, {alpha})` | Draws the frame of a recorded clip at clip time `ct` (seconds). Clips are frames in files beside the page, listed in `DATA.clips`; `capture.mjs` records them. Use `shot()` (Recorded shots, below), which adds the camera and the cursor |
| `ink(points, {t, reveal, width, color, wobble, boilFps, seed, passes, alpha})` | Hand-drawn polyline that writes on. Pass `t` so the line "boils" at `boilFps` |
| `arrow(x1, y1, x2, y2, {reveal, bend, head, ...ink options})` | Curved hand-drawn arrow |
| `highlight(x, y, w, h, {reveal, color, alpha})` | Marker swipe. Draw it before the text it sits under |
| `rrect(x, y, w, h, r, {fill, stroke, lineWidth, alpha, shadow})`, `circle(x, y, r, {...})` | Shapes |
| `bg(color)`, `gradientBg(c1, c2, angle)` | Full-frame fills |
| `captions(t, {y, size, color, active, box, font, maxWords})` | Burned-in, word-highlighted captions. Call it from `overlay()`. The MP4 also gets a soft caption track, so burned-in captions are optional. Use them for social or muted autoplay |
| `ease.*` | `linear`, `inCubic`, `outCubic`, `inOutCubic`, `outQuart`, `inOutQuart`, `outQuint`, `outExpo`, `inOutSine`, and the overshoot curves `outBack`, `outElastic` (`lively` only) |
| `lerp`, `clamp`, `noise(x, seed)` (smooth −1..1), `rng(seed)`, `boil(t, fps)` (stepped time) | Math |

Fonts: `DATA.fontFamilies[0]` is the first family passed to `fonts.mjs`, and so on. With no fonts, the engine uses the system sans-serif, which looks generic, so always embed fonts.

## Product UI helpers

For product demos. Show the real UI from a screenshot, move a camera over it, and keep callouts on the right element. All four are pure functions of their arguments.

| Helper | Notes |
|---|---|
| `screen(id, x, y, w, h, {chrome, r, shadow, focus, zoom, alpha, dim})` | Draws `IMAGES[id]` in a product frame. `chrome`: `"browser"` (default, thin bar with three dots), `"app"`, `"phone"`, `"none"`. `focus` is a mark name, or `[x0, y0, x1, y1]` in 0..1 of the screenshot. `zoom` 0..1 moves the camera from the whole screenshot (0) to the focus region filling the frame (1). Ease it yourself. The zoom is drawn from the source pixels, so it stays sharp, and it never shows outside the screenshot. Returns `{mark(name, pad, shown), pt(u, v), rect(u0, v0, u1, v1), visible(u, v)}` |
| `spotlight(x, y, w, h, {r, alpha, color, reveal, ring, ringColor})` | Dims the whole frame except a rounded rect. `alpha` is the dim strength (default 0.55). `reveal` 0..1 fades it in. `ring` is the outline width (0 = none). Draw it after the content it dims |
| `cursor(path, t, {clicks, color, size, alpha})` | A pointer. `path` is `[{x, y, t}]` in canvas coordinates with absolute times. It eases between keyframes, sits at the first point before the first key and at the last point after it. Each time in `clicks` gives a press and an expanding ring. It does not play sound: add `sfx(time, "click")` |
| `compare(x, y, w, h, {before, after, split, labels, r, font, size, color, accent})` | Before/after of two image ids. `split` 0..1 is the divider position. Animate it. `labels` is `[beforeLabel, afterLabel]` |

### Marks: callouts that land on the element

Every box, ring, spotlight, cursor target, and label that points at part of a screenshot comes from a **mark**: the measured box of one element, stored in `assets/marks.json`:

```json
{ "portal-quote": { "price": [0.214, 0.318, 0.402, 0.371], "apply": [0.71, 0.86, 0.84, 0.91] } }
```

Values are `[x0, y0, x1, y1]` in 0..1 of the image. `ui.mark(name, pad, shown)` returns the element's canvas rect `[x, y, w, h]` at the current zoom, grown by `pad` px. Pass `shown`, the visibility of what you draw with it (its reveal or alpha), so `lint.mjs` and `shots.mjs` judge it only while it is on screen. Call `mark()` under the same transform as `screen()`.

Never type canvas positions or screenshot fractions for a callout, and never read them off the image by eye and type them in: they land beside the element, and they drift when the zoom changes. That is the most common defect in a video built on product screens.

**Get marks from the browser** whenever the product runs somewhere you can reach. It is exact. `screens.mjs` captures the screen and measures every element you name in the same step (`references/screen-capture.md`):

```js
// screens/quote.mjs
export async function run(act) {
  await act.goto("/quote/42");
  await act.still("portal-quote", { marks: { price: act.page.getByText("$23.63"), apply: act.page.getByRole("button", { name: "Apply" }) } });
}
```

It measures the visible thing, not its container: a heading's `<h1>` is as wide as its column, so the mark is the box of its words.

**For a screenshot you did not capture**, measure on a grid: `node <skill>/scripts/marks.mjs grid <id>` writes `shots/grid-<id>.jpg` with labelled lines every 0.05 and faint ones every 0.01. Read the element's edges from it.

**Prove every mark** before you use it: `node <skill>/scripts/marks.mjs proof` draws each mark on its screenshot (`shots/marks-proof-<id>.jpg`). Each box hugs its element, with no gap and no cut-off. Fix the numbers and run it again until they do.

**Check them in the video**: `shots.mjs --auto` also writes `shots/marks-NN.jpg`, a full-size crop of every callout just after it appears, with the measured box dashed in yellow. The ring you drew sits on the dashed box, and the dashed box sits on the element. `lint.mjs` fails a callout that lies outside the visible part of its screen.

```js
// Line 2 says: "Open the settings, then click Save." marks.json has app.settings and app.save.
draw(t) {
  const z = ease.inOutCubic(seg(t, at(2, "settings") - 0.6, at(2, "settings") + 0.4));   // camera in
  const back = ease.inOutCubic(seg(t, lineEnd(2) - 0.2, lineEnd(2) + 0.6));             // pull back
  const ui = screen("app", 260, 120, 1400, 840, { focus: "settings", zoom: z * (1 - back) });
  const tc = at(2, "save"), k = seg(t, tc - 0.5, tc - 0.2) * (1 - back);
  const [bx, by, bw, bh] = ui.mark("save", 16, k);
  spotlight(bx, by, bw, bh, { r: 18, reveal: k, ring: 4 });
  const cx = bx + bw / 2, cy = by + bh / 2;
  cursor([{ x: cx - 260, y: cy + 140, t: tc - 1.0 }, { x: cx, y: cy, t: tc }], t, { clicks: [tc] });
}
// once, at the top level:
sfx(at(2, "save"), "click");
```

`pt`, `rect`, and `visible` map raw screenshot coordinates to the canvas at the current zoom, for things that are not an element: the end of an arrow, the edge of a region.

## Recorded shots

A scene can play a recorded product shot: the real product, under the camera a product video uses. `capture.mjs` records it from `shots/<name>.mjs` (`references/shot-capture.md`), and `build.mjs` cuts every clip in `clips/` at the video's motion level and prints how long each runs.

| Helper | Use |
|---|---|
| `shot(name, { start, end, fit, frame })` | The cut shot, placed at `start` (video seconds). Returns `{ dur, draw(t) }`. Call it once, at the top level, and call `draw(t)` inside the scene. `end`: where the scene ends; a shot that needs more time logs an error that says how much. `fit: true`: play it faster to fit. `frame: "bleed"`: fill the frame, with no window |

```js
const S4 = { start: lineStart(6) - 0.3, end: lineEnd(7) + 0.6 };
const results = shot("results", S4);
scene({ name: "in-the-product", ...S4, bg: PAPER, draw(t) {
  results.draw(t);                                            // the window, the camera, the cursor, the clicks
  text("In the product", W / 2, 96, { font: HEAD, size: 56, align: "center", alpha: enter(t, S4.start + 0.4).a });
} });
```

- The shot draws its own window on your background, and registers its own click sounds and planned jumps. Do not add a cursor or a spotlight over it: the recording has the real one.
- The camera goes to each click, typed line, and `act.look()` in the shot script. To change what it frames, change the shot script and record again; do not move the scene's camera over it.
- Options for the cut go in `storyboard.json`, on the scene: `"shot": { "name": "results", "zoom": 1.8, "speed": 1.2, "trim": [0, 9] }`.
- The frames stay in `clips/`, beside `out.html`. A video with a shot has no single-file player.

## Sound

| Function | Notes |
|---|---|
| `sfx(time, kind, {gain, pitch})` | Kinds: `pop click tick whoosh swoosh ding chime thud sparkle riser boom type`. `riser` takes `{len}`. `type` takes `{count, every}` |
| `music({bpm, key, mood, level})` | Turns on the built-in synth bed. Moods: `bright`, `calm`, `serious`, `mysterious`. `mix.mjs` uses it only when `EXPLAINER_MUSIC_PROVIDER=synth` |

Which events get a sound, and how many, is in `references/motion-craft.md` → Sound. Vary `pitch` (0.8–1.3) on repeated pops so they do not sound mechanical. `mix.mjs` sets the final levels.

## Hooks the scripts use (do not call them yourself)

`window.__ready`, `__render(t, samples)` (async: it waits for a recorded clip's frame), `__renderAudio("sfx" | "music")`, `__meta`, `__text()`, `__marks()`, `__overshoot()`, `__active(t)`, `__sfx()`, `__canvas`.

## Common defects and fixes

| Defect | Fix |
|---|---|
| Label sits on top of another label or the title | Lay out with `measure()`. `lint.mjs` flags overlaps |
| Text leaves before it can be read | Hold it for the reading time in `references/qa-and-failure-modes.md`. `lint.mjs` flags it |
| Empty frames at the start of a scene | Draw something from the scene's first frame. Build up detail on the words |
| Everything moves at once | One focal motion at a time. Stagger a group with `enter(t, start, { i })` |
| A loop or strip runs out of content | Draw 3 repeats and scroll modulo one repeat width |
| A sprite pops in with a hard edge | Bring it in with `enter()` (scale or offset plus alpha; `pop()` at the `lively` level), and add a `shadow` to cut-outs |
| `Identifier 'X' has already been declared` | `scenes.js` shares one scope with the engine. Rename your constant: the engine owns the names in this file, and `SCENES`, `HOOKS`, `SFX`, `MUSIC`, `MARKS`, `NOTE`, `R` |
| An `at()` miss | The word is not in that line (check the line index, which is 0-based) or it is spelled differently. Read the console error |
