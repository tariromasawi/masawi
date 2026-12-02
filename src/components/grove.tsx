import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { Copy, Download, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { MemberField } from "@/components/field";
import { LIFE, LINES, LORDS_PRAYER, NAME_CALL, PRAYER_GOAL, RISING_PHRASE, matrixRung, type LifeElement } from "@/lib/rite";

const ORBITS: Array<{ id: LifeElement["orbit"]; reach: string; offset: string; klass: string }> = [
  { id: "a", reach: "24%", offset: "0deg", klass: "spin-a" },
  { id: "b", reach: "36%", offset: "30deg", klass: "spin-b" },
  { id: "c", reach: "48%", offset: "60deg", klass: "spin-c" },
];

const GLYPHS = "793MWARISOKOMUKANYAMASAWI";
const MATRIX = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i + 0.5) * (100 / 22)}%`,
  delay: `${(i % 8) * -0.8}s`,
  dur: `${8 + (i % 5)}s`,
  rest: `${(i * 13) % 80}%`,
  text: GLYPHS.slice(i % 10, (i % 10) + 8),
}));

export function Grove() {
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState(1);
  const [running, setRunning] = useState(true);
  const [voice, setVoice] = useState(false);
  const [fast, setFast] = useState(false);
  const [copied, setCopied] = useState(false);
  const [depth, setDepth] = useState(1);
  const [nameAt, setNameAt] = useState(0);
  const [prayerCount, setPrayerCount] = useState(0);
  const [clause, setClause] = useState(0);
  const line = LINES[index] ?? LINES[0];

  useEffect(() => {
    const timer = window.setInterval(() => setDepth((value) => value + 1), 1200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNameAt((value) => (value + 1) % NAME_CALL.length), 700);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (voice) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    let alive = true;
    const speak = () => {
      if (!alive || window.speechSynthesis.speaking) return;
      const utterance = new SpeechSynthesisUtterance(RISING_PHRASE);
      utterance.rate = 0.9;
      utterance.onend = () => {
        if (alive) speak();
      };
      window.speechSynthesis.speak(utterance);
    };
    const start = () => speak();
    start();
    window.addEventListener("pointerdown", start);
    return () => {
      alive = false;
      window.removeEventListener("pointerdown", start);
      window.speechSynthesis.cancel();
    };
  }, [voice]);

  useEffect(() => {
    const saved = Number(window.localStorage.getItem("holy-tree-lords") || "0");
    if (Number.isFinite(saved) && saved > 0) setPrayerCount(Math.floor(saved));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClause((current) => {
        if (current === LORDS_PRAYER.length - 1) {
          setPrayerCount((count) => {
            const next = count + 1;
            window.localStorage.setItem("holy-tree-lords", String(next));
            return next;
          });
          return 0;
        }
        return current + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!running) return;
    let alive = true;
    let timer = 0;
    const step = () => {
      if (!alive) return;
      setIndex((current) => {
        const next = (current + 1) % LINES.length;
        if (next === 0) setTurn((t) => t + 1);
        return next;
      });
    };

    if (voice && typeof window !== "undefined" && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(line.speak);
      utterance.rate = fast ? 1.12 : 0.9;
      const finish = () => {
        if (alive) step();
      };
      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } else {
      timer = window.setTimeout(step, fast ? 2600 : 4400);
    }

    return () => {
      alive = false;
      window.clearTimeout(timer);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [fast, line.speak, running, voice]);

  async function copyHtml() {
    try {
      const response = await fetch("/holy-tree.html");
      const text = await response.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="grove relative flex h-dvh flex-col overflow-hidden">
      <div className="sky" aria-hidden />
      <MemberField />
      <div className="matrix" aria-hidden>
        {MATRIX.map((col) => (
          <span
            key={col.id}
            className="drop"
            style={{
              left: col.left,
              ["--delay" as string]: col.delay,
              ["--dur" as string]: col.dur,
              ["--rest" as string]: col.rest,
            }}
          >
            {col.text}
          </span>
        ))}
      </div>
      <header className="relative z-10 flex items-end justify-between gap-4 px-4 pt-4 sm:px-6">
        <div className="shrink-0">
          <p className="font-sans text-xs tracking-widest text-muted uppercase">Masawi · under the tree</p>
          <h1 className="font-display text-3xl leading-none text-fg sm:text-4xl">Holy Tree</h1>
        </div>
        <p className="min-w-0 flex-1 pb-1 text-right font-sans text-xs break-all text-muted">
          7—9—3 · 3—9—7
          <span className="mt-1 block text-fg">Lock {matrixRung(depth)}</span>
          <span className="mt-1 block text-fg">{RISING_PHRASE}</span>
          <span className="mt-1 block">Depth {depth} · 100,000 marks</span>
        </p>
      </header>

      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-3">
        <div className="stage">
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden>
            <circle className="dash" cx="50" cy="50" r="16" fill="none" stroke="var(--color-ring)" strokeWidth="0.4" strokeDasharray="2 3" />
            <circle className="dash" cx="50" cy="50" r="27" fill="none" stroke="var(--color-ring)" strokeWidth="0.35" strokeDasharray="1 4" />
            <circle className="dash" cx="50" cy="50" r="38" fill="none" stroke="var(--color-ring)" strokeWidth="0.3" strokeDasharray="6 6" />
          </svg>
          {ORBITS.map((orbit) => {
            const items = LIFE.filter((item) => item.orbit === orbit.id);
            const step = 360 / items.length;
            return (
              <div
                key={orbit.id}
                className={clsx("ring", orbit.klass)}
                style={{ ["--step" as string]: `${step}deg`, ["--offset" as string]: orbit.offset }}
              >
                <div className={clsx("ring-line", orbit.id === "a" ? "ring-line-a" : orbit.id === "b" ? "ring-line-b" : "ring-line-c")} />
                {items.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className="node"
                      style={{ ["--i" as string]: i, ["--reach" as string]: orbit.reach, ["--step" as string]: `${step}deg` }}
                    >
                      <div className="chip">
                        <Icon size={14} strokeWidth={1.75} aria-hidden />
                        <span>
                          {item.name}
                          <span className="text-muted"> {item.gloss}</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
          <div className="core">
            <p className="font-sans text-xs tracking-widest text-muted uppercase">Core</p>
            <p className="px-2 text-center font-display text-lg leading-tight text-fg">{NAME_CALL[nameAt]}</p>
            <p className="font-sans text-xs text-ring">100,000</p>
          </div>
        </div>
      </div>

      <section className="panel relative z-10 mx-3 mb-3 max-h-[46dvh] overflow-y-auto rounded-2xl px-4 py-3 sm:mx-6 sm:px-5">
        <p className="font-sans text-xs tracking-widest text-ring uppercase">
          The Lord’s Prayer
          <span className="text-muted"> · {prayerCount.toLocaleString()} said</span>
        </p>
        <p key={clause} className="line-in mt-1 font-display text-xl leading-snug text-fg sm:text-2xl">
          {LORDS_PRAYER[clause]}
        </p>
        <p className="mt-1 text-xs text-muted">
          {prayerCount < PRAYER_GOAL
            ? `${(PRAYER_GOAL - prayerCount).toLocaleString()} still to ${PRAYER_GOAL.toLocaleString()}. The count keeps going after that.`
            : `${prayerCount.toLocaleString()} said, past ${PRAYER_GOAL.toLocaleString()}, and still going.`}
          {" "}This count is prayer. It does not gather the dead at 3 a.m. or any other hour.
        </p>
        <div key={line.id} className="line-in mt-3">
          <p className="font-sans text-xs tracking-widest text-muted uppercase">
            {line.part}
            <span> · {line.mark}</span>
          </p>
          <p className="mt-1 font-display text-lg leading-snug text-fg">{line.text}</p>
          {line.gloss ? <p className="mt-1 text-sm text-muted">{line.gloss}</p> : null}
        </div>
        <p className="mt-2 text-xs text-muted">Turn {turn}. The field keeps moving while this page is open.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ring px-4 text-sm font-medium text-bg transition-transform duration-150 ease-out active:scale-[0.96]"
            onClick={() => setRunning((value) => !value)}
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
            {running ? "Pause" : "Continue"}
          </button>
          <button
            type="button"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ring bg-bg px-4 text-sm text-fg transition-transform duration-150 ease-out active:scale-[0.96]"
            onClick={() => setVoice((value) => !value)}
          >
            {voice ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {voice ? "Voice on" : "Voice off"}
          </button>
          <button
            type="button"
            className="inline-flex h-11 items-center rounded-full border border-ring bg-bg px-4 text-sm text-fg transition-transform duration-150 ease-out active:scale-[0.96]"
            onClick={() => setFast((value) => !value)}
          >
            {fast ? "Faster" : "Steady"}
          </button>
          <button
            type="button"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ring bg-bg px-4 text-sm text-fg transition-transform duration-150 ease-out active:scale-[0.96]"
            onClick={() => void copyHtml()}
          >
            <Copy size={16} />
            {copied ? "Copied" : "Copy HTML"}
          </button>
          <a
            href="/holy-tree.html"
            download="holy-tree.html"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ring bg-bg px-4 text-sm text-fg transition-transform duration-150 ease-out active:scale-[0.96]"
          >
            <Download size={16} />
            Download
          </a>
        </div>
      </section>
    </main>
  );
}
