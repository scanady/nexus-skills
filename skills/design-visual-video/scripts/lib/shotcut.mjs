// Cut one recorded shot: lay the clip's time onto video time, and give every click, typed line, look, and wide a
// camera stop, from the log capture.mjs wrote (clips/<name>/clip.json). Used by cut.mjs for a shot beat, and by
// build.mjs for a shot that a script-led scene plays.
//   beat: { shot, zoom, speed, trim: [from, to], open, sayOn, frame, caption }   L: the motion level's camera and timing
//   (lib/levels.mjs)   headlineDur: seconds the opening waits under a headline before anything happens
// Returns the shot with times in seconds from its own start: { dur, map, cam, cursor, clicks, typing, holds, … }.
import fs from "node:fs";
import { jobPath, die } from "./config.mjs";

// The shots recorded or sketched in this job: the folders in clips/ that hold a clip.json.
export const recordedShots = () => (fs.existsSync(jobPath("clips")) ? fs.readdirSync(jobPath("clips")).filter(d => fs.existsSync(jobPath("clips", d, "clip.json"))).sort() : []);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const r3 = v => +v.toFixed(3);

export function cutShot(beat, L, { headlineDur = 0, frame = "window" } = {}) {
  const file = jobPath("clips", beat.shot, "clip.json");
  if (!fs.existsSync(file)) die(`beat "${beat.shot}": no clips/${beat.shot}/clip.json. Record it: node capture.mjs ${beat.shot}`);
  const clip = JSON.parse(fs.readFileSync(file, "utf8")), [vw, vh] = clip.viewport;
  const ev = clip.events, at = e => e.t ?? e.t0;
  // A shot that opens a page first starts where the page is ready, not on the blank frame before it.
  const opening = ev.find(e => e.type === "skip" && e.t0 <= (beat.trim?.[0] ?? 0) + 0.05);
  const from = Math.max(beat.trim?.[0] ?? 0, opening?.t1 ?? 0), to = beat.trim?.[1] ?? clip.dur, speed = beat.speed ?? L.speed;

  // 1. Camera targets: one per click, typed field, look, and wide. A move too small to see is dropped.
  const target = e => {
    if (e.type === "wide") return { x: vw / 2, y: vh / 2, z: 1 };
    const [bx, by, bw, bh] = e.box, cap = e.zoom ?? beat.zoom ?? L.zoom;
    let z = Math.max(1, Math.min(cap, vw * 0.85 / bw, vh * 0.8 / bh)); // as close as the level goes, with the whole box in view
    if (z < 1.12) z = 1;
    let fx = e.type === "type" ? bx + Math.min(bw / 2, vw / z * 0.3) : e.type === "click" ? e.x : bx + bw / 2, fy = e.type === "click" ? e.y : by + bh / 2;
    // A look keeps the block it sits in whole (the card, the table), when that still leaves a real close-up:
    // pull back just far enough, and centre so that no edge of the block is cut.
    if (e.block) {
      const [kx, ky, kw, kh] = e.block, zb = Math.min(vw * 0.94 / kw, vh * 0.92 / kh);
      if (zb >= 1.25) { z = Math.min(z, zb); fx = clamp(fx, kx + kw - vw / (2 * z) * 0.97, kx + vw / (2 * z) * 0.97); fy = clamp(fy, ky + kh - vh / (2 * z) * 0.97, ky + vh / (2 * z) * 0.97); }
    }
    return { x: clamp(fx, vw / (2 * z), vw - vw / (2 * z)), y: clamp(fy, vh / (2 * z), vh - vh / (2 * z)), z };
  };
  // A shot opens on the whole page, so the viewer knows where they are before the camera goes in. With
  // "open": "close" on the beat, a shot whose first action is a look opens already framed on it instead.
  // A pan is two targets at one zoom: the camera arrives on the first, then travels to the second.
  const stops = [];
  let cur = { x: vw / 2, y: vh / 2, z: 1 }, open = cur;
  for (const e of ev.filter(e => ["click", "type", "look", "wide", "pan"].includes(e.type) && e.follow !== false && at(e) >= from && at(e) <= to)) {
    let t = target(e), pan = null;
    if (e.type === "pan") {
      const end = target({ ...e, box: e.box2 }), z = Math.min(t.z, end.z), fit = p => ({ x: clamp(p.x, vw / (2 * z), vw - vw / (2 * z)), y: clamp(p.y, vh / (2 * z), vh - vh / (2 * z)), z });
      t = fit(t);
      pan = { to: fit(end) };
      pan.dur = e.over ?? clamp(Math.hypot(pan.to.x - t.x, pan.to.y - t.y) / (vw * 0.2), 2, 7);
    }
    const framed = beat.open === "close" && !stops.length && e.type === "look";
    const moves = !framed && (Math.hypot(t.x - cur.x, t.y - cur.y) >= vw * 0.06 / cur.z || Math.abs(t.z - cur.z) >= 0.15);
    stops.push({ e, t, moves, framed, pan });
    if (framed) open = t;
    if (moves || framed) cur = t;
    if (pan) cur = pan.to;
  }
  // How long a stop is on screen: the move there, then the level's dwell; a pan travels, with a breath at each end.
  const stay = s => (s.moves ? L.move : 0) + (s.pan ? 0.4 + s.pan.dur + L.dwell * 0.5 : L.dwell * (s.e.dwell ?? 1));

  // 2. Time: clip seconds → video seconds. Skips are cut out. A typed line longer than L.type plays faster. A look
  //    or a wide lasts as long as the camera needs to get there plus the level's dwell, whatever the shot waited.
  const rate = c => {
    if (ev.some(e => e.type === "skip" && c >= e.t0 && c < e.t1)) return Infinity;
    const typed = ev.find(e => e.type === "type" && c >= e.t0 && c < e.t1);
    if (typed) return speed * Math.max(1, (typed.t1 - typed.t0) / L.type);
    const stop = stops.find(s => s.e.hold && c >= s.e.t && c < s.e.t + s.e.hold);
    if (stop?.framed) return clamp(stop.e.hold / Math.max(L.dwell * (stop.e.dwell ?? 1) + 0.6, headlineDur), 0.2, 4); // the opening: its dwell, or as long as its headline
    return stop ? clamp(stop.e.hold / stay(stop), stop.pan ? 0.1 : 0.5, 4) : speed;
  };
  const cuts = [...new Set([from, to, ...ev.flatMap(e => (e.type === "skip" || e.type === "type" ? [e.t0, e.t1] : e.hold ? [e.t, e.t + e.hold] : []))].filter(c => c >= from && c <= to))].sort((p, q) => p - q);
  const first = stops[0]; // nothing happens until the page has been seen, and a headline read
  const map = [];
  let v = 0;
  for (let i = 0; i < cuts.length - 1; i++) {
    const c0 = cuts[i], c1 = cuts[i + 1], k = rate((c0 + c1) / 2);
    if (k === Infinity || c1 - c0 < 1e-3) continue;
    map.push([r3(c0), r3(c1), r3(v), r3(v += (c1 - c0) / k)]);
  }
  if (!map.length) die(`beat "${beat.shot}": nothing is left of the clip after its skips and trim`);
  const toV = c => { let out = 0; for (const [c0, c1, v0, v1] of map) { if (c1 === c0) { out = v1; continue; } if (c < c0) return Math.max(out, v0); if (c <= c1) return v0 + (c - c0) / (c1 - c0) * (v1 - v0); out = v1; } return map.at(-1)[3]; };
  const shown = c => map.some(([c0, c1]) => c1 > c0 && c >= c0 && c <= c1);
  if (first && !first.framed) { // establish: hold the first frame until the page has been seen whole, and a headline read
    const move = first.moves ? L.move : 0, lead = first.e.type === "click" ? L.lead + move : first.e.type === "type" ? 0.25 + move : 0;
    // The whole page is seen clear of the headline for a moment before the camera goes in.
    const pad = Math.max(first.moves ? L.open : 0, headlineDur + (first.moves && headlineDur ? L.open * 0.6 : 0)) + lead - toV(at(first.e));
    if (pad > 0.05) { for (const m of map) { m[2] = r3(m[2] + pad); m[3] = r3(m[3] + pad); } map.unshift([map[0][0], map[0][0], 0, r3(pad)]); v += pad; }
  }

  // 3. Camera moves, in video time: arrive before a click or a typed line; start a look when it starts.
  const cam = [{ a: 0, b: 0, x: r3(open.x), y: r3(open.y), z: r3(open.z) }];
  let free = 0;
  for (const s of stops.filter(s => s.moves || s.pan)) {
    const when = toV(at(s.e)), start = s.e.type === "click" ? when - L.lead - L.move : s.e.type === "type" ? when - 0.25 - L.move : when;
    const a = Math.max(start, free), b = s.moves ? a + L.move : a;
    if (s.moves) cam.push({ a: r3(a), b: r3(b), x: r3(s.t.x), y: r3(s.t.y), z: r3(s.t.z), on: s.e.label });
    free = b + 0.15;
    if (s.pan) { cam.push({ a: r3(b + 0.4), b: r3(b + 0.4 + s.pan.dur), x: r3(s.pan.to.x), y: r3(s.pan.to.y), z: r3(s.pan.to.z), pan: true, on: s.e.label }); free = b + 0.4 + s.pan.dur + 0.15; }
  }
  // "sayOn": the spoken line starts on the action with this label, so the words fall on the picture they are about.
  const sayAt = () => {
    const e = ev.find(e => e.label === beat.sayOn && e.type !== "skip" && shown(at(e)));
    if (!e) die(`beat "${beat.shot}": "sayOn" is "${beat.sayOn}", but no action in the shot has that label. Its labels: ${ev.filter(e => e.label && e.type !== "skip").map(e => `"${e.label}"`).join(", ")}`);
    return r3(toV(at(e)));
  };

  return {
    kind: "shot", name: beat.shot, clip: beat.shot, dur: v, frame: beat.frame ?? frame, caption: beat.caption ?? "", viewport: clip.viewport,
    map, cam,
    cursor: clip.cursor.filter(([c]) => shown(c)).map(([c, x, y]) => [r3(toV(c)), x, y]),
    clicks: ev.filter(e => e.type === "click" && shown(e.t)).map(e => [r3(toV(e.t)), e.x, e.y]),
    typing: ev.filter(e => e.type === "type" && shown(e.t0)).map(e => [r3(toV(e.t0)), r3(toV(e.t1))]),
    holds: ev.filter(e => e.type === "hold" && shown(e.t0)).map(e => [r3(toV(e.t0)), r3(toV(e.t1))]),
    marks: clip.marks,
    ...(beat.sayOn ? { sayAt: sayAt() } : {}),
    ...(clip.sketch ? { sketch: true } : {}),
  };
}
