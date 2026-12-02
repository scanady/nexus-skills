# Direction

How a product video earns its time: a demo's 50 seconds, an overview's three minutes. Read it before you plan the beats, and again when you read the contact sheets. The story rules (viewer, concept, linking) are in `references/narrative-craft.md`; this file is what is specific to a video that shows a product in use.

## What the good ones do

Study of the product videos that AI and software companies publish with a launch (30 to 60 seconds each) shows the same few choices every time:

- **The product is the picture.** Real product footage fills 70% or more of the running time. It is large and sharp: the viewer reads the interface without leaning in.
- **Someone is using it.** A cursor moves, a field is typed into, a result arrives. Nothing is a slide of a screenshot.
- **The camera goes where the action is.** It sits close on the field being typed into, follows the click, and pulls back only to show where things are. The viewer never searches the screen.
- **Few words.** Three to six words on a plain ground set up each moment ("Stay on top of your deals"), and the product then does it. A voice, when there is one, says one short sentence a moment and then lets the product work. Music carries the pace.
- **A clear start and a clear end.** The product's mark and name open the video for two or three seconds, and close it with one line. The product is in use within the first few seconds.
- **Waiting is cut.** Loading, thinking, and long typing are removed or sped up. No shot waits.
- **One idea per moment, three or four moments.** Each is "the benefit, then the product doing it".

This skill is built to make that kind of video. When a brief pulls another way (a long narrated walkthrough, a how-it-works explainer), say so and suggest the skill that fits.

## The shape

| Beat | Length | Job |
|---|---|---|
| Intro | 2 to 3 s | The product's logo, its name, and what it is in a few words. The viewer knows what they are watching, and whose it is |
| First shot, with a headline | 8 to 12 s | The product on screen, with the viewer's question or problem over it for 3 seconds (the shot's `headline`). Then the product answering it: the most alive screen you have, something moving, changing, arriving |
| Title, then shot (2 or 3 more) | 2 to 4 s, then 6 to 12 s | One benefit, then the task that delivers it |
| Stat (optional, once) | 3 to 5 s | The one number worth remembering, large, alone |
| Outro | 4 to 5 s | The logo, the name, and the takeaway. The video ends; it does not stop |

- A demo runs 50 to 60 seconds. An overview or a walkthrough follows the same shape with more moments, in named parts (`references/video-types.md` → What changes with the type). `check.mjs` warns when the cut is more than 20% off `brief.json` → `lengthSec`.
- The product is on screen within four seconds, and for at least 60% of the video.
- Each title sets up exactly one shot. Two titles in a row is a slide deck.

## Intro and close

A video with no intro feels like it started without the viewer, and one with no close feels cut off.

- **Intro:** the product's name, its logo (`assets/extra/logo.svg` or `.png`, named in the beat's `logo`), and a `sub` of two to five words that says what it is ("Campaigns you can measure"). No sentence, no claim, no voice: the music starts here. It leaves in under three seconds.
- **Close:** the same lockup, with the takeaway as the `sub` ("Know what your outreach changed."). The voice says the name and the takeaway once, and stops. The music resolves under it.
- **Not a hard sell.** No "sign up today", no "book a demo now", no urgency, no price, no offer. A `cta` appears only when the user gave one, as one quiet line under the takeaway (a URL, "Ask your account team for a walkthrough"). The viewer should finish thinking about what the product did, not about being sold to.

## Voice

The voice is one person talking to the viewer, who sees the product while they listen. Give a beat a `say` line in `plan.json`; `cut.mjs` places it on the beat and keeps the beat on screen until the line ends.

- **One short sentence a beat, 8 to 18 words**, in a demo. An overview or a walkthrough may take two sentences, up to 30 words, on a beat that needs them. A title's line starts on the title and may run into the shot it sets up. Leave some beats with no line: a shot whose result speaks for itself, and the intro.
- **Put each line on its picture.** A shot's line starts when the shot does. When it is about something that happens later in the shot, name that action: `"sayOn": "<the label of the act call>"`.
- **Say what it means, not what it shows.** The screen shows the click. The voice says why the viewer cares: "So you hold back a control group that gets nothing", not "Now we open the Campaign tab".
- **Talk to "you".** Never a third-person name for the viewer (`brief.json` → `viewer.thirdPerson`), never "users".
- **The lines are one thought.** Read them in order with the picture off: each follows from the last by "so", "but", or "then" (`references/narrative-craft.md` §6).
- **Title and line agree, and differ.** The title is the benefit in five words; the line is the same benefit as a spoken sentence. Do not read the title aloud word for word.
- **Numbers:** say one number at most in a line, rounded the way a person says it ("twenty-four points"), and only when it is in `facts.md`. When the data is demo data, say so ("in this demo campaign").
- **Talk for less than three quarters of the video.** The music and the product need room. `check.mjs` warns above that.
- **The voice and its delivery** are in `plan.json` → `voice`: a voice name, and a `style` note in the brand's tone ("Confident and clear, a trusted advisor talking to a peer. No hype."). The motion level sets the speed. Audition a line before you commit: `voice.mjs --sample "…" --voice <name>`.
- `sayAs` respells a name the voice gets wrong ("OpenLife" as "Open Life"). The captions keep `say`.
- Every spoken line is also in the captions (`captions.srt`, a subtitle track in the MP4). The titles carry the story with the sound off.

