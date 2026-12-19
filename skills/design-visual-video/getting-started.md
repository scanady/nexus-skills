# Getting started

This skill makes a narrated video from a prompt: an animated explainer, or a product demo, overview, or walkthrough recorded from your running product. The agent writes the script, shows you a storyboard, generates the voice, art, and music through OpenRouter, animates or records the pictures, and renders an MP4. `SKILL.md` is for the agent. This file is for the person who sets it up.

## What you need

| Item | Notes |
|---|---|
| Node.js 20.10+ | `node -v` |
| About 700 MB of disk | Playwright's Chromium (≈115 MB), npm packages and ffmpeg (≈480 MB), and the speech check model (≈80 MB) |
| An OpenRouter account and API key | https://openrouter.ai/settings/keys |
| Network access | openrouter.ai, fonts.googleapis.com, fonts.gstatic.com, npm during setup, and huggingface.co for the first speech check |

Windows, macOS, and Linux all work. You do not need a system ffmpeg: the `ffmpeg-static` package supplies one.

## One-time setup

1. Install the dependencies in this skill's `scripts/` folder:

   ```bash
   cd <skill>/scripts
   npm install
   npx playwright install chromium
   ```

   Run this in the **installed** copy of the skill (for example `.claude/skills/design-visual-explainer-video/scripts`), not in a source repo that packages skills: `node_modules` is large and must not ship inside a skill zip.

   When the Playwright browser download is blocked, skip the second command. The scripts then try your installed Chrome and Edge. Or set `EXPLAINER_CHROME_PATH`.

2. Copy `.env.example` to `.env` in the skill folder, and set at least:

   ```ini
   OPENROUTER_API_KEY=sk-or-...
   EXPLAINER_BUDGET_USD=10
   EXPLAINER_OUTPUT_DIR=C:/Users/you/Videos/explainers   # optional: the location the agent suggests when it asks you; it still asks
   ```

   A `.env` in a job folder (`<project>/video/work/`) overrides the skill-level one. Real environment variables override both.

3. **Recommended:** give the key a credit limit in the OpenRouter dashboard (Keys → Edit → Credit limit). The scripts keep their own ledger, but the key limit is the stop that holds whatever happens.

4. Check the setup:

   ```bash
   node <skill>/scripts/doctor.mjs
   ```

## First run without spending anything

This renders the built-in three-line example with a silent voice and synthesized music. It proves the toolchain end to end in about 2 minutes.

```bash
node <skill>/scripts/init.mjs --in <full path to a folder> --name explainer-test --type explainer --example
cd <full path to that folder>/explainer-test/video/work
node <skill>/scripts/tts.mjs --provider silent
node <skill>/scripts/timeline.mjs
node <skill>/scripts/fonts.mjs "Caveat:wght@700" "Nunito:wght@400;800"
node <skill>/scripts/build.mjs
node <skill>/scripts/lint.mjs
node <skill>/scripts/shots.mjs --auto
EXPLAINER_MUSIC_PROVIDER=synth node <skill>/scripts/music.mjs
node <skill>/scripts/mix.mjs
node <skill>/scripts/build.mjs
node <skill>/scripts/render.mjs
node <skill>/scripts/verify.mjs
```

On Windows PowerShell, set the variable with `$env:EXPLAINER_MUSIC_PROVIDER="synth"` on its own line first.

Every video file stays in the project folder you chose. `init.mjs` needs its full path. The other scripts stop without writing when they do not run from the job folder. The only files outside are tools: the `npm install` files in this skill's folder, the browser that Playwright downloads, the Whisper model in `~/.cache/nexus-explainer-video/models`, and a browser profile in the system temp folder while a script runs.

Open `out.html` in a browser to play it, or open `video.mp4`. To finish the output, run `node <skill>/scripts/deliver.mjs`: it moves the video to `explainer-test/video/explainer-test.mp4` and fills in `explainer-test/project.json`, `README.md`, and `shared/`.

## Using it

Ask your agent for a video, for example:

- "Make a 60-second explainer video about how our billing retry system works, for new support staff."
- "Create a whimsical hand-drawn explainer about photosynthesis for 10-year-olds. Work autonomously; max spend $5."
- "Explain this codebase in a 90-second video, in Dutch."
- "Make a one-minute product demo of our app at http://localhost:3000, for a head of finance. Sign-in is in the job's `.env`. Only read: do not save anything."
- "Make a three-minute overview video of the product, then a short walkthrough for each main capability."

The agent stops once, at the storyboard, for your approval. The storyboard page has a Direction panel: change who the video is for, its pace, its feel, its tone, a woman's or a man's voice, or its length, press Copy feedback, and paste the result back to the agent. Nothing is paid for before that. Expect 30–90 minutes of agent time for a 60 s video. API spend is typically $0.40–$1.50 for an explainer (most of it images) and about $0.10 for a product video (voice and music). The agent's own model tokens cost more (reported at $4–$20 for a 60 s video on a top model).

