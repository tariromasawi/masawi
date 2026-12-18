// 7-9-3 glyph simulation: particles on a grid assemble a glyph. Feedback mode reads a
// noisy occupancy view and reassigns particles to unfilled glyph cells. Open-loop mode
// keeps its initial assignments. Pure simulation, no hardware.

export const STATES = ["Idle", "Survey", "Plan", "Actuate", "Verify", "Hold", "Reset"];

const N = 40;
const FORM_THRESHOLD = 0.6;
const HOLD_STEPS = 10;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function glyphs() {
  const line = new Set();
  for (let x = 8; x < 32; x++) line.add(`${x},20`);
  const ring = new Set();
  for (let a = 0; a < 360; a += 2) {
    const x = Math.round(20 + 9 * Math.cos((a * Math.PI) / 180));
    const y = Math.round(20 + 9 * Math.sin((a * Math.PI) / 180));
    ring.add(`${x},${y}`);
  }
  return { line, ring };
}

const key = (x, y) => `${x},${y}`;
const parse = (k) => k.split(",").map(Number);

// Jaccard overlap between occupied particle cells and the glyph (0..1).
export function overlap(points, glyph) {
  const occupied = new Set(points.map(([x, y]) => key(x, y)));
  let inter = 0;
  for (const k of glyph) if (occupied.has(k)) inter++;
  const union = occupied.size + glyph.size - inter;
  return union === 0 ? 0 : inter / union;
}

export function runTrial({ glyph, seed, feedback, noise = 0.1, drift = 0.01, maxSteps = 600 }) {
  const rand = rng(seed);
  const cells = [...glyph].map(parse);
  const particles = Math.round(glyph.size * 1.1);
  let ps = Array.from({ length: particles }, () => [Math.floor(rand() * N), Math.floor(rand() * N)]);
  // Open-loop: each particle gets one glyph cell at the start and keeps it.
  const targets = ps.map(() => cells[Math.floor(rand() * cells.length)]);

  let state = "Idle";
  let formedAt = -1;
  let best = 0;
  let holdUntil = 0;
  let steps = 0;

  for (let step = 0; step < maxSteps && state !== "Reset"; step++) {
    steps = step + 1;
    if (state === "Idle") state = "Survey";
    else if (state === "Survey") state = "Plan";
    else if (state === "Plan") {
      if (feedback) {
        // Noisy view: each particle's cell is seen with probability 1 - noise.
        const seen = new Set(ps.filter(() => rand() > noise).map(([x, y]) => key(x, y)));
        const unfilled = cells.filter(([x, y]) => !seen.has(key(x, y)));
        const claimed = new Set(targets.map(([x, y]) => key(x, y)));
        ps.forEach((p, i) => {
          const [tx, ty] = targets[i];
          if (!(tx === p[0] && ty === p[1])) return;
          const free = unfilled.filter(([x, y]) => !claimed.has(key(x, y)));
          if (!free.length) return;
          claimed.delete(key(tx, ty));
          targets[i] = free[Math.floor(rand() * free.length)];
          claimed.add(key(targets[i][0], targets[i][1]));
        });
      }
      state = "Actuate";
    } else if (state === "Actuate") {
      ps = ps.map(([x, y], i) => {
        const [tx, ty] = targets[i];
        let nx = x;
        let ny = y;
        if (rand() < 0.8) {
          nx += Math.sign(tx - x);
          ny += Math.sign(ty - y);
        } else {
          nx += Math.round((rand() - 0.5) * 2);
          ny += Math.round((rand() - 0.5) * 2);
        }
        if (rand() < drift) nx += rand() < 0.5 ? -1 : 1;
        nx = Math.max(0, Math.min(N - 1, nx));
        ny = Math.max(0, Math.min(N - 1, ny));
        return [nx, ny];
      });
      state = "Verify";
    } else if (state === "Verify") {
      const score = overlap(ps, glyph);
      if (score > best) best = score;
      if (score >= FORM_THRESHOLD && formedAt < 0) {
        formedAt = step;
        holdUntil = step + HOLD_STEPS;
      }
      state = score >= FORM_THRESHOLD ? "Hold" : "Plan";
    } else if (state === "Hold") {
      state = step >= holdUntil ? "Reset" : "Actuate";
    }
  }
  return {
    formed: formedAt >= 0,
    formedAt,
    bestOverlap: Number(best.toFixed(3)),
    steps,
    resetOk: state === "Reset",
    final: ps,
  };
}

export function summarise(results) {
  const n = results.length;
  const formed = results.filter((r) => r.formed);
  const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
  return {
    trials: n,
    formRate: Number((formed.length / n).toFixed(2)),
    meanBestOverlap: Number(mean(results.map((r) => r.bestOverlap)).toFixed(3)),
    meanStepsToForm: Number(mean(formed.map((r) => r.formedAt)).toFixed(1)),
    resetRate: Number((results.filter((r) => r.resetOk).length / n).toFixed(2)),
  };
}
