// What each motion level does in a product video (references/shot-direction.md → Motion levels). cut.mjs reads the
// camera and timing; voice.mjs the voice speed; cut.mjs writes `music` into music.json as the track's style.
// The look of each level (ground, type, window, transitions) is in assets/compose.js → STYLE.
//   zoom     the closest the camera goes, as a multiple of the whole page (a shot's own `zoom` overrides it)
//   move     seconds a camera move takes (0 = it cuts)      lead    seconds it arrives before a click
//   dwell    seconds it stays on a look after it arrives      open    seconds a shot shows the whole page before the camera goes in
//   type     the longest a typed line plays, in seconds       overlap seconds two beats cross (0 = a cut)
//   speed    how fast the recorded footage plays              voice   the narrator's speed
//   music    the track's character                             bpm     its tempo
// These are the amounts at the steady pace: pacedLevel() gives a level at the brief's pace.
export const LEVELS = {
  minimal: {
    zoom: 1.45, move: 0, lead: 0.5, dwell: 1.6, open: 1.4, type: 2.6, overlap: 0, speed: 1, voice: 1.0,
    music: "Sparse and quiet: one soft instrument (felt piano or a warm pad) with long rests, no drums, no build.", bpm: 76,
  },
  calm: {
    zoom: 1.7, move: 1.0, lead: 0.4, dwell: 1.2, open: 1.5, type: 3.0, overlap: 0.5, speed: 1, voice: 1.05,
    music: "Warm and assured: felt piano over a soft pad with a light pulse, brushed percussion at most.", bpm: 94,
  },
  lively: {
    zoom: 2.1, move: 0.45, lead: 0.2, dwell: 0.8, open: 0.9, type: 1.6, overlap: 0.35, speed: 1.15, voice: 1.12,
    music: "Upbeat and bright: plucky synths, hand claps and a driving four-on-the-floor beat, playful and energetic.", bpm: 118,
  },
  cinematic: {
    zoom: 2.5, move: 1.3, lead: 0.45, dwell: 1.3, open: 1.6, type: 2.4, overlap: 0.6, speed: 1, voice: 1.03,
    music: "Cinematic and wide: low strings and a deep sub pulse under a build, one clear rise into the lift, big but restrained.", bpm: 96,
  },
};

// A level at a pace (lib/pace.mjs): holds and moves are shorter, the footage and the voice quicker, the music's tempo
// higher. This is what cut.mjs, voice.mjs, and the storyboard use.
export function pacedLevel(level, pace) {
  const L = LEVELS[level], r = pace.rate, r3 = v => +v.toFixed(3);
  return { ...L, pace: pace.name, move: r3(L.move / Math.sqrt(r)), dwell: r3(L.dwell / r), open: r3(L.open / r), type: r3(L.type / r),
    speed: r3(L.speed * Math.pow(r, 0.7)), voice: +(L.voice * pace.voice).toFixed(2), bpm: Math.min(134, Math.round(L.bpm * r)),
    music: `${L.music} About ${Math.min(134, Math.round(L.bpm * r))} BPM.` };
}
