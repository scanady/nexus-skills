// The Gemini TTS voices, as Google describes them: whether the voice reads as a woman's or a man's, and its character.
// The storyboard shows this for the chosen voice, and references/audio.md lists it for choosing one.
export const VOICES = {
  Zephyr: ["female", "bright"], Puck: ["male", "upbeat"], Charon: ["male", "informative"], Kore: ["female", "firm"],
  Fenrir: ["male", "excitable"], Leda: ["female", "youthful"], Orus: ["male", "firm"], Aoede: ["female", "breezy"],
  Callirrhoe: ["female", "easy-going"], Autonoe: ["female", "bright"], Enceladus: ["male", "breathy"], Iapetus: ["male", "clear"],
  Umbriel: ["male", "easy-going"], Algieba: ["male", "smooth"], Despina: ["female", "smooth"], Erinome: ["female", "clear"],
  Algenib: ["male", "gravelly"], Rasalgethi: ["male", "informative"], Laomedeia: ["female", "upbeat"], Achernar: ["female", "soft"],
  Alnilam: ["male", "firm"], Schedar: ["male", "even"], Gacrux: ["female", "mature"], Pulcherrima: ["female", "forward"],
  Achird: ["male", "friendly"], Zubenelgenubi: ["male", "casual"], Vindemiatrix: ["female", "gentle"], Sadachbia: ["male", "lively"],
  Sadaltager: ["male", "knowledgeable"], Sulafat: ["female", "warm"],
};
export const voiceInfo = name => { const v = VOICES[name]; return v ? { name, gender: v[0], character: v[1] } : { name: name ?? "", gender: "", character: "" }; };
