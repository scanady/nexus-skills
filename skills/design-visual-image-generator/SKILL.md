---
name: design-visual-image-generator
disable-model-invocation: false
description: 'Generate general-purpose images from a user-approved creative brief using Google AI Studio (Gemini), or write the image prompt for the user to run elsewhere. Use when asked to "make an image", "generate artwork", "create a scene", "render an illustration", "write an image prompt", or turn a rough idea into image files.'
license: MIT
metadata:
  version: "1.2.0"
  domain: design
  triggers: turn prompt into image, ask image clarifiers, create concept artwork, render product visual, produce campaign visual, build image prompt, generate reference art, create scene image
  anti-triggers: logo concepts, agent icon, visual identity assets, product overview page, screenshot capture, image editing from reference
  role: specialist
  scope: creation
  output-format: image-set
  priority: broad
  related-skills: agents-design-visual-identity, design-product-overview-builder
---

# Image Generator

Create image files from a user's creative prompt using Google AI Studio. This skill turns a rough idea into a precise generation brief, asks clarifying questions before rendering, generates one or more images, critiques the result, and reports the saved file paths.

Use this for broad image generation: illustrations, editorial visuals, concept art, scenes, product-style visuals, campaign imagery, thumbnails, backgrounds, mood images, and exploratory visual directions. For logos, agent icons, product overview pages, or generated visuals inside a larger website build, use the more specific companion skills when available.

## Prerequisites

- For rendering only: Node.js 20.12+ and a Google AI Studio API key. Prompt-only requests need neither.
- The user's creative goal, gathered through the clarification workflow below

## Setup

Set `GOOGLE_AI_STUDIO_API_KEY` in the environment, or copy `.env.example` to `.env` in this skill folder and add the key there. No package install is needed.

## Workflow

### Step 1: Clarify the Image Brief

Before generating, check the brief against the topics below. If purpose, subject, style, format, constraints, and output location are all covered, continue to Step 2. If any are missing, ask up to five questions about the missing items, most important first, then offer defaults the user can accept with one word. If the user says to proceed with defaults, state the assumptions and continue without asking. Never render from a prompt that leaves the subject or purpose open. Do not ask where to save files; pick a sensible folder and say so. Keep that reply under about 200 words, and produce no prompt or image yet.

Ask for the missing items most likely to change the result:

1. **Purpose and use case** - where the image will appear and what job it needs to do
2. **Subject** - the person, object, environment, product, abstract idea, or scene to depict
3. **Audience and tone** - who it is for and how it should feel
4. **Style direction** - photographic, editorial illustration, 3D render, painterly, diagrammatic, cinematic, minimalist, collage, etc.
5. **Composition** - framing, camera angle, focal point, foreground/background, density, and negative space
6. **Format** - aspect ratio, orientation, approximate size, and number of outputs
7. **Color and lighting** - palette, contrast, time of day, material feel, atmosphere
8. **Required elements** - text to include or avoid, branding, objects, characters, props, setting details
9. **Constraints** - realism level, cultural context, accessibility needs, exclusions, or sensitive subject boundaries
10. **Output location** - folder where generated files should be saved

**Prompt-only requests.** When the user will run the prompt elsewhere, or there is no API key, write the prompt file(s) and stop: skip Steps 4 and 5, and say plainly that no image was generated.

### Step 2: Build the Creative Brief

Turn the user's answers into a short creative brief before generating:

1. **Intent** - what the image must accomplish
2. **Subject and story** - what the viewer should immediately understand
3. **Visual language** - style, medium, level of realism, color, lighting, and texture
4. **Composition** - aspect ratio, framing, focal hierarchy, spatial arrangement, and negative space
5. **Must include** - required visual elements
6. **Must avoid** - visual cliches, unwanted symbols, text artifacts, distortions, brand conflicts, or off-brief details
7. **Acceptance criteria** - what would make the output successful enough to keep

For ambiguous or high-stakes requests, present the brief and ask the user to approve or adjust it before generation. For straightforward requests, continue after stating the brief in one compact paragraph.

### Step 3: Craft the Generation Prompt

Write a prompt that is concrete, ordered, and production-aware: describe the image itself, not the model's role. Spend the words on subject, composition, light, and exclusions; a persona line or a generic quality paragraph adds length without changing the image.

Always write the prompt to a temporary text file and pass it via `--prompt-file`. Long image prompts are too important to risk losing fidelity through inline shell quoting.

Use this prompt structure:

```text
IMAGE GOAL:
{purpose, audience, and intended use}

SUBJECT:
{main subject, setting, action, objects, characters, or abstract idea}

STYLE AND MEDIUM:
{photographic/editorial illustration/3D/painterly/etc.; broad style qualities, not living artists unless the user explicitly provides acceptable direction}

COMPOSITION:
{aspect ratio, orientation, camera angle, framing, focal point, foreground/background, spacing, negative space}

COLOR, LIGHT, AND MATERIAL:
{palette, contrast, lighting, atmosphere, texture, surface qualities}

DETAIL REQUIREMENTS:
{specific elements that must appear, plus any exact text if the user requires text. Quote required text exactly, keep it to a few words, and ask for large, simple, high-contrast lettering; when the image will be seen small (thumbnails, app tiles), say it must stay legible at that size}

NEGATIVE DIRECTION:
Avoid {unwanted style, artifacts, symbols, distortions, clutter, text, watermarks, visual cliches, off-brief content}.

KNOWN RISKS:
{only the failure modes likely for this image: hands for hand-work scenes, spelling for on-image text, faces for privacy briefs, logo drift for product shots}
```

