// Only the stable, numbered Nano Banana line. Preview, batch and unrelated models
// must not become paid defaults just because they appeared in a provider catalog.
const known = ["gemini-nano-banana-3", "gemini-nano-banana-2.1"];

/**
 * @param {() => Promise<string[]>} list List bare Gemini IDs supported by this endpoint.
 * @returns {Promise<string[]>} Primary and optional fallback, newest first.
 */
export async function latestImageModels(list) {
  try {
    const stable = [...new Set(await list())].filter(id => /^gemini-nano-banana-\d+(?:\.\d+)*$/.test(id));
    if (stable.length) {
      return stable.sort((a, b) => b.localeCompare(a, "en", { numeric: true })).slice(0, 2);
    }
  } catch (error) {
    // A blocked or temporarily unavailable listing need not prevent generation.
    if (!(error instanceof TypeError || error instanceof SyntaxError || error.name === "TimeoutError")) throw error;
  }
  console.warn(`No stable Nano Banana catalog results. Using ${known.join(" then ")}.`);
  return known;
}

export const fallbackImageModel = known[1];
