// A recorded product shot, drawn under its camera: the page in a window, the frames of the clip, the cursor.
// build.mjs puts this file after engine.js whenever the job has clips. The cut of each shot (its time map, camera
// stops, cursor path, clicks) comes from scripts/lib/shotcut.mjs.
//   shotLayer(b, o)   b: a cut shot with `start` and `end` in video seconds. Returns draw(t). The composer uses it.
//   shot(name, o)     in a script-led scenes.js: the cut shot `name` (DATA.shots), placed at o.start.
//                     Returns { dur, draw(t) }. o.end: where its scene ends; o.fit: play faster to fit that time.
"use strict";

// How each motion level shows the window. The camera amounts are in scripts/lib/levels.mjs.
//   fit: how much of the frame the window fills · radius, shadow: 1080p pixels · bounce: it lands with a small bounce
//   push: the camera keeps pushing in slowly · cuts: the camera cuts, and does not move · keys: typing is heard
const SHOT_STYLE = {
  minimal:   { fit: 0.9,  radius: 8,  shadow: 0,   cuts: true, clicks: false },
  calm:      { fit: 0.86, radius: 16, shadow: 60,  clicks: true },
  lively:    { fit: 0.84, radius: 26, shadow: 90,  clicks: true, keys: true, bounce: true },
  cinematic: { fit: 0.8,  radius: 18, shadow: 140, clicks: true, keys: true, push: true, dark: true },
}[MOTION.level];

function shotLayer(b, o = {}) {
  const S = { ...SHOT_STYLE, ...o }, u = Math.min(W, H) / 1080, move = MOTION.level === "cinematic" ? ease.inOutQuart : ease.inOutCubic;
  const [vw, vh] = b.viewport, bleed = (o.frame ?? b.frame) === "bleed", base = (bleed ? 1 : S.fit) * Math.min(W / vw, H / vh / (bleed ? 1 : 0.94));
  const rate = o.rate ?? 1, at = v => b.start + v / rate; // rate > 1 plays the whole shot faster
  const camAt = v => {
    let s = b.cam[0];
    for (let i = 1; i < b.cam.length; i++) {
      const m = b.cam[i];
      if (v >= m.b) { s = m; continue; }
      if (v > m.a) { const k = (m.pan ? ease.inOutSine : move)(seg(v, m.a, m.b)); return { x: lerp(s.x, m.x, k), y: lerp(s.y, m.y, k), z: s.z * Math.pow(m.z / s.z, k) }; }
      break;
    }
    return s;
  };
  const clipTime = v => { for (const [c0, c1, v0, v1] of b.map) if (v <= v1) return c0 + clamp((v - v0) / Math.max(1e-6, v1 - v0)) * (c1 - c0); return b.map.at(-1)[1]; };
  const cursorAt = v => {
    const c = b.cursor;
    if (!c.length) return null;
    let lo = 0, hi = c.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; c[mid][0] <= v ? (lo = mid) : (hi = mid - 1); }
    const p = c[lo], q = c[Math.min(lo + 1, c.length - 1)], k = q[0] > p[0] ? clamp((v - p[0]) / (q[0] - p[0])) : 0;
    return [lerp(p[1], q[1], k), lerp(p[2], q[2], k)];
  };
  const clickTimes = b.clicks.map(c => at(c[0]));
  // The page changes after a click, while a line is typed or something plays, and where loading was cut: planned jumps, not glitches.
  for (const ct of clickTimes) hit(ct, 1);
  for (const [a, z] of [...b.typing, ...b.holds]) hit(at(a), (z - a) / rate + 0.3);
  b.map.slice(1).forEach((m, i) => { if (m[0] > b.map[i][1] + 0.01) hit(at(m[2]), 0.2); });
  if (S.cuts) for (const m of b.cam.slice(1)) if (!m.pan) hit(at(m.a) - 0.05, 0.15); // the camera cuts
  if (S.clicks) for (const ct of clickTimes) sfx(ct, "click", { gain: 0.35 });
  if (S.keys) for (const [a, z] of b.typing) sfx(at(a), "type", { count: Math.round((z - a) / rate / 0.09), every: 0.09, gain: 0.3 });

  return t => {
    const v = (t - b.start) * rate, cam = camAt(v);
    const z = cam.z * (S.push ? 1 + 0.05 * seg(t, b.start, b.end) : 1), s = base * z;
    const x0 = W / 2 - cam.x * s, y0 = H / 2 - cam.y * s, w = vw * s, h = vh * s, r = bleed ? 0 : S.radius * u * z;
    ctx.save();
    if (S.bounce) {
      const k = pop(t, b.start + (o.lead ?? 0), 0.5);
      ctx.translate(W / 2, H / 2); ctx.rotate((1 - k) * -0.025); ctx.scale(lerp(0.93, 1, k), lerp(0.93, 1, k)); ctx.translate(-W / 2, -H / 2);
    }
    ctx.save();
    if (!bleed) {
      if (S.shadow) { ctx.save(); ctx.shadowColor = S.dark ? "rgba(0,0,0,.55)" : "rgba(10,20,40,.24)"; ctx.shadowBlur = S.shadow * u; ctx.shadowOffsetY = S.shadow * 0.4 * u; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, r); ctx.fillStyle = "#fff"; ctx.fill(); ctx.restore(); }
      ctx.beginPath(); ctx.roundRect(x0, y0, w, h, r); ctx.clip();
    }
    clip(b.clip, clipTime(v), x0, y0, w, h);
    ctx.restore();
    if (!bleed) rrect(x0, y0, w, h, r, { stroke: S.dark ? "rgba(255,255,255,.14)" : "rgba(10,20,40,.12)", lineWidth: 1.5 });
    const p = cursorAt(v);
    if (p) cursor([{ x: x0 + p[0] * s, y: y0 + p[1] * s, t: 0 }], t, { clicks: clickTimes, size: 30 * u * Math.sqrt(z), alpha: seg(v, b.cursor[0][0] - 0.3, b.cursor[0][0]) });
    ctx.restore();
  };
}

function shot(name, o = {}) {
  const cut = DATA.shots?.[name];
  if (!cut) { console.error(`shot("${name}"): no recorded shot of that name. Record it (capture.mjs ${name}) and build again`); return { dur: 0, draw() {} }; }
  const start = o.start ?? 0, room = o.end != null ? o.end - start : cut.dur;
  let rate = 1;
  if (room < cut.dur - 0.05) {
    if (o.fit) rate = cut.dur / room;
    else console.error(`shot("${name}") needs ${cut.dur.toFixed(1)} s and its scene gives it ${room.toFixed(1)} s: add ${(cut.dur - room).toFixed(1)} s of pauseAfter to the scene's last line, or pass fit: true to play it ${(cut.dur / room).toFixed(2)}× faster`);
  }
  return { dur: cut.dur / rate, draw: shotLayer({ ...cut, start, end: start + cut.dur / rate }, { ...o, rate }) };
}
