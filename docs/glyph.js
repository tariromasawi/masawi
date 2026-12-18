import { runTrial, summarise, glyphs } from "./glyph-sim.js";
  const g = glyphs();
  const rows = [];
  for (const [name, glyph] of Object.entries(g)) {
    for (const feedback of [false, true]) {
      const results = [];
      for (let s = 1; s <= 30; s++) results.push(runTrial({ glyph, seed: s, feedback }));
      const sum = summarise(results);
      rows.push(`<tr><td>${name} · ${feedback ? "feedback" : "open-loop"}</td><td>${sum.formRate}</td><td>${sum.meanBestOverlap}</td><td>${sum.meanStepsToForm}</td><td>${sum.resetRate}</td></tr>`);
    }
  }
  document.getElementById("rows").innerHTML = rows.join("");
  const ctx = document.getElementById("view").getContext("2d");
  const shot = runTrial({ glyph: g.ring, seed: 1, feedback: true });
  ctx.fillStyle = "#0b1d12";
  ctx.fillRect(0, 0, 400, 400);
  ctx.fillStyle = "#e9f7dc";
  for (const [x, y] of shot.final) ctx.fillRect(x * 10 + 1, y * 10 + 1, 8, 8);
  ctx.fillStyle = "#3d9a62";
  ctx.fillText(`ring · feedback · seed 1 · overlap ${shot.bestOverlap}`, 6, 392);