## Find the moments

A demo shows tasks, not features (`references/narrative-craft.md` §3). Choose three or four things the viewer does today, and show each one done in the product.

1. From discovery, list every screen and what a person can do on it. Mark the ones where something visibly happens: a result appears, a chart animates, a list filters, a status changes.
2. For each candidate, finish the sentence "you want to …, so you …". Drop any you cannot finish in the viewer's own words.
3. Order them as a story with one through-line (one record, one customer, one working day), each following from the last by "so" or "but".
4. Open on the most alive one that also raises the viewer's question. Hold the result that answers the question for the signature moment.

## Titles

- **Three to seven words.** The viewer reads a title at a glance, in the two or three seconds it is on screen. The opening headline follows the same rules.
- **A benefit, not a label.** "Know what is not working, too", not "Command Center".
- **The viewer's words, to the viewer.** "Your", "you", or an imperative. Never a third-person name for them.
- **Accent the words that carry the benefit**: `"Start the next campaign in *minutes*"`. One phrase a title. `check.mjs` warns on a title with none.
- A number on a title or a stat card is in `facts.md`, with its source. When the product shows demo data, say so on the card (`note`).

## Shots

A shot is one task, start to finish, in 6 to 12 seconds of screen time. You script what happens (`references/shot-capture.md`); `cut.mjs` builds the camera and the timing from what happened.

- **Start where the task starts.** Open the page with `act.goto()`: loading is cut, and nothing happens for a moment (under a headline, until the headline has been read).
- **Open wide, then go in.** Every shot opens on the whole page for a second or two, so the viewer knows where they are, and then the camera goes to the first thing that matters. Context first, detail second: a close-up of a number means nothing until the viewer has seen the page it sits on. Set `"open": "close"` on a beat only for a second shot of a page the viewer has just seen whole.
- **Travel across what does not fit.** When the page is too wide or too dense to read whole (a journey, a pipeline, a timeline), follow the opening with `act.pan(from, to)`: the camera moves across it at a readable zoom, in the order the viewer should read it. When the content runs below the window, `act.scroll(dy)` scrolls the page itself. One pan or one scroll a shot.
- **Act, then look.** After a click or a typed line, point the camera at what changed (`act.look()`), not at the button. A click on "Replay" matters for what replays. Keep the click's `hold` short, so the camera leaves the button at once.
- **Say what is happening when the screen cannot.** A `caption` of a few words at the bottom of a shot names what the viewer is watching ("One week of your book, replayed"). It shows as the shot opens, stays long enough to be read, and leaves, so the result at the end of the shot is clear. Use it where a first-time viewer would ask "what am I looking at?", not on every shot.
- **The card, then the number.** A look frames the whole card around its target, so the viewer sees what the figure belongs to. When the voice names a figure, follow with a second look at the figure alone, close: `act.look([row, figure], { tight: true, zoom: 2.4 })`, and put the spoken line on it with `sayOn`. Whole page, card, figure: three steps in, never straight to the figure.
- **Look at regions, not only elements.** `act.look([first, last])` frames everything between two elements: a whole row, a diagram, a card with its heading.
- **End on the result**, and let it hold. The last look of a shot is what the viewer takes into the next title.
- **Four to six camera stops a shot.** More, and the camera never rests. `check.mjs` warns on a shot over 16 seconds.
- **Type for real.** A typed line is the most watchable thing in a demo. Type what this viewer would type.
- **Do not show what does not serve the task**: sign-in, empty states, settings, the same navigation twice.

## The camera

`cut.mjs` gives every click, typed field, look, and wide a camera stop:

- It opens on the whole page, for the level's opening time or as long as the headline is up.
- It goes as close as the motion level allows while keeping the whole target in view. A `zoom` on one `act` call or on the beat in `plan.json` overrides the level.
- A look never cuts the card it sits in. `capture.mjs` finds the card, table, or row around the target, and the camera pulls back just far enough to keep it whole, so the heading and the number beside the thing you point at stay in frame. When that would leave no real close-up, it frames the target alone. `tight: true` on a look turns this off.
- It arrives before a click or a typed line, so the viewer sees the action happen. It starts a look when the look starts.
- It stays on a look for the level's dwell, however long the shot script waited there.
- A stop too close to the last one makes no move.

