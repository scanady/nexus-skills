# Voice, music, and mix

You cannot listen to the output. Choose settings from the rules below, and check the result by measurement: `mix.mjs` and `verify.mjs` print loudness numbers, and `align.mjs` and `verify.mjs` use local Whisper to report what the voice said.

## Voice

- Default: OpenRouter `google/gemini-3.8-flash-tts`, voice `Charon`. The Reddit run used `google/gemini-3.1-flash-tts-preview` (about $0.23 for a 60 s video).
- Set the delivery style in `lines.json` → `"voice": {"style": "..."}`. For Gemini, it goes to the provider as `speech_metadata.style`. **Never write stage directions inside a line's text**: Gemini reads the text word for word.
- Turn the brand's tone (`brief.json` → `tone`) into delivery words that say how it sounds, never how fast. A "calm, exact" tone becomes "precise, trustworthy". Good style lines: "Warm, curious, with a light smile. Explaining to a smart friend." / "Upbeat and playful, a light smile, crisp consonants." / "Precise, trustworthy; a documentary narrator."
- Pace words change the pace a lot. Measured with Sulafat: "unhurried" gave 114 wpm and a 145 s video; "natural conversational pace with gentle energy" gave 131 wpm and 127 s. Keep "slow", "unhurried", and "calm" out of the style note unless you want a slow read. Check the wpm that `timeline.mjs` prints after every re-voice.
- Name the voice for the video in `lines.json` → `voice.voice` (and a `voice.model` when it is not the default). Without it, `EXPLAINER_TTS_VOICE` is used.
- Audition before you voice the whole script: `node tts.mjs --sample "<the hook line>" --voice Puck`. Each sample is one small paid call. Try at most 2–3 voices.
- Commenters said one voice type is "overused like crazy". Match the voice to the audience. Do not use the same voice for every video.
- After every re-voice, run `align.mjs` before `timeline.mjs`. Gemini voices give no word times, so `align.mjs` measures them. It cannot check Japanese, Chinese, or Thai, because it matches words by spaces: those word times stay estimated.

Gemini voices: whether each reads as a woman's or a man's voice, and its published character. Choose by the audience and the tone (`references/direction.md`): a warm or gentle voice for a patient explanation, a clear or firm one for a buyer, an upbeat one for a feed.

| Female | Character | Male | Character |
|---|---|---|---|
| Zephyr | bright | Puck | upbeat |
| Kore | firm | Charon | informative |
| Leda | youthful | Fenrir | excitable |
| Aoede | breezy | Orus | firm |
| Callirrhoe | easy-going | Enceladus | breathy |
| Autonoe | bright | Iapetus | clear |
| Despina | smooth | Umbriel | easy-going |
| Erinome | clear | Algieba | smooth |
| Laomedeia | upbeat | Algenib | gravelly |
| Achernar | soft | Rasalgethi | informative |
| Gacrux | mature | Alnilam | firm |
| Pulcherrima | forward | Schedar | even |
| Vindemiatrix | gentle | Achird | friendly |
| Sulafat | warm | Zubenelgenubi | casual |
|  |  | Sadachbia | lively |
|  |  | Sadaltager | knowledgeable |

Other providers (`--provider` or `EXPLAINER_TTS_PROVIDER`):
- `elevenlabs`: exact word timings from the provider. Needs your own ElevenLabs key and voice id. Use it only when the user asks or has already configured it.
- `edge`: free Microsoft Edge voices with exact word timings (e.g. `en-US-AndrewMultilingualNeural`, `en-US-AvaMultilingualNeural`). The endpoint is unofficial: it can break, and Microsoft's terms may not allow its use in a product or for commercial output. Use it only when the user wants zero TTS cost, and tell them this first.
- `silent`: silent clips of estimated length. Use it for a free animatic before any paid voice, and as the fallback when voice generation is blocked.
- Any other OpenRouter speech model works through `--model` (e.g. `openai/gpt-4o-mini-tts-2025-12-15`, `minimax/speech-2.8-hd`). Voice names differ per model.

## Speed

The voice runs faster than natural pace, so the video carries more in the same length.

Set the speed for a video in `lines.json` → `voice.speed` (0.5–2). The first source found wins:

| Source | Value |
|---|---|
| `lines.json` → `voice.speed` | this video |
| `EXPLAINER_TTS_SPEED` | every video that uses this `.env` |
| the pace (`brief.json` → `pace`) | 1.03× `relaxed`, 1.1× `steady`, 1.16× `upbeat` (the default), 1.21× `fast` |

`tts.mjs --speed <n>` works only with `--sample`, for auditions. Without `--sample` it stops with an error, so the video's speed always comes from the table. `doctor.mjs` prints the speed it resolved and where it came from. An old `.env` may hold `EXPLAINER_TTS_SPEED=1`, which pins every video to 1.0×: delete that line, and `doctor.mjs` warns when it finds it.

- OpenRouter voices are sped up after generation with ffmpeg `atempo`, which keeps the pitch. OpenRouter models differ on the `speed` parameter, so it is not sent. ElevenLabs (0.7–1.2×) and edge voices speak at the speed directly.
- `align.mjs` measures word times on the sped-up clip, so beats still land on the spoken word.
- Style words and speed stack: "unhurried" at 1.1× can still read slowly. Check the wpm that `timeline.mjs` prints against the range it prints.
- The speed is part of each clip's cache key. Changing it re-voices every line. A job voiced before speed defaults existed keeps its clips only with `"speed": 1` in `voice`.
- Go above 1.2× only when the user asks. A viewer who is new to the subject needs the slower read; go down to 1.0× for them.
- Match the speed to the motion level (`references/motion-craft.md` → Motion levels). A `calm` or `minimal` video reads at 1.0–1.1×: set `voice.speed` when you want it slower than the default.

