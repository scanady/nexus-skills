# Direction

The six things that steer a video before a word is written, and that the user can change on the storyboard: the audience, the pace, the feel, the tone, the voice, and the length. Read it when you fill `brief.json`, and again when storyboard feedback comes back with a "Direction" section.

## The audience comes first

Everything else follows from who watches. The same subject is a different video for a board member, a practitioner, and a new customer: other examples, another pace, another voice.

- **Ask who watches**, for every type, unless the prompt names them. One sentence is enough: the role, the situation, and what they want from it ("a head of retention at a life insurer, deciding whether to trial it"). When you work autonomously, infer it, and state it first in every report as an assumption.
- Write it to `brief.json` → `audience`, then fill `viewer` (wants, knows, the names they are never called): `references/narrative-craft.md` §1.
- Set the other five from the audience, then from the brand, then from the defaults. State all six at the review gate.

| The audience | Pace | Feel | Tone | Length |
|---|---|---|---|---|
| Executives, buyers, a board | `upbeat` | `minimal` or `calm` | Confident, plain, specific; the result first | The short end of the type |
| Practitioners who will use it | `upbeat` | `calm` or `lively` | A peer who knows the work; their words for things | The middle of the range |
| New to the subject, or learning a task | `steady` | `calm` | Warm, patient, one idea at a time | The long end; never rushed |
| Consumers, a social feed | `fast` | `lively` | Light, direct, a little playful | The short end |
| A launch, an event, a big screen | `upbeat` | `cinematic` | Assured, with room to breathe | By the occasion |

## The six controls

| Control | Where it lives | Values | Default |
|---|---|---|---|
| Audience | `brief.json` → `audience`, `viewer` | Free text | Ask |
| Pace | `brief.json` → `pace` | `relaxed`, `steady`, `upbeat`, `fast` | `upbeat` |
| Feel | `brief.json` → `motion` | `minimal`, `calm`, `lively`, `cinematic` | From the brand and the audience; `lively` when nothing points elsewhere |
| Tone | `brief.json` → `tone`; the voice's `style` | Free text, the brand's tone when it has one | From the brand, then the audience |
| Voice | Script-led: `lines.json` → `voice.voice`. Shot-led: `plan.json` → `voice.voice` | A voice name (`references/audio.md` lists each as female or male, with its character) | One that fits the tone and the audience |
| Length | `brief.json` → `lengthSec` | Seconds | The type's default (`references/video-types.md`) |

**Pace and feel are two things.** The feel (the motion level) is how the video looks and moves: its ground, its type, its camera, its transitions. The pace is how briskly it goes: how long things hold, how quickly the voice speaks, the music's tempo. A calm video can be upbeat; a lively one can take its time.

| Pace | Holds, pauses, entrances | Voice | Use it when |
|---|---|---|---|
| `relaxed` | 14% longer | 6% slower | The viewer is learning something hard, or the user asks for slower |
| `steady` | As the level sets them | As the level sets it | A long video, a formal audience |
| `upbeat` | 17% shorter | 5% faster | The default: brisk and engaging |
| `fast` | 29% shorter | 10% faster | A short video, a feed, a viewer who knows the subject |

The pace also raises or lowers the music's tempo in a shot-led video. In a script-led video you write the music prompt: give it a tempo that matches (about 95 BPM at `steady`, 113 at `upbeat`, 130 at `fast`, for a calm piece).

A faster pace is not more words. At `upbeat` the same script runs shorter; do not fill the time back up.

## The Direction panel on the storyboard

`storyboard.html` shows these six as controls, set to what the storyboard was built with: a text box for the audience, selectors for pace, feel, voice (female or male), and length (shorter, as planned, longer), and a text box with quick words for the tone. Changing the pace changes how the animatic plays at once, so the user hears the difference. Nothing else changes on the page: the choices travel with the user's notes when they press **Copy feedback**, as a `## Direction` section:

```text
## Direction
- Pace: fast (was: upbeat)
- Voice: female (was: male)
- Tone: Confident, playful (was: Confident, clear, specific)
```

Apply every line, then build the storyboard again and list what changed:

| Line | Do |
|---|---|
| Audience | Rewrite `audience` and `viewer` in `brief.json`. Then read the script or the spoken lines as that person: their words, their examples, what they already know. This usually changes lines, not only the brief. Check the other five against the table above and say what you changed with it |
| Pace | Set `brief.json` → `pace`. Script-led: `tts.mjs --provider silent` (or the real voice when it was already approved), `timeline.mjs`, `storyboard.mjs`. Shot-led: `voice.mjs --provider silent`, `cut.mjs`, `build.mjs`, `storyboard.mjs` |
| Feel | Set `brief.json` → `motion`. Script-led: rewrite each scene's `motion` field at the new level (`references/motion-craft.md`). Shot-led: cut again; the level restyles the whole video |
| Voice | Choose a voice of that kind whose character fits the tone (`references/audio.md` → the voice table), and set it. Say which you chose and why. Do not audition (a paid call) before approval unless the user asks to hear it |
| Length | Shorter or longer means about a quarter. Set `lengthSec`, then cut or add whole beats or lines: the weakest first when cutting, the next most useful point when adding. Never reach a length by changing the pace |
| Tone | Set `brief.json` → `tone` and the voice's `style` line, and rewrite the lines that do not sound like it. A brand's own tone is binding: when the user's choice conflicts with it, say so and ask |

A direction change after the voice or the music was paid for costs again: the pace and the voice change every clip, and the pace and the feel change the music track. Say what it will cost before you run it.
