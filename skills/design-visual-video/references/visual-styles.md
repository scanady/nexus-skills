# Visual styles

Pick one style per video and hold it. Each preset gives the image style line for `assets.json`, fonts for `fonts.mjs`, a palette, the motion level it was built for (`references/motion-craft.md` → Motion levels), and motion notes. Adapt the preset to the subject. Do not ship the preset unchanged: build the opening around an object or metaphor from this subject.

A reviewer called AI explainers "flashy slide decks" and "office templates". What makes this skill's output look made, not templated: one motion level held throughout, type set with care on a ground with room, motion keyed to words, and a consistent palette. Use at most 2 background colors per video, plus scene-specific paper or tint changes. A preset names only its chapter transition; choose every other transition by how two scenes relate (`references/motion-craft.md` → Continuity between scenes).

## Choosing a style

A brand's own look comes first (Explaining a real product or brand, below). With no brand, start here:

| Subject and viewer | Start from | Level |
|---|---|---|
| A product, a platform, an AI or developer tool, explained on its real screens; expert or executive viewers | 2. Monochrome product | `minimal` |
| An idea, research, a company or policy story; a subject that needs trust | 1. Editorial type-led | `calm` |
| An architecture, a codebase, a system | 6. Blueprint | `calm` |
| A feature for a broad business audience, with no real UI to show | 7. Clean product explainer | `calm` |
| A concept for a general or young audience; a social feed | 3, 4, 5, or 8 | `lively` |
| A launch or brand film | 1 or 2 on the dark ground, or 5 | `cinematic` |

The hand-made styles (3, 4, 8) charm a general audience and undercut a serious one. For a company, a product, or research, choose 1 or 2 unless the brief asks for play.

## 1. Editorial type-led

The words carry the video. A warm paper ground, a serif headline, one accent color, and most of the frame left empty.

- **Level:** `calm`. `cinematic` for a launch film, on the dark ground.
- **Image style:** "Loose hand-drawn ink line illustration, a single line weight, simple organic shapes with flat fills in one warm accent color, wide empty space around the subject, no shading, no gradients, no text." Use few images: 2–5 for 60 s, each one object or one figure. Many scenes have no image at all.
- **Backgrounds:** flat `bg()`. One light ground and one dark ground, both warm. `FINISH.grain` 0.02–0.03, no vignette on the light ground.
- **Fonts:** `"Source+Serif+4:wght@400;600" "Inter:wght@400;600"`. The serif sets headlines and the key line; the sans sets labels and numbers.
- **Palette:** paper `#f4f1ea`, ink `#1a1917`, dark `#191816`, ink on dark `#f1eee6`, muted `#6f6b63`, and one accent from the subject (a clay `#c8643c`, a deep green `#2f5d50`, or a blue `#2f4f8f`).
- **Motion:** headlines rise line by line (`rise`); a key sentence builds on the voice (`by: "word"`); illustrations draw on or fade up; one slow push in a scene; chapter transition: `fade`. Hold each statement before the next arrives.

## 2. Monochrome product

The product is the picture. Near-black or white ground, one grotesque sans, real UI in a plain frame, one accent used only for what the voice names.