When a frame is wrong on the contact sheet, fix the shot, not the cut: change the target of the look (often to a region), or its `zoom`. Edit `cut.json` by hand only for a last nudge; `cut.mjs` overwrites it.

## Motion levels

`brief.json` → `motion` sets the level for the whole video. A level is a whole treatment, not a speed setting: two levels of the same plan look and sound like two different videos.

| | `minimal` | `calm` | `lively` | `cinematic` |
|---|---|---|---|---|
| Feels like | A precise, quiet walkthrough | Unhurried and assured | Quick and bright | A launch film |
| Ground | The ground color, flat | The ground color with two soft lights | The accent color as a gradient, words in white | The dark color with accent lights that drift, and a vignette |
| Words arrive | Together, in a short fade | One by one, rising | One by one, popping in; a bar draws under the accent words | One by one, coming into focus, while the card pushes in |
| Title size | Smallest | Medium | Large | Largest |
| The window | Fills most of the frame; small corners, no shadow | Rounded, a soft shadow | Rounder, lands with a small bounce | Smaller on the ground, a deep shadow |
| Camera | Cuts from stop to stop | Eases, 1.0 s a move | Snaps, 0.45 s a move; the footage plays at 1.15× | Glides, 1.3 s a move, and keeps pushing in slowly through the shot |
| Closest zoom | 1.45× | 1.7× | 2.1× | 2.5× |
| A shot opens on the whole page for | 1.4 s | 1.5 s | 0.9 s | 1.6 s |
| It stays on a look for | 1.6 s | 1.2 s | 0.8 s | 1.3 s |
| Between beats | A cut | A 0.5 s dissolve | A 0.35 s push | A 0.6 s zoom |
| A stat's number | Arrives whole | Arrives whole | Counts up | Counts up |
| Motion blur | None | None | None | On every move, in the final render |
| Sound effects | None | A soft click on each click | Clicks, typing, a swoosh between beats | Clicks, typing, a whoosh between beats |
| Voice speed, at the `steady` pace | 1.0× | 1.05× | 1.12× | 1.03× |
| Music, at the `steady` pace | Sparse: one soft instrument, long rests, no drums, about 76 BPM | Warm and assured: piano over a pad, a light pulse, about 94 BPM | Upbeat: plucky synths, claps, a driving beat, about 118 BPM | Wide: low strings, a deep pulse, one clear rise, about 96 BPM |

- The table gives each level at the `steady` pace. The pace (`brief.json` → `pace`, `upbeat` by default) shortens the opening, the stays, and the moves, and quickens the footage, the voice, and the music's tempo (`references/direction.md`).
- `lively` is the default when the brand and the audience point nowhere. Choose `minimal` for expert or executive viewers and dense interfaces, `lively` for consumer products and social feeds, `cinematic` for a launch.
- `lively` and `cinematic` leave the brand's ground color for the accent and the dark color. When the brand does not allow that (a brand whose rule is "calm, not spectacle"), stay at `minimal` or `calm`, and say so.
- The amounts are in `scripts/lib/levels.mjs` (camera, timing, voice, music), `assets/compose.js` → `STYLE` (the look), and `scripts/lib/motion.mjs` (entrances). Do not type durations into a shot or a custom beat.
- To compare levels, cut the same clips again: change `motion`, then `voice.mjs`, `cut.mjs`, `music.mjs`, `mix.mjs`, `build.mjs`. Recording again is not needed. Each level gets its own music track: the level's style is part of the prompt.

## Look

