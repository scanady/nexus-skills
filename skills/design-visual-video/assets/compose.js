// Product video composer: plays cut.json (DATA.cut), one scene per beat. build.mjs puts this file after engine.js.
// Do not edit it for one video: change plan.json or cut.json. A "scene" beat is drawn by the job's scenes.js,
// which build.mjs adds after this file (references/shot-direction.md → Drawn scenes).
"use strict";

const CUT = DATA.cut, LOOK = CUT.look, LEVEL = CUT.level;
const DISPLAY = LOOK.display ?? DATA.fontFamilies[0], BODY = LOOK.text ?? DATA.fontFamilies[1] ?? DISPLAY;
const U = Math.min(W, H) / 1080; // one layout unit: a pixel at 1080p
const mix = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("");

// The look of each motion level. The camera and timing of each level are in scripts/lib/levels.mjs.
//   ground  plain: the brand ground, flat · lit: with two soft lights · accent: the accent color · dark: the dark color, with glows
//   words   how title words arrive: fade (together) · rise (one by one) · pop (one by one, with a bounce) · focus (out of a blur)
//   change  how one beat gives way to the next          title   the size of title type
//   fit     how much of the frame the window fills      radius, shadow   the window's corners and shadow
const STYLE = {
  minimal:   { ground: "plain",  words: "fade",  change: "cut",  title: 100 },
  calm:      { ground: "lit",    words: "rise",  change: "fade", title: 112 },
  lively:    { ground: "accent", words: "pop",   change: "push", title: 124 },
  cinematic: { ground: "dark",   words: "focus", change: "zoom", title: 128 },
}[LEVEL];
// The colors on that ground.
const DARK = LOOK.dark ?? LOOK.ink;
const C = STYLE.ground === "accent" ? { bg: LOOK.accent, ink: "#ffffff", accent: "#ffffff", muted: mix(LOOK.accent, "#ffffff", 0.8), pill: "#ffffff", onPill: LOOK.accent }
  : STYLE.ground === "dark" ? { bg: DARK, ink: LOOK.onDark ?? LOOK.ground, accent: LOOK.accentOnDark ?? mix(LOOK.accent, "#ffffff", 0.5), muted: mix(DARK, LOOK.onDark ?? LOOK.ground, 0.62), pill: LOOK.onDark ?? LOOK.ground, onPill: DARK }
  : { bg: LOOK.ground, ink: LOOK.ink, accent: LOOK.accent, muted: LOOK.muted, pill: LOOK.ink, onPill: LOOK.ground };
CAM.drift = 0; // a screen recording must not wobble
FINISH.grain = 0; FINISH.vignette = STYLE.ground === "dark" ? 0.3 : 0; FINISH.fadeOut = STYLE.ground === "dark" ? 0.9 : 0;

function ground(t) {
  if (STYLE.ground === "accent") gradientBg(mix(LOOK.accent, "#ffffff", 0.1), mix(LOOK.accent, "#000000", 0.3), Math.PI * 0.3);
  else bg(C.bg);
  if (STYLE.ground === "plain") return;
  // Two soft lights. On the dark ground they are the accent, stronger, and drift.
  const drift = STYLE.ground === "dark" ? t * 0.06 : 0, color = STYLE.ground === "accent" ? "#ffffff" : LOOK.accent;
  const strength = { lit: 0.12, accent: 0.16, dark: 0.42 }[STYLE.ground];
  for (const [x, y, r, a] of [[0.86 + Math.sin(drift) * 0.05, 0.08, 0.62, 1], [0.06 + Math.cos(drift * 0.7) * 0.04, 0.96, 0.5, 0.6]]) {
    const g = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r);
    g.addColorStop(0, color); g.addColorStop(1, color + "00");
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = strength * a; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
}

// One element arriving, the level's way. Returns {a, dy, blur, s}: alpha, offset, defocus, and scale.
function arrive(t, start, i = 0) {
  if (STYLE.words === "pop") { const at = start + i * 0.07; return { a: seg(t, at, at + 0.12), dy: 0, blur: 0, s: lerp(0.6, 1, pop(t, at, 0.42)) }; }
  const e = enter(t, start, { i: STYLE.words === "fade" ? 0 : 0.7 * i });
  return { a: e.a, dy: e.dy * 0.7, blur: e.blur, s: 1 };
}
// Draw fn at (x, y) scaled by s about that point.
const scaled = (x, y, s, fn) => { if (s === 1) return fn(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); fn(); ctx.restore(); };

