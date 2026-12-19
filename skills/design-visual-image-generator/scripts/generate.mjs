#!/usr/bin/env node
// Generate one image with Gemini's generateContent API. No package install required.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs, parseEnv } from "node:util";
import { fallbackImageModel, latestImageModels } from "./image-models.mjs";

const endpoint = "https://generativelanguage.googleapis.com/v1beta/models";
const usage = `Usage: node generate.mjs (--prompt TEXT | --prompt-file PATH) --output PATH [--model ID]
Model: --model > GOOGLE_AI_STUDIO_MODEL > latest (newest stable Nano Banana).
Set GOOGLE_AI_STUDIO_API_KEY in the environment or the skill's .env file.`;

async function listModels(headers) {
  const url = new URL(endpoint);
  url.searchParams.set("pageSize", "1000");
  const signal = AbortSignal.timeout(5000);
  const ids = [];
  for (;;) {
    const response = await fetch(url, { headers, signal, redirect: "error" });
    if (!response.ok) {
      await response.body?.cancel();
      return [];
    }
    const page = await response.json();
    for (const model of page.models ?? []) {
      if (model.supportedGenerationMethods?.includes("generateContent")) ids.push(model.name.replace(/^models\//, ""));
    }
    if (!page.nextPageToken) return ids;
    url.searchParams.set("pageToken", page.nextPageToken);
  }
}

/** @param {Buffer} bytes The API's declared MIME type can disagree with the file. */
function extension(bytes) {
  if (bytes.toString("hex", 0, 8) === "89504e470d0a1a0a") return ".png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return ".jpg";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return ".webp";
  throw new Error("Gemini returned an unsupported image format. No file saved.");
}

async function generate(prompt, requested, apiKey) {
  const headers = { "x-goog-api-key": apiKey };
  const [primary, fallback] = requested === "latest"
    ? await latestImageModels(() => listModels(headers))
    : [requested.replace(/^models\//, ""), fallbackImageModel];
  const body = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
  });
  let model = primary;
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`${endpoint}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body,
      signal: AbortSignal.timeout(180000), redirect: "error",
    });
    if (response.ok) {
      const result = await response.json();
      for (const candidate of result.candidates ?? []) {
        for (const part of candidate.content?.parts ?? []) {
          if (part.thought || !part.inlineData?.data) continue;
          return { bytes: Buffer.from(part.inlineData.data, "base64"), model: result.modelVersion || model };
        }
      }
      const reason = result.promptFeedback?.blockReason || result.candidates?.[0]?.finishReason;
      throw new Error(`${model} returned no image${reason ? ` (${reason})` : ""}. Check the prompt.`);
    }

    const { status } = response;
    await response.body?.cancel();
    if (status === 404 && fallback && model !== fallback) {
      console.warn(`${model} not found. Trying ${fallback}.`);
      model = fallback;
      attempt = 0;
      continue;
    }
    if (attempt < 3 && [429, 500, 502, 503, 504].includes(status)) {
      const delay = 2 ** attempt;
      console.warn(`${model} returned HTTP ${status}. Retrying in ${delay}s.`);
      await sleep(delay * 1000);
      continue;
    }
    const hint = status === 401 || status === 403 ? " Check your API key and model access." : "";
    throw new Error(`Gemini ${model} returned HTTP ${status}.${hint}`);
  }
}

async function main() {
  const { values } = parseArgs({ options: {
    prompt: { type: "string" }, "prompt-file": { type: "string" },
    output: { type: "string" }, model: { type: "string" }, help: { type: "boolean", short: "h" },
  } });
  if (values.help) return console.log(usage);
  const file = values["prompt-file"];
  if ((file === undefined) === (values.prompt === undefined) || !values.output) throw new Error(usage);
  const prompt = (file === undefined ? values.prompt : readFileSync(file, "utf8")).trim();
  if (!prompt) throw new Error("Prompt is empty.");

  const envFile = new URL("../.env", import.meta.url);
  const env = existsSync(envFile) ? parseEnv(readFileSync(envFile, "utf8")) : {};
  const key = process.env.GOOGLE_AI_STUDIO_API_KEY ?? env.GOOGLE_AI_STUDIO_API_KEY;
  if (!key || key === "your-api-key-here") throw new Error("Set GOOGLE_AI_STUDIO_API_KEY in the environment or the skill's .env file.");
  const model = values.model || process.env.GOOGLE_AI_STUDIO_MODEL || env.GOOGLE_AI_STUDIO_MODEL || "latest";
  mkdirSync(dirname(values.output), { recursive: true });
  const image = await generate(prompt, model, key);
  const path = values.output.slice(0, values.output.length - extname(values.output).length) + extension(image.bytes);
  writeFileSync(path, image.bytes);
  console.log(`Model: ${image.model}\nSaved: ${path} (${(image.bytes.length / 1024).toFixed(1)} KB)`);
}

try {
  await main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