- Take the ground, ink, and accent colors and the two fonts from the product's brand: `shared/brand.json` when the project has one, or the product's own CSS. Put them in `plan.json` → `look`. Add `dark` (the brand's deep color), `onDark`, and `accentOnDark` when the brand has them: `cinematic` uses them.
- Save the logo to `assets/extra/logo.svg` (or `.png`) as the brand shows it on a light ground. When the brand has a reversed logo for colored and dark grounds, save it as `logo-reversed`: `lively` and `cinematic` use it. Check the intro frame at your level: a mark that vanishes into the ground is the wrong file.
- `frame: "window"` shows the page as a window on the ground; it fills the frame as the camera closes in. `frame: "bleed"` fills the frame from the start. Use one for the whole video.
- Record at a viewport the product is designed for (1440×810 by default), at 2× so close framing stays sharp.
- Hide anything that is not the product (`plan.json` → `capture.hide`): a developer toolbar, a cookie banner, a chat widget.

## Sound

- The default is a voice over one generated music track. The music is there to carry the story, never to compete: `mix.mjs` holds it 20 dB under the voice while it speaks, keeps it there across a gap shorter than 2.5 seconds, and lets it rise slowly to 12 dB under only where the voice is away for longer (the intro, a long look, the close). It prints both numbers.
- The music follows the story. `cut.mjs` writes the sections into `music.json`: a small opening, the pulse arriving with the first shot, the high point at the stat, a resolve at the close. Each has a `gain` in dB that `mix.mjs` applies, so the bed lifts where the story does. Change a `gain` to shape it; the track itself is asked for the same arc.
- Write `music.json` → `prompt` for the brand: the instruments and the mood ("Modern and warm, for a software product: piano and soft synths, optimistic, D major"). Do not write the tempo or the energy: `cut.mjs` adds the level's style line and the sections (a lift at the stat, a resolve at the outro) every time it runs.
- `EXPLAINER_MUSIC_PROVIDER=file` uses a track the user has the rights to. `none` gives a voice with no music.
- Sound effects come from the level. Do not add more.
- You cannot hear the result. `verify.mjs` measures the loudness and checks that the words are understood in the final mix; say in the report that no person listened.

## Drawn scenes

The composer draws six kinds of beat itself: `intro`, `title`, `shot`, `stat`, `image`, and `outro` (`references/plan-and-cut.md`). A `scene` beat is yours to draw, for the one idea the product cannot show: where the data comes from, what happens overnight, how two systems fit.

- Plan it in `plan.json`: `{ "kind": "scene", "scene": "nightly", "visual": "Spend flows in every night and is checked against each budget", "say": "…" }`. The beat lasts 4 seconds, or as long as its spoken line.
- Draw it in the job's `scenes.js` with the whole engine in scope (`references/engine-api.md`): `drawn("nightly", (t, b) => { … })`. `t` is the video time; `b.start` and `b.end` are the beat's; `b.sayStart` and `b.sayEnd` are its spoken line's. The ground is already drawn.
- Take the colors from `C` (`C.ink`, `C.accent`, `C.muted`: right for the level's ground), the fonts from `DISPLAY` and `BODY`, and every timing from `MOTION` and `enter()`. It must look like the cards around it.
- Key what happens to the words: `saidAt(b, "word")` is when the voice says that word of the beat's line (right to about a third of a second). One beat has one spoken line; an idea that needs three sentences is three scene beats.
- For art (a person, an object), write `assets.json` and run `images.mjs` as an explainer does (`references/visual-styles.md` → image rules), and draw it with `img()`.
- Draw the idea as a diagram that builds, with few words (`references/motion-craft.md` → Directing the eye). Never draw the product's interface: record it.
- One or two scene beats in a demo, an overview, or a walkthrough: every second off the product must earn its place. A `hybrid` opens on two to four of them (`references/video-types.md` → The hybrid shape).

```js
// scenes.js: three budgets, checked every night
drawn("nightly", (t, b) => {
  text("Every night", W / 2, 260, { font: DISPLAY, size: 96, weight: 700, color: C.ink, align: "center", alpha: enter(t, b.start + 0.3).a });
  ["Design", "Platform", "Growth"].forEach((name, i) => {
    const e = enter(t, b.start + 0.8, { i }), x = W / 2 - 520 + i * 520;
    rrect(x - 200, 420 + e.dy, 400, 300, 24, { fill: "#ffffff", alpha: e.a, shadow: true });
    text(name, x, 500 + e.dy, { font: BODY, size: 44, weight: 600, color: C.ink, align: "center", alpha: e.a });
  });
});
```

## Refuse

Each of these makes a product video feel generated. Fix the plan or the shot; do not soften it.

- A screenshot where a shot should be. If the product runs, record it.
- The product small in the frame while a title explains it.
- A title that names a feature, or that needs a second read.
- A shot that tours a page: the camera visiting things nobody clicked.
- Two titles in a row, or a title for every look.
- A shot that waits: a spinner, a page loading, a cursor crossing an empty screen.
- A number on a card that the product or the facts do not back.
- Data on screen that looks like a test ("asdf", "Test 123", an entry named by a hash). Pick records that read like the viewer's world, or ask for demo data.
- An interaction the product does not have, or one the user did not allow (`references/shot-capture.md` → Safety).
- A voice that narrates the clicks, reads the titles aloud, or talks through the whole video.
- A video that starts mid-product with no name, or stops on the last shot with no close.
- A close that sells: urgency, an offer, or a call to action the user did not give.

## Read the contact sheets as a viewer

`shots.mjs --auto` writes four frames a sheet for every beat. Before you look for defects, answer:

1. In each frame, where does the eye go? Is that the thing this moment is about?
2. Can you read the part of the interface that matters, at half size?
3. Which shot would you skip? Cut it, or find the task in it.
4. Does each title's promise show up in the shot after it? Does each spoken line fall on the picture it is about?
5. Is there anything on screen that is not the product's best self: a test record, a truncated label, an error, a developer tool?
6. Does the first frame say whose product this is, and does the last frame feel like an ending?
