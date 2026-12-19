# Google AI Studio API Guide — Nano Banana Image Generation

## Generate the source image

Set `GOOGLE_AI_STUDIO_API_KEY` in the environment or copy `.env.example` to `.env` in this skill folder and add the key there. Run with Node.js 20.12 or later. Generation needs no npm packages.

Save the approved square prompt to a file, then run:

```bash
node "<skill-root>/scripts/generate.mjs" --prompt-file icon.txt --output icon-src.png
```

By default, `latest` selects the newest stable numbered Nano Banana model that supports `generateContent`. If the catalog is unavailable, the script warns and uses its bundled defaults. It retries transient HTTP errors and switches models only on a 404. Use `--model` or `GOOGLE_AI_STUDIO_MODEL` for a specific model (the flag wins).

Record the reported model and use the actual saved path below. The script corrects the extension to match the file bytes. Export the final sizes as PNG.

## Prompt Construction for 1:1 Icons/Avatars/Logos

### Required Elements in Every Prompt

Always include these qualifiers in the generation prompt:

- **Aspect ratio**: "square image, 1:1 aspect ratio"
- **Asset context**: "designed as a [icon/avatar/logo]"
- **Clean output**: "clean edges, centered composition, solid or transparent background"
- **Quality**: "high quality, professional, production-ready"

### Prompt Template

```
Generate an image: A square 1:1 aspect ratio [icon/avatar/logo] for [agent description].
Style: [flat/minimal/gradient/glass/outlined/3D/pixel/abstract geometric].
Colors: [specific colors or palette description].
The design features [symbol/visual metaphor] representing [agent function].
Clean edges, centered composition, [background type] background.
Designed to read clearly at small sizes. Professional quality, production-ready.
```

### Example Prompts

**Agent Icon:**
```
Generate an image: A square 1:1 aspect ratio icon for an AI code review agent.
Style: flat minimal with subtle gradient.
Colors: deep blue (#1A365D) and electric cyan (#00D4FF) on dark background (#0D1117).
The design features a magnifying glass overlaid on a code bracket symbol, representing code inspection and quality analysis.
Clean edges, centered composition, dark solid background.
Designed to read clearly at small sizes. Professional quality, production-ready.
```

**Profile Avatar:**
```
Generate an image: A square 1:1 aspect ratio avatar for a friendly AI writing assistant.
Style: soft gradient with rounded shapes.
Colors: warm purple (#7C3AED) and soft pink (#F472B6) on white background.
The design features a stylized pen nib with a subtle sparkle, representing creative writing assistance.
Clean edges, centered composition, white background.
Character-focused, approachable, modern. Professional quality, production-ready.
```

**Logo:**
```
Generate an image: A square 1:1 aspect ratio logo for an AI security monitoring platform called "ShieldAI".
Style: bold geometric with sharp angles.
Colors: emerald green (#059669) and slate (#334155) on transparent background.
The design features a modern shield shape with a circuit pattern integrated into the surface, representing intelligent security.
Clean edges, centered composition, transparent background.
Distinctive mark, scalable, professional quality, production-ready.
```

## Resize and verify

Generated images come back at a model-chosen size. After saving the largest file:

1. **Check squareness.** Read the width and height. If they differ, crop to the centered square of the shorter side (or pad with the background color if cropping would cut the subject).
2. **Resize down** to each size in the sizing table.

```bash
# ImageMagick (use `convert` on v6)
magick identify -format "%wx%h\n" icon-src.png
magick icon-src.png -gravity center -crop "%[fx:min(w,h)]x%[fx:min(w,h)]+0+0" +repage -resize 512x512 icon-512.png
```

```python
# Pillow fallback
from PIL import Image
im = Image.open("icon-src.png"); s = min(im.size)
l, t = (im.width - s) // 2, (im.height - s) // 2
sq = im.crop((l, t, l + s, t + s))
for n in (512, 256, 128, 64, 32):
    sq.resize((n, n), Image.LANCZOS).save(f"icon-{n}.png")
```

If neither tool is installed, tell the user and deliver the single generated size with its real dimensions.

## Error Handling

| Error | Cause | Fix |
|-------|-------|-----|
| 400 Bad Request | Malformed request body | Check JSON structure and required fields |
| 401 Unauthorized | Invalid or missing API key | Verify `GOOGLE_AI_STUDIO_API_KEY` is set correctly |
| 429 Too Many Requests | Rate limit exceeded | Wait and retry after a brief delay |
| 500 Internal Server Error | Server-side issue | Retry after a few seconds |

If no image arrives, check the reported reason. For a text-only response, make the image request explicit (prepend "Generate an image:").