// Words on a centered block: balanced lines, each word arriving the level's way, accent words marked.
function wordBlock(words, cx, cy, size, t, start, o = {}) {
  const font = { font: DISPLAY, size, weight: 700 }, track = `${(-size * 0.022).toFixed(2)}px`;
  const width = s => tracked(track, () => measure(s, font)), space = width("a a") - width("aa");
  const lay = max => { const lines = [[]]; let x = 0; for (const w of words) { const ww = width(w.w); if (x && x + space + ww > max) { lines.push([]); x = 0; } lines.at(-1).push({ ...w, x: x ? x + space : 0, ww }); x = (x ? x + space : 0) + ww; } return lines; };
  let max = o.maxWidth ?? W * 0.74, lines = lay(max);
  for (let lo = max / lines.length * 0.8, hi = max, i = 0; i < 12; i++) { const mid = (lo + hi) / 2; lay(mid).length === lines.length ? (hi = mid) : (lo = mid); lines = lay(hi); } // balance the lines
  const lh = size * 1.12, top = cy - (lines.length - 1) * lh / 2 + size * 0.34, count = words.length;
  let n = 0;
  lines.forEach((line, li) => {
    const lw = line.at(-1).x + line.at(-1).ww, y = top + li * lh;
    for (const w of line) {
      const e = arrive(t, start, n++), x = cx - lw / 2 + w.x, color = w.accent ? (o.accent ?? C.accent) : (o.color ?? C.ink);
      // On the accent ground every word is white, so a bar under the accent words marks them instead.
      if (w.accent && STYLE.ground === "accent") { const k = ease.outCubic(seg(t, start + count * 0.07 + 0.2, start + count * 0.07 + 0.6)); rrect(x - size * 0.04, y + size * 0.14, (w.ww + size * 0.08) * k, size * 0.09, size * 0.045, { fill: "#ffffff", alpha: 0.9 }); }
      scaled(x + w.ww / 2, y - size * 0.3, e.s, () => tracked(track, () => blurred(e.blur, () => text(w.w, x, y + e.dy, { ...font, color, alpha: e.a }))));
    }
  });
}

// The product's name, with its mark above it and a line under it: the first and the last thing the viewer sees.
function lockup(t, start, b, o = {}) {
  // On the accent and the dark ground, the brand's reversed logo is used when there is one: assets/extra/<logo>-reversed.
  const onColor = STYLE.ground === "accent" || STYLE.ground === "dark", reversed = `${b.logo}-reversed`;
  const logo = !b.logo ? null : onColor && IMAGES[reversed] ? reversed : IMAGES[b.logo] ? b.logo : null, name = 132 * U, sub = 58 * U, markH = 128 * U;
  const rows = [logo && markH + 44 * U, name, b.sub && sub * 1.2 + 26 * U, o.cta && b.cta && 84 * U + 54 * U].filter(Boolean);
  let y = H / 2 - rows.reduce((s, r) => s + r, 0) / 2;
  if (logo) { const e = arrive(t, start, 0); scaled(W / 2, y + markH / 2, e.s, () => blurred(e.blur, () => img(logo, W / 2, y + markH / 2 + e.dy, { h: markH, alpha: e.a }))); y += markH + 44 * U; }
  const e1 = arrive(t, start + (logo ? 0.25 : 0), 0);
  scaled(W / 2, y + name * 0.5, e1.s, () => tracked(`${(-name * 0.025).toFixed(2)}px`, () => blurred(e1.blur, () => text(b.text, W / 2, y + name * 0.82 + e1.dy, { font: DISPLAY, size: name, weight: 700, color: C.ink, align: "center", alpha: e1.a }))));
  y += name;
  if (b.sub) { const e = arrive(t, start + (logo ? 0.6 : 0.4), 0); text(b.sub, W / 2, y + 26 * U + sub * 0.9 + e.dy, { font: BODY, size: sub, color: C.ink, align: "center", alpha: e.a * 0.82, maxWidth: W * 0.72 }); y += sub * 1.2 + 26 * U; }
  if (o.cta && b.cta) {
    const e = arrive(t, start + 1, 0), size = 40 * U, w = measure(b.cta, { font: BODY, size, weight: 500 }) + 72 * U, h = 84 * U, cy = y + 54 * U + h / 2 + e.dy;
    rrect(W / 2 - w / 2, cy - h / 2, w, h, h / 2, { fill: C.pill, alpha: e.a });
    text(b.cta, W / 2, cy + size * 0.35, { font: BODY, size, weight: 500, color: C.onPill, align: "center", alpha: e.a });
  }
}
// A card of words leaves before the next beat arrives over it.
const leaving = (t, b) => 1 - seg(t, b.end - CUT.overlap - MOTION.exit, b.end - CUT.overlap);
const arriving = b => (b.start ? b.start + CUT.overlap * 0.6 : -MOTION.enter * 0.8); // the first frame is the thumbnail: the opening card is already arriving

