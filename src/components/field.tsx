import { useEffect, useRef } from "react";

const COUNT = 100_000;

export function MemberField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    const ang = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i += 1) {
      const fromSky = i % 4 === 0;
      if (fromSky) {
        px[i] = Math.random();
        py[i] = Math.random() * 0.2;
      } else {
        const t = Math.random() * Math.PI * 2;
        const r = 0.18 + Math.random() * 0.42;
        px[i] = 0.5 + Math.cos(t) * r * 0.52;
        py[i] = 0.48 + Math.sin(t) * r * 0.38;
      }
      ang[i] = Math.random() * Math.PI * 2;
    }

    let frame = 0;
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      const dpr = 1;
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      const reduceMotion = reduce;
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      const cx = w * 0.5;
      const cy = h * 0.46;
      ctx.beginPath();
      for (let i = 0; i < COUNT; i += 1) {
        if (!reduceMotion) {
          ang[i] += 0.01 + (i % 5) * 0.0015;
          const x = px[i] * w;
          const y = py[i] * h;
          const dx = cx - x;
          const dy = cy - y;
          px[i] += (dx / w) * 0.01 + Math.cos(ang[i]) * 0.0014;
          py[i] += (dy / h) * 0.01 + Math.sin(ang[i]) * 0.0011;
          if (dx * dx + dy * dy < 26 * 26) {
            if (i % 3 === 0) {
              px[i] = Math.random();
              py[i] = Math.random() * 0.12;
            } else {
              const t = Math.random() * Math.PI * 2;
              px[i] = 0.5 + Math.cos(t) * 0.49;
              py[i] = 0.15 + Math.sin(t) * 0.12;
            }
          }
        }
        if (i % 2 === frame % 2) ctx.rect(px[i] * w, py[i] * h, 1.4, 1.4);
      }
      ctx.fillStyle = frame % 2 === 0 ? "rgba(125, 255, 176, 0.8)" : "rgba(232, 197, 106, 0.75)";
      ctx.fill();
      frame += 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
}
