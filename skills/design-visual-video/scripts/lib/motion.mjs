// Motion levels: how much moves, how fast, and how the frame is finished (the skill's references → Motion levels).
// brief.json → motion names one. build.mjs passes the level to the engine as DATA.motion, where scenes.js reads it
// as MOTION; lint.mjs, verify.mjs, and the review packs read the same object from the built page.
//   enter, exit, stagger, tlen   seconds: an entrance, an exit, the gap between items of a group, a scene transition
//   rise                         px at a 1080 short side: how far an entrance travels
//   ease                         the entrance curve, a key of the engine's `ease`
//   blurIn                       px of defocus an entrance starts with
//   drift, grain, vignette       engine defaults for CAM.drift and FINISH
//   shutter                      motion blur in the final render, as a fraction of one frame (0 = none)
//   sfxPerMin, freeze            lint.mjs warns above this many sound effects per minute; verify.mjs warns when
//                                nothing moves for this many seconds
//   transitions, overshoot, shake  what lint.mjs accepts: scene transitions, pop()/outBack/outElastic, shake()
import { paceOf } from "./pace.mjs";

export const LEVELS = {
  minimal: {
    feel: "type and the product on a still ground; short fades and cuts; one real move in the whole video; almost no sound effects",
    enter: 0.3, exit: 0.2, stagger: 0.05, tlen: 0.3, rise: 0, ease: "outCubic", blurIn: 0,
    drift: 0, grain: 0, vignette: 0, shutter: 0,
    sfxPerMin: 4, freeze: 5, transitions: ["cut", "fade"], overshoot: false, shake: false,
  },
  calm: {
    feel: "unhurried and soft; long eases, slow push-ins, long holds, dissolves; sparse, quiet sound",
    enter: 0.7, exit: 0.4, stagger: 0.12, tlen: 0.8, rise: 24, ease: "outQuart", blurIn: 0,
    drift: 0.25, grain: 0.03, vignette: 0.1, shutter: 0,
    sfxPerMin: 10, freeze: 4, transitions: ["cut", "fade", "push"], overshoot: false, shake: false,
  },
  lively: {
    feel: "snappy and hand-made; quick entrances, overshoot on objects, wipes and pushes, a sound on each focal event",
    enter: 0.45, exit: 0.25, stagger: 0.1, tlen: 0.6, rise: 40, ease: "outQuint", blurIn: 0,
    drift: 1, grain: 0.05, vignette: 0.3, shutter: 0,
    sfxPerMin: 30, freeze: 2.5, transitions: ["cut", "fade", "push", "wipe", "zoom"], overshoot: true, shake: true,
  },
  cinematic: {
    feel: "camera-led; pushes, pulls, and parallax depth, motion blur, focus pulls, a build and a release into the signature moment",
    enter: 0.8, exit: 0.4, stagger: 0.1, tlen: 0.7, rise: 56, ease: "outExpo", blurIn: 12,
    drift: 0.5, grain: 0.06, vignette: 0.3, shutter: 0.5,
    sfxPerMin: 14, freeze: 3, transitions: ["cut", "fade", "push", "zoom"], overshoot: false, shake: true,
  },
};

// The level a brief names, with its name as `level`. null when the brief names none, or one that does not exist.
export const motionLevel = name => (Object.hasOwn(LEVELS, name ?? "") ? { level: name, ...LEVELS[name] } : null);
// The level a brief names, at the brief's pace: entrances, exits, staggers, and transitions run faster or slower by
// the pace's rate. This is what a video is built with.
export function motionFor(brief) {
  const m = motionLevel(brief?.motion);
  if (!m) return null;
  const p = paceOf(brief.pace), fit = v => +(v / p.rate).toFixed(3);
  // A brisker video packs the same events into less time, so the sound-effect ceiling rises with the pace.
  return { ...m, pace: p.name, enter: fit(m.enter), exit: fit(m.exit), stagger: fit(m.stagger), tlen: fit(m.tlen), sfxPerMin: Math.round(m.sfxPerMin * p.rate) };
}
export const MOTION_HELP = `set brief.json → motion to one of ${Object.keys(LEVELS).join(", ")} (the skill's references describe each level under Motion levels)`;
// One line for the storyboard page, REVIEW.md, and the review packs.
export const motionLabel = m => (m ? `${m.level} (${m.feel})` : "not chosen");