## What you get

Tell the agent where the project goes and what to call it, for example "in `./scratchpad`, named `why-is-the-sky-blue`". The project folder can hold other outputs about the same subject, made by other skills (a product overview page, a demo recording, a scroll story). They share a brief, facts, brand, and images through `shared/`, so they match. The video lands in the project's `video/` folder:

| File | What it is |
|---|---|
| `video/<project>.mp4` | H.264 + AAC, 1080p30, −16 LUFS, soft captions embedded |
| `video/index.html` | Self-contained player: fonts, art, and audio embedded; works offline |
| `video/<project>.srt` / `.vtt` | Captions |
| `video/README.md` | Script, models, spend, limitations, rebuild steps |
| `video/work/` | The working files: `lines.json`, `scenes.js`, `storyboard.html`, `assets.json`, `music.json`, cues, cached voice and art, `.env`, `spend.json`. Everything needed to edit and rebuild |
| `project.json`, `README.md` | The project's list of outputs; the video has its own entry and section |
| `shared/` | What the video adds for other outputs: facts with sources, the palette and fonts (`brand.json`, when none exists yet), and the generated images with their prompts (`images/`, `assets.json`) |

A second video for the same project (a vertical cut, another language) goes in its own folder: ask for `video-vertical`, and the file is `<project>-vertical.mp4`.

A product video lands the same way in `demo/`, `overview-video/`, or `walkthrough-<part>/`. It has no `index.html` player, because the recorded frames are too many for one file; its `work/` folder holds `plan.json`, the shot scripts in `shots/`, and the recordings in `clips/`.

## Recording your product

For a demo, an overview, or a walkthrough, the skill opens your product in a browser and records it. It needs:

- **An address** the machine running the skill can open: a local dev server, a staging site, or production.
- **A demo account** when the product needs a sign-in: put `DEMO_USER` and `DEMO_PASSWORD` in the job folder's `.env`. Do not use a personal account: its data will be on screen.
- **Demo data** that reads like the real thing. Records named "test 3" look like a test in the video too.
- **A decision on writes.** Tell the agent whether the recording may create or change data there. If you do not say, it only reads.

## Settings

Every setting and its default is in `.env.example`. The ones people change most:

| Variable | Use |
|---|---|
| `EXPLAINER_TTS_VOICE` | Gemini voice name (`Charon`, `Puck`, `Kore`, `Aoede`, …; list in `references/audio.md`) |
| `EXPLAINER_TTS_PROVIDER` | `openrouter` (word timing measured by local Whisper), `elevenlabs` (exact word timing, own key), `edge` (free, unofficial), `silent` |
| `EXPLAINER_MUSIC_PROVIDER` | `openrouter` (Lyria), `synth` (free), `file`, `none` |
| `EXPLAINER_IMAGE_MODEL` | `latest` for the newest stable Nano Banana model. Set an OpenRouter slug to pin it. Remove old model and fallback overrides from `.env` to follow new releases. |
| `EXPLAINER_WIDTH` / `EXPLAINER_HEIGHT` | `1080` / `1920` for vertical video |

## Troubleshooting

| Symptom | Fix |
|---|---|
| `doctor` FAIL: browser | `npx playwright install chromium` in `scripts/`, or set `EXPLAINER_CHROME_PATH` |
| `budget stop` (exit 3) | The job reached `EXPLAINER_BUDGET_USD`. Raise it in `.env` only if you agree to spend more |
| `402 payment_required` | The key's credit limit or the account balance is used up |
| "model not found" | Model slugs change. List them: `curl -s "https://openrouter.ai/api/v1/models?output_modalities=image"` (or `speech`, `audio`), then set the model variable |
| `doctor` FAIL: product | Start the product, or correct the address in `plan.json` → `capture.base` |
| Music generation fails | Run `music.mjs` again first: one failure is often passing. Then set `EXPLAINER_MUSIC_PROVIDER=synth` and re-run `music.mjs` and `mix.mjs` |
| `align.mjs` exits 8 | The speech check cannot run. Run `npm install` in `scripts/`, and allow huggingface.co for the first run. The video still builds, with estimated word times |
| The voice reads at 1.0× and doctor shows the speed from `EXPLAINER_TTS_SPEED` | An old `.env` has `EXPLAINER_TTS_SPEED=1`. Delete that line so the default (1.1×) applies, or set `voice.speed` in `lines.json` |
| Text shows in a plain system font | Run `fonts.mjs` before `build.mjs`. Check the family names in `fonts.json` |
| Garbled characters (`â€™`) | Keep `<meta charset="utf-8">` as the first line of `assets/player.html` |
| Render is slow | Raise `EXPLAINER_RENDER_WORKERS` (up to the number of CPU cores), or use `render.mjs --draft` for checks |