function introBeat(b) {
  return t => { ground(t); ctx.save(); ctx.globalAlpha = leaving(t, b); lockup(t, arriving(b), b); ctx.restore(); };
}
function outroBeat(b) {
  return t => { ground(t); lockup(t, b.start + CUT.overlap * 0.6 + 0.1, b, { cta: true }); };
}
function titleBeat(b) {
  return t => {
    ground(t);
    ctx.save(); ctx.globalAlpha = leaving(t, b);
    // On the dark ground a title is a slow push-in on the words.
    scaled(W / 2, H / 2, STYLE.ground === "dark" ? lerp(1, 1.05, seg(t, b.start, b.end)) : 1, () => wordBlock(b.words, W / 2, H / 2, STYLE.title * U, t, arriving(b)));
    // A longer video names its parts: a small line above the words ("Part 2 of 4", "Campaigns").
    if (b.kicker) text(b.kicker, W / 2, H * 0.27, { font: BODY, size: 40 * U, weight: 500, color: C.muted, align: "center", alpha: arrive(t, arriving(b)).a });
    ctx.restore();
  };
}

function statBeat(b) {
  const digits = String(b.value).match(/-?[\d,]*\.?\d+/)?.[0] ?? "", places = (digits.split(".")[1] ?? "").length, target = parseFloat(digits.replace(/,/g, ""));
  // The number counts up at the two loud levels. At minimal and calm it arrives whole: no figure on screen that is not the fact.
  const counts = digits && (LEVEL === "lively" || LEVEL === "cinematic");
  if (counts) hit(b.start + CUT.overlap * 0.6 + 0.1, 1.4); // the digits change every frame while they count
  return t => {
    ground(t);
    const t0 = b.start + CUT.overlap * 0.6 + 0.1, k = ease.outExpo(seg(t, t0, t0 + 1.3)), e = arrive(t, t0);
    const shown = counts ? String(b.value).replace(digits, (target * k).toLocaleString("en-US", { minimumFractionDigits: places, maximumFractionDigits: places })) : b.value;
    // Lay it out at the final number's width and set the digits flush right, so the unit never moves as they count up.
    const size = 250 * U, num = `${b.prefix}${shown}`, wn = tracked(`${-size * 0.03}px`, () => measure(`${b.prefix}${b.value}`, { font: DISPLAY, size, weight: 700 })), wu = b.unit ? measure(" " + b.unit, { font: DISPLAY, size: size * 0.36, weight: 600 }) : 0;
    const x = W / 2 - (wn + wu) / 2, y = H / 2 + 20 * U;
    // The number is held while the voice speaks: at calm and cinematic it comes slowly closer, so the hold is not a still.
    const near = LEVEL === "calm" || LEVEL === "cinematic" ? lerp(1, 1.04, seg(t, t0, b.end)) : 1;
    scaled(W / 2, y - size * 0.3, e.s * near, () => {
      tracked(`${-size * 0.03}px`, () => text(num, x + wn, y + e.dy, { font: DISPLAY, size, weight: 700, color: C.accent, align: "right", alpha: e.a }));
      if (b.unit) text(" " + b.unit, x + wn, y + e.dy, { font: DISPLAY, size: size * 0.36, weight: 600, color: C.ink, alpha: e.a });
    });
    const e2 = arrive(t, t0 + 0.5);
    text(b.label, W / 2, y + 110 * U + e2.dy, { font: BODY, size: 50 * U, color: C.ink, align: "center", alpha: e2.a, maxWidth: W * 0.7 });
    if (b.note) text(b.note, W / 2, H - 100 * U, { font: BODY, size: 44 * U, color: C.ink, align: "center", alpha: arrive(t, t0 + 0.9).a * 0.75 }); // a disclosure must be readable on a phone
  };
}