## Music

- Default: OpenRouter `google/lyria-3-pro-preview` (about $0.08 per track). Write `music.json`:

```json
{
  "prompt": "Whimsical pizzicato strings, glockenspiel and soft brushed percussion, 100 BPM, D major, light and curious",
  "sections": [
    { "at": 0, "text": "gentle intro, sparse" },
    { "at": 14.2, "text": "adds light percussion, builds slightly" },
    { "at": 41.8, "text": "resolves to a warm final chord, ring out" }
  ]
}
```

- Take the section times from `cues.json` (scene changes and the payoff line). `music.mjs` adds the target length and opens and closes the prompt with "instrumental only: no vocals, no singing, no humming, no choir, no lyrics".
- The track is always instrumental. Never write a voice, a singer, a choir, lyrics, humming, "vocal", or "voice-over" into `prompt` or a section's `text`: Lyria sings when a prompt names a voice. If Lyria returns lyrics anyway, `music.mjs` prints a warning; run it again with `--force`.
- Lyria 3 Pro follows the requested length only sometimes. Measured on 2026-09-26: it returned 61 s for a 19 s request, but 126 s for a 127 s request (44.1 kHz stereo WAV both times). Treat the section times as mood hints, not sync points. `mix.mjs` handles it: when the track is longer than the video, it keeps the natural start and splices the track's real ending onto the video's last few seconds (up to 8 s) with a 1.5 s crossfade. `--loop` forces loop-and-fade instead.
- Tie visual beats to the voice, never to the music.
- Match genre to tone: pizzicato, glockenspiel, or ukulele for whimsical; soft piano or pads for calm; a light electronic pulse for tech; felt piano or strings for serious.
- Match density to the motion level. `minimal`: one sparse instrument or a soft pad, no drums, or `EXPLAINER_MUSIC_PROVIDER=none`. `calm`: felt piano, pads, or soft strings, with a slow pulse at most. `lively`: by the style. `cinematic`: write `sections` that build toward the signature moment, drop out just before it, and resolve after it.
- If Lyria fails or the user wants no generated music: `EXPLAINER_MUSIC_PROVIDER=synth` uses the engine's seeded bed (call `music({bpm, key, mood})` in `scenes.js`). Use `file` with `EXPLAINER_MUSIC_FILE` for a licensed track, or `none`.
- Lyria output carries a SynthID watermark. Say so in the delivery README.

## Sound check

No script and no reviewer can tell whether a track is good: `mix.mjs` measures loudness, not taste. The user listens before the final render, because a track found wrong after it costs the whole render again.

- Hand over two things: the track alone (`music/music.wav`, or the file `music/manifest.json` names for a supplied track; the synth bed has no file, so `out.html` only), and `out.html`, the whole video with the final mix, played in a browser with no render. Say the prompt in one line (`music/prompt.txt` holds the full one).
- Ask two questions: does the track fit the video (mood, genre, energy), and does it sit right under the voice (too loud, too quiet, distracting)?
- The track is wrong: change `music.json` → `prompt` (the instruments, the genre, the mood, in the user's words), then `music.mjs`, `mix.mjs`, `build.mjs`, and ask again. Each new track costs about $0.08. The same prompt is cached; `--force` asks for a new take of it, also paid. After two takes the user does not like, offer their own track (`EXPLAINER_MUSIC_PROVIDER=file`), the synth bed, or no music.
- The energy or tempo is wrong (too busy, too driving, too sleepy): in a shot-led video that comes from `music.json` → `style`, the motion level's line plus the pace's BPM (`scripts/lib/levels.mjs`), not from `prompt`. Changing `prompt` alone leaves it in place. Choose another pace or motion level if the video should change too; otherwise edit `style` after the last `cut.mjs` run (the next `cut.mjs` writes it again), then `music.mjs`, `mix.mjs`, `build.mjs`. In a script-led video the tempo is in your `prompt`.
- The level is wrong, not the track: `mix.mjs --under <dB>` (higher puts the music lower under the voice) or a section's `gain` in `music.json`, then `build.mjs`. No new track, no cost.
- Render only after the user approves the sound. When the user asked you to work autonomously, render without the stop and report the music as unheard.

## Mix targets (what `mix.mjs` does)

| Item | Target |
|---|---|
| Voice | each line trimmed and normalized to −16 LUFS (two-pass linear `loudnorm`) |
| Music under speech | 16 dB below the voice (`EXPLAINER_MUSIC_UNDER_VOICE_DB`) |
| Music between lines | 8 dB louder than under speech (`--duck 8`), ramped in 0.3 s before and out 0.45 s after each line |
| Music shape | looped or trimmed to length, 0.8 s fade-in, 3 s fade-out |
| SFX | engine levels × `EXPLAINER_SFX_GAIN` (0.8) |
| Final | −16 LUFS integrated, ≤ −1.5 dBTP, 48 kHz stereo |

- Music that is too loud was the single fix needed in one reported one-shot run. When in doubt, or when `verify.mjs` reports that too little of the script is understood, raise `--under` (e.g. 18–20) and re-run `mix.mjs`. It is free and takes seconds.
- A mono narration measures about 3 LU quieter than the same voice in the stereo mix. Compare like with like.
- Long silences in the finished video (> 2.5 s) fail `verify.mjs`. Check the pauses in `lines.json` and the length of the tail.
