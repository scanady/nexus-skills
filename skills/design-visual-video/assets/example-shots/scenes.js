// The drawn scenes of this video: one drawn("<name>", (t, b) => { … }) for each "scene" beat in plan.json
// (references/shot-direction.md → Drawn scenes). The ground is already drawn. t is the video time; b.start and b.end
// are the beat's; saidAt(b, "word") is when the voice says that word of the beat's line.
// Copy the pattern, not the content.

// The problem: ten customers, and three of them leave while nobody is looking.
drawn("problem", (t, b) => {
  const head = enter(t, b.start + 0.3);
  text("Three of them are leaving", W / 2, 240 * U + head.dy, { font: DISPLAY, size: 84 * U, weight: 700, color: C.ink, align: "center", alpha: head.a });
  for (let i = 0; i < 10; i++) {
    const e = enter(t, b.start + 0.6, { i }), leaves = i % 4 === 1, k = leaves ? ease.inOutCubic(seg(t, saidAt(b, "problem"), saidAt(b, "problem") + 1.2)) : 0;
    circle(W / 2 + (i - 4.5) * 130 * U, H / 2 + 60 * U + e.dy + k * 220 * U, 38 * U, { fill: leaves ? C.muted : C.accent, alpha: e.a * (1 - 0.7 * k) });
  }
});

// The idea: one line under the picture names what changes.
drawn("idea", (t, b) => {
  const e = enter(t, b.start + 0.3), line = ease.outCubic(seg(t, saidAt(b, "changes"), saidAt(b, "changes") + 0.8));
  text("See it while you can still act", W / 2, H / 2 + e.dy, { font: DISPLAY, size: 96 * U, weight: 700, color: C.ink, align: "center", alpha: e.a });
  rrect(W / 2 - 420 * U, H / 2 + 60 * U, 840 * U * line, 10 * U, 5 * U, { fill: C.accent });
});