function imageBeat(b) {
  return t => {
    bg("#000");
    cover(b.image, 0, 0, W, H, { zoom: lerp(1.02, LEVEL === "minimal" ? 1.02 : 1.08, seg(t, b.start, b.end)), dim: 0.38 });
    ctx.save(); ctx.globalAlpha = leaving(t, b);
    wordBlock(b.words, W / 2, H / 2, 104 * U, t, arriving(b), { color: "#ffffff", accent: "#ffffff" });
    ctx.restore();
  };
}

// A shot: the recorded page under its camera (assets/shot.js), with the opening headline and the caption over it.
function shotBeat(b) {
  const layer = shotLayer(b, { lead: CUT.overlap * 0.5 });
  return t => {
    ground(t);
    layer(t);
    const v = t - b.start;
    if (b.headline) { // the opening question over the product: a scrim of the ground rises from the bottom, and leaves with the words
      const a = 1 - seg(v, b.headlineDur - MOTION.exit - 0.2, b.headlineDur - 0.2), g = ctx.createLinearGradient(0, H * 0.4, 0, H * 0.66);
      g.addColorStop(0, C.bg + "00"); g.addColorStop(1, C.bg);
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.4, W, H * 0.6);
      wordBlock(b.headline, W / 2, H * 0.8, 96 * U, t, arriving(b));
      ctx.restore();
    }
    if (b.caption) {
      // A caption is a label, not a subtitle: it stays long enough to be read (2.6 s plus 0.3 s a word), then leaves the picture clear.
      const c0 = Math.max(0.5, b.headlineDur ?? 0), c1 = Math.min(c0 + 2.6 + 0.3 * b.caption.split(/\s+/).length, b.end - b.start - CUT.overlap - 0.1);
      const a = Math.min(seg(v, c0, c0 + 0.4), 1 - seg(v, c1 - 0.4, c1)), size = 44 * U, tw = measure(b.caption, { font: BODY, size, weight: 500 }), pw = tw + 80 * U, ph = 92 * U, cy = H - 104 * U;
      rrect(W / 2 - pw / 2, cy - ph / 2, pw, ph, ph / 2, { fill: C.pill, alpha: a * 0.94, shadow: true });
      text(b.caption, W / 2, cy + size * 0.34, { font: BODY, size, weight: 500, color: C.onPill, align: "center", alpha: a });
    }
  };
}

// A drawn scene between the shots: the job's scenes.js draws it with drawn("<name>", (t, b) => { … }).
const DRAWN = {};
function drawn(name, draw) { DRAWN[name] = draw; }
// When the voice says `word` in the beat's spoken line: placed by where the word sits in the line, so it is right to
// about a third of a second. A word that is not in the line gives the start of the line.
function saidAt(b, word) {
  if (b.sayStart == null) return b.start;
  const line = (b.say ?? "").toLowerCase(), i = Math.max(0, line.indexOf(String(word).toLowerCase()));
  return b.sayStart + (line.length ? i / line.length : 0) * (b.sayEnd - b.sayStart);
}
function sceneBeat(b) {
  return t => { ground(t); DRAWN[b.scene] ? DRAWN[b.scene](t, b) : text(`scenes.js has no drawn("${b.scene}")`, W / 2, H / 2, { font: BODY, size: 48 * U, color: C.ink, align: "center" }); };
}

const BEATS = { intro: introBeat, title: titleBeat, stat: statBeat, image: imageBeat, outro: outroBeat, shot: shotBeat, scene: sceneBeat };
CUT.beats.forEach((b, i) => {
  scene({ name: b.name, start: b.start, end: i === CUT.beats.length - 1 ? DUR : b.end, transition: i ? STYLE.change : "cut", tlen: CUT.overlap, draw: BEATS[b.kind](b) });
  if (i && STYLE.change === "push") { sfx(b.start, "swoosh", { gain: 0.22 }); hit(b.start, CUT.overlap + 0.1); }
  if (i && STYLE.change === "zoom") { sfx(b.start, "whoosh", { gain: 0.2 }); hit(b.start, CUT.overlap + 0.1); }
});