When the user asks for several directions, vary the prompt across composition, medium, mood, and concept. Do not produce several near-identical images with only color changes.

**People.** Never depict a real, identifiable person (celebrity, public figure, private individual) endorsing, using, or holding a product, or in any scene they have not approved. Offer an original person instead, described without that person's signature features (hair, styling, wardrobe the public associates with them), and add an explicit "no resemblance to any real person" exclusion. When the user wants people unidentifiable, frame them so no face can appear: heads cropped out of frame, full back view, or hands and forearms only. Profiles and "faces in shadow" are not enough; image models render a recognisable side profile.

**Facts.** Product details, brand rules, and on-image text come only from the user or their files. Every detail you had to invent (colours, sizes, label design) is listed in the reply as an assumption to replace.

### Step 4: Generate Images

For each approved prompt, run the bundled generator:

```bash
node "<skill-root>/scripts/generate.mjs" \
  --prompt-file "<path-to-prompt.txt>" \
  --output "<output-dir>/<image-slug>.jpg"
```

The script detects the actual image format returned by the API and adjusts the file extension to match. The final filename is printed to stdout.

Use descriptive file names that reflect the brief, such as `hero-quiet-lab-workbench.jpg`, `campaign-visual-solar-rooftop.jpg`, or `concept-art-rainy-neon-market.jpg`.

The default `latest` selects the newest stable numbered Nano Banana model that supports `generateContent`. If the catalog is unavailable, the script warns and uses its bundled defaults. It retries transient HTTP errors and switches models only on a 404. Record the reported model with the prompt. To request a specific model, use `--model` or `GOOGLE_AI_STUDIO_MODEL` (the flag wins).

### Step 5: Critique and Iterate

Critique every generated image before presenting it:

- **Brief fit** - does it satisfy the stated purpose and subject?
- **Composition** - is the focal point clear and the frame usable for the requested format?
- **Style accuracy** - does it match the requested medium, mood, and polish level?
- **Artifact control** - are hands, faces, text, geometry, logos, and backgrounds coherent?
- **Use-case readiness** - can the image work where the user plans to use it?

If a result fails on two or more criteria, rewrite the prompt and regenerate once. If the second result still fails, explain the limitation and ask whether to change the style, subject, or level of specificity.

### Step 6: Present Results

Do not embed or display generated images inline. Present the saved file paths and enough context for the user to decide what to revise. Keep the reply short, about 150 words for one image or prompt: the file paths, the assumptions you made, and at most two tips. Do not summarize or restate the prompt; the user can open the file. Quote required on-image text exactly as the user wrote it, in the same case.

For each accepted image, provide:

1. **Image label** - short descriptive title
2. **Brief match** - one sentence on how it answers the request
3. **File path** - path to the generated image
4. **Prompt file path** - path to the prompt used for reproducibility
5. **Suggested next refinement** - only if there is a useful improvement to try

For a prompt-only request, give the prompt file path(s), one line per direction if there are several, and the assumptions.

## Output Location

Save images to the output directory specified by the user. If the user does not provide one, ask for it during clarification or choose a local folder named for the project or brief, such as `generated-images/` in the current working area.

Save prompt files next to the generated images in a `prompts/` subfolder so every image remains reproducible.

## Reference Guide

Load these files when available:

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Brand or campaign context | User-provided brand docs, campaign briefs, or creative direction | When the image must fit an existing brand, campaign, or product |
| Reference images | User-provided images or links | When the user wants visual consistency, pose, composition, or mood matching |
| Output requirements | User-provided specs, placement details, ad platform rules, or dimensions | When the image will be used in a defined channel or layout |

## Constraints

### MUST DO

- Follow Step 1: ask about missing items before generation unless the prompt covers them or the user chose defaults
- State assumptions before proceeding when the user asks for speed or says to use defaults
- Use `--prompt-file` for generation prompts to preserve prompt fidelity
- Save generated files and prompt files to a user-approved or clearly stated output directory
- Generate distinct directions when multiple images are requested
- Critique every result against the brief before presenting it
- Keep the workflow generic; route logos, agent icons, and product overview pages to more specific skills when those are the real task
- Load secrets only from environment variables or `.env`; never place API keys in prompts or committed files

### MUST NOT DO

- Generate from a prompt that leaves the subject or purpose open without asking, unless the user chose defaults
- Treat this as a logo, icon, or visual identity workflow unless the user explicitly requests generic imagery for those contexts
- Invent exact brand rules, product details, legal claims, or factual scene details that the user did not provide
- Accept images with obvious artifacts, malformed subjects, warped text, accidental logos, or watermark-like marks
- Display, embed, or attach generated images inline; reference saved files instead
- Hardcode output folders, API keys, user names, or project-specific paths in the skill or script
- Pad the output set with weak near-duplicates just to reach a requested count

## Output Template

```markdown
## Generated Images

### [Image Label]
- Brief match: [one sentence]
- Image file: [path]
- Prompt file: [path]
- Notes: [quality observations or useful refinement]

### Generation Summary
- Model: [model used]
- Output directory: [path]
- Images accepted: [count]
- Images regenerated or discarded: [count and reason, if any]
```