- **Level:** `minimal`. `calm` for viewers new to the product; `cinematic` for a launch film.
- **Image style:** none by default. Show real screenshots (`assets/extra/`, or the project's `shared/screenshots/`) and draw everything else in code. When a scene needs an object: "Studio photograph of a single object on a seamless near-black ground, soft top light, no text."
- **Backgrounds:** flat `bg()`: `#0b0b0c` or `#ffffff`, and the other for one contrast scene. No grain, no vignette, no gradient.
- **Fonts:** `"Inter+Tight:wght@500;600" "JetBrains+Mono:wght@400"`. Headlines in the sans at weight 500–600 with tight tracking (`tracked("-2px", …)` at 120 px); code, prompts, and labels in the mono.
- **Palette:** ground `#0b0b0c`, text `#f5f5f4`, muted `#8a8a86`, hairline `#26262a`, and one accent (`#3b82f6`, or the product's own).
- **Motion:** text fades in and cuts away; the UI holds still while `screen()` zooms to the element the voice names; a prompt types on with `reveal` and the reply arrives after it; chapter transition: `cut`. The signature moment is the video's one real move.
- On product screens, follow the Product screen motion rules under 7. Clean product explainer.

## 3. Paper collage (the Reddit "whimsical hand-drawn collage" look)

- **Level:** `lively`.
- **Image style:** "Hand-cut paper collage illustration, torn paper edges with a thin white rim, visible paper grain, warm vintage palette (kraft brown, cream, teal, mustard, tomato red, navy), thick slightly wobbly near-black ink outlines, flat soft lighting, playful and friendly, no text."
- **Backgrounds:** "green" key for every sprite. Draw paper backgrounds in code (`bg()` + `grain`), or generate 1–2 "scene" paper textures.
- **Fonts:** `"Caveat:wght@700" "Nunito:wght@400;800"`, or `"Permanent+Marker"` for stamps.
- **Palette:** ink `#1f1a17`, paper `#f4ecd8`, kraft `#c9a77c`, teal `#2f8f8a`, mustard `#e0a526`, tomato `#d8452f`, navy `#23395b`.
- **Motion:** `pop()` entrances for sprites, slight rotations (±0.06 rad), `boil` jitter on sprites (`noise(boil(t,8))*1.5` px), chapter transition: torn-paper `wipe`, stamp + `shake()` + `thud` on key facts, red handwritten annotations with `ink()` arrows.
- **Mascot:** one simple character (a cardboard robot, a paper bird). Generate it once, then use `ref` for every other pose.

## 4. Whiteboard / sketchnote

- **Level:** `lively`. `calm` when the subject is serious and the board is the only playful thing.
- **Image style:** "Black marker line drawing on white, clean single-weight strokes, minimal flat color accents in one color, sketchnote style, no shading, no text."
- **Backgrounds:** "green" or "scene" on pure white. Or skip images and draw everything with `ink()`/`arrow()`.
- **Fonts:** `"Patrick+Hand"` or `"Kalam:wght@400;700"`.
- **Palette:** white `#fbfbf8`, ink `#1b1b1b`, one accent (blue `#2d6cdf` or orange `#f06a28`).
- **Motion:** everything writes on (`reveal`), `type` sfx for text, camera pans between areas of one big board (translate in `underlay`), chapter transition: a pan or `cut`, no wipes.

## 5. Flat vector editorial (Kurzgesagt-adjacent)

- **Level:** `lively`. `cinematic` for a film built on scale and depth: parallax layers with `depth()`, no overshoot.
- **Image style:** "Flat vector illustration, bold simple geometric shapes, subtle gradients, soft long shadows, rich saturated palette on a deep background, clean edges, no outlines, no text."
- **Backgrounds:** `gradientBg()` deep navy/purple; sprites "green" keyed.
- **Fonts:** `"Poppins:wght@500;800"` or `"Fredoka:wght@500;700"`.
- **Palette:** bg `#1d1b3a`→`#2b2159`, accents `#ffb347`, `#ff6f91`, `#5ee6c4`, `#6fa8ff`, text `#ffffff`.
- **Motion:** smooth `outCubic` / `inOutCubic`, parallax layers (move far layers less), chapter transition: `push`, glow via shadowBlur, no boil.

## 6. Blueprint / technical

- **Level:** `calm`.
- **Image style:** "Technical blueprint illustration, white and light-cyan line art on blueprint blue, precise isometric linework, dimension marks, no text."
- **Backgrounds:** blueprint blue `#1f4e8c` with a code-drawn grid.
- **Fonts:** `"IBM+Plex+Mono:wght@400;600"` + `"IBM+Plex+Sans:wght@600"`.
- **Motion:** lines draw on, labels type on, measured and calm. Best for architecture and codebase explainers.

## 7. Clean product explainer (SaaS)

- **Level:** `calm`. `minimal` when most scenes show real UI.
- **Image style:** "Clean modern 3D-ish illustration, soft clay render, pastel palette, rounded shapes, studio lighting, isolated object, no text."
- **Backgrounds:** light `#f6f7fb`; UI panels drawn in code with `rrect` (never generate UI screenshots with text in them).
- **Fonts:** `"Inter:wght@400;700"` or `"Plus+Jakarta+Sans:wght@500;800"`.
- **Motion:** crisp `outQuint`, cards that slide and stack, cursor or highlight to guide the eye, chapter transition: `fade`.
- For real product UI, capture the screens from the running product with `screens.mjs` (`references/screen-capture.md`), or copy them from the project's `shared/screenshots/` when it has them (check `rights` in `shared/assets.json`). To show the product in use, live, play a recorded shot in the scene (`references/workflow-script.md` → Playing a recorded product shot in a scene).
- **Product screen motion:** use `screen()`, `spotlight()`, `cursor()`, and `compare()`, with every callout placed from a measured mark (`references/engine-api.md` → Product UI helpers, Marks), and the camera rules in `references/motion-craft.md` → Camera language. Never invent UI that is not in the screenshot: if a state is missing, ask for another screenshot.

## 8. Chalkboard

- **Level:** `lively`.
- **Image style:** "White and pastel chalk drawing on a dark green chalkboard, dusty chalk texture, hand-drawn, no text."
- **Fonts:** `"Gochi+Hand"` or `"Schoolbell"`.
- **Palette:** board `#2e4a3a`, chalk `#f2f2ea`, pastel yellow/pink/blue.
- **Motion:** write-on everything, higher `wobble` (3–4), `grain` 0.08.

## Type and layout

At `minimal` and `calm` there is little motion to hide behind, so the still frame must be right. These hold for every style.

- **Two families at most**, and three text sizes: a headline, a body size, a label. Set them once as constants and reuse them. A fourth size needs a reason.
- **Headlines are large and tight**: 96–160 px at 1080p, line height 1.0–1.1, tracking −1% to −2% of the size for a sans (`tracked()` takes px). Labels in a mono or small caps get +4% to +8%.
- **Leave the frame mostly empty.** Keep a margin of at least 8% on every side, and let one element own the frame. When a frame feels thin, make the element larger; do not add a second one.
- **One alignment per scene**: a left edge that everything shares, or a centred stack. Keep the same left edge across scenes, so cuts do not jump.
- **Lines of 2–6 words.** Break a headline by sense, with `\n`, not by where the width runs out.
- **Depth without decoration**: one soft shadow under a card or a screen, a hairline border, nothing else. No glows, no gradient text, no glass.
- **Check it still.** Pause on any frame: it should work as a poster. If it does not, motion will not save it.

## Explaining a real product or brand

- Match the brand instead of picking a preset. Read the site's CSS for its color variables and `font-family` values, and screenshot the site to see the look.
- Use the brand's own photos where they fit: put them in `assets/extra/` (resized to ≤ 1920 px) and draw them with a cover-fit photo helper. They show the real product, which no model can.
- Generate only the shots the brand does not have. To keep the product and the look consistent, save a 1024 px PNG of a brand photo as `assets/raw/<id>.png` and list that id in the image's `ref`.
- Brand photos have rights. Record which ones you used in the delivery README, and tell the user to confirm usage before publishing.

## Image generation rules

- One `style` line in `assets.json` for the whole video. Put subject detail in each image's `prompt`.
- Ask for no text in images. Put all words on screen with `text()`: generated text is often misspelled, and code text stays sharp and editable.
- Sprites (characters, objects): `"background": "green"`, `"aspect": "1:1"`. Full backgrounds: `"background": "scene"`, `"aspect": "16:9"`.
- Character consistency: generate the hero pose first. Then give every other pose `"ref": ["hero-id"]` and describe only the change ("same robot, now waving").
- Keep the count low: 4–10 images for a 60 s video. Code-drawn shapes, arrows, charts, and diagrams are free, sharper, and animate better. Diagrams must always be code.
- Look at every generated image (open the PNG) before you use it. Reject hands with wrong finger counts, garbled pseudo-text, wrong subject, or a green fringe. Regenerate with a changed prompt, at most once per image, then simplify the composition.
- Charts and numbers are code (`rrect`, `ink`, `text`), never generated images.
