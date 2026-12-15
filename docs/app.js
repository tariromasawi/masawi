(() => {
  const TICK_MS = 500;
  const FEED_MS = 30_000;
  const FEED_MAX_BACKOFF_MS = 300_000;
  const MAX_LINES = 200;
  const TYPE_MS = 25;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n, w = 2) => String(n).padStart(w, "0");

  const state = {
    feed: null,
    feedAt: 0,
    pulses: 0,
    rotation: 0,
    seen: new Set(),
    queue: [],
    typing: null,
    backoff: FEED_MS,
    startedAt: Date.now(),
  };

  function ago(iso) {
    if (!iso) return "never";
    const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (s < 60) return `${s}s ago`;
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
  }

  function clockText(d) {
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${Math.floor(d.getMilliseconds() / 100)}`;
  }

  function line(kind, text) {
    const el = document.createElement("div");
    el.className = `k-${kind}`;
    el.textContent = text;
    return el;
  }

  // The stream uses column-reverse, so prepending puts the newest line at the bottom.
  function pushLine(el) {
    const out = $("stream");
    out.prepend(el);
    while (out.childElementCount > MAX_LINES) out.lastElementChild.remove();
  }

  // Typed broadcast for feed events, one character at a time.
  function typeNext() {
    if (state.typing || state.queue.length === 0) return;
    const ev = state.queue.shift();
    const el = line(ev.kind, "");
    const full = `[${clockText(new Date(ev.at))}] ${ev.engine} ${ev.kind} ${ev.msg}`;
    pushLine(el);
    let i = 0;
    state.typing = setInterval(() => {
      i += 1;
      el.textContent = full.slice(0, i);
      if (i >= full.length) {
        clearInterval(state.typing);
        state.typing = null;
        typeNext();
      }
    }, TYPE_MS);
  }

  function enqueueEvents(events) {
    const fresh = [];
    for (const ev of events) {
      const key = `${ev.at}|${ev.engine}|${ev.kind}`;
      if (state.seen.has(key)) continue;
      state.seen.add(key);
      fresh.push(ev);
    }
    // First load: show only the latest few so the stream does not flood.
    const first = state.feedAt === 0;
    state.queue.push(...(first ? fresh.slice(0, 8).reverse() : fresh.slice(0, 20).reverse()));
    typeNext();
  }

  function visibleEngines() {
    const f = state.feed;
    if (!f) return [];
    const q = $("filter").value.trim().toLowerCase();
    const rank = { fail: 0, unreadable: 1, running: 2, ok: 3, unknown: 4, idle: 5, archived: 6 };
    const sort = $("sort").value;
    return f.engines
      .filter((e) => !q || e.name.toLowerCase().includes(q) || (e.description || "").toLowerCase().includes(q))
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        if (sort === "activity") return b.commits7d - a.commits7d || a.name.localeCompare(b.name);
        return (rank[a.status] ?? 9) - (rank[b.status] ?? 9) || b.commits7d - a.commits7d;
      });
  }

  function renderSummary() {
    const s = state.feed?.summary;
    if (!s) return;
    const cells = [
      ["engines", s.engines], ["ok", s.ok], ["fail", s.fail], ["running", s.running],
      ["commits 7d", s.commits7d], ["stars", s.stars], ["forks", s.forks], ["open issues", s.openIssues],
    ];
    $("summary").innerHTML = cells.map(([k, v]) => `<div class="cell"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("");
  }

  function renderGrid() {
    const engines = visibleEngines();
    const max = Math.max(1, ...engines.map((e) => e.commits7d));
    $("grid").innerHTML = engines.map((e) => `
      <button class="card s-${esc(e.status)}" type="button" data-name="${esc(e.name)}">
        <div class="row"><span class="led"></span><span class="name">${esc(e.name)}</span>${e.private ? '<span class="stats">private</span>' : ""}</div>
        <div class="desc">${esc(e.description || "No description")}</div>
        <div class="bar" title="commits in last 7 days"><i style="width:${Math.round((e.commits7d / max) * 100)}%"></i></div>
        <div class="stats">
          <span>${esc(e.language || "—")}</span><span>★ ${esc(e.stars)}</span><span>forks ${esc(e.forks)}</span>
          <span>issues ${esc(e.openIssues)}</span><span>commits 7d ${esc(e.commits7d)}${e.commits7dCapped ? "+" : ""}</span>
          <span>pushed <time data-ago="${esc(e.pushedAt)}">${esc(ago(e.pushedAt))}</time></span>
        </div>
        <div class="run">${e.latestRun ? `run: ${esc(e.latestRun.conclusion || e.latestRun.status)} · ${esc(e.latestRun.name)}` : "no workflow runs"}</div>
      </button>`).join("");
  }

  function renderMeta() {
    const f = state.feed;
    if (!f) return;
    const errs = f.errors?.length ? ` · ${f.errors.length} read errors (stale values kept)` : "";
    $("meta").textContent = `${f.engines.length} public engines · feed generated ${ago(f.generatedAt)}${errs} · pulse #${state.pulses}`;
  }

  // Runs every 500 ms: clock, one rotating engine observation, relative times.
  function tick() {
    const now = new Date();
    $("clock").textContent = clockText(now);
    document.querySelectorAll("[data-ago]").forEach((el) => {
      const iso = el.getAttribute("data-ago");
      if (iso) el.textContent = ago(iso);
    });
    renderMeta();
    drawViz(now.getTime());

    const engines = visibleEngines();
    if (engines.length) {
      state.rotation = (state.rotation + 1) % engines.length;
      const e = engines[state.rotation];
      const last = e.lastCommit ? `${e.lastCommit.sha} ${e.lastCommit.message}` : "no commits";
      pushLine(line("TICK", `[${clockText(now)}] ${e.name} · ${e.status} · commits7d ${e.commits7d} · ★${e.stars} · pushed ${ago(e.pushedAt)} · ${last}`));
    }
    const up = Math.floor((Date.now() - state.startedAt) / 1000);
    $("bstate").textContent = state.feed
      ? `on air · uptime ${pad(Math.floor(up / 3600))}:${pad(Math.floor((up % 3600) / 60))}:${pad(up % 60)}`
      : "connecting";
  }

  async function fetchFeed() {
    try {
      const res = await fetch(`data/feed.json?ts=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`feed HTTP ${res.status}`);
      const feed = await res.json();
      state.feed = feed;
      state.feedAt = Date.now();
      state.pulses += 1;
      state.backoff = FEED_MS;
      $("err").textContent = "";
      enqueueEvents(feed.events ?? []);
      renderSummary();
      renderGrid();
    } catch (err) {
      state.backoff = Math.min(state.backoff * 2, FEED_MAX_BACKOFF_MS);
      $("err").textContent = `Feed unavailable: ${err.message}. Retrying.`;
    } finally {
      setTimeout(fetchFeed, state.backoff);
    }
  }

  function openPanel(name) {
    const e = state.feed?.engines.find((x) => x.name === name);
    if (!e) return;
    $("panelTitle").innerHTML = `<a href="${esc(e.url)}" target="_blank" rel="noreferrer">${esc(e.name)}</a> · ${esc(e.status)}`;
    const events = (state.feed.events ?? []).filter((x) => x.engine === name).slice(0, 25);
    $("panelEvents").innerHTML = events.length
      ? events.map((x) => `<li><span class="k-${esc(x.kind)}">${esc(x.kind)}</span> ${esc(x.msg)} <span>${esc(ago(x.at))}</span></li>`).join("")
      : "<li>No recent events for this engine</li>";
    $("panel").classList.add("open");
  }

  const STATUS_COLOR = { ok: "#4ade80", fail: "#f87171", running: "#38bdf8", unknown: "#eab308", idle: "#525252", archived: "#71717a" };
  const KIND_COLOR = { PUSH: "#4ade80", STATUS: "#38bdf8", RELEASE: "#fde68a", NEW: "#9bb89a" };
  const hue = (i) => `hsl(${100 + ((i * 47) % 110)} 70% 60%)`;

  function surface(id) {
    const c = $(id);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (c.width !== Math.floor(w * dpr) || c.height !== Math.floor(h * dpr)) {
      c.width = Math.floor(w * dpr);
      c.height = Math.floor(h * dpr);
    }
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.font = "11px ui-monospace, monospace";
    return { ctx, w, h };
  }

  function drawHeat(engines, now) {
    const { ctx, w, h } = surface("vHeat");
    if (!engines.length) return;
    const cols = Math.max(1, Math.ceil(Math.sqrt((engines.length * w) / h)));
    const rows = Math.ceil(engines.length / cols);
    const cw = w / cols;
    const ch = h / rows;
    engines.forEach((e, i) => {
      ctx.globalAlpha = e.status === "running" ? 0.55 + 0.45 * Math.abs(Math.sin(now / 250)) : 0.85;
      ctx.fillStyle = STATUS_COLOR[e.status] ?? "#444";
      ctx.fillRect((i % cols) * cw + 1, Math.floor(i / cols) * ch + 1, cw - 2, ch - 2);
    });
    // Sweep line: the heatmap is re-scanned every 4 s.
    const sweep = ((now / 1000) % 4) / 4 * w;
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = "#e9f7dc";
    ctx.fillRect(sweep, 0, 2, h);
    ctx.globalAlpha = 1;
    const s = state.feed.summary;
    $("capHeat").textContent = `${s.ok} ok · ${s.fail} fail · ${s.running} running · ${s.idle} idle`;
  }

  function drawCommits(engines) {
    const { ctx, w, h } = surface("vCommits");
    const top = [...engines].sort((a, b) => b.commits7d - a.commits7d).slice(0, 12);
    if (!top.length) return;
    const max = Math.max(1, ...top.map((e) => e.commits7d));
    const rowH = h / top.length;
    const labelW = w * 0.42;
    top.forEach((e, i) => {
      const y = i * rowH;
      ctx.fillStyle = "#9bb89a";
      ctx.textBaseline = "middle";
      let name = e.name;
      while (name.length > 4 && ctx.measureText(name).width > labelW - 8) name = name.slice(0, -1);
      ctx.fillText(name, 0, y + rowH / 2);
      const bw = (e.commits7d / max) * (w - labelW - 36);
      ctx.fillStyle = STATUS_COLOR[e.status] ?? "#3d9a62";
      ctx.globalAlpha = 0.8;
      ctx.fillRect(labelW, y + rowH * 0.2, Math.max(2, bw), rowH * 0.6);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#e9f7dc";
      ctx.fillText(String(e.commits7d), labelW + bw + 4, y + rowH / 2);
    });
    $("capCommits").textContent = `${engines.reduce((t, e) => t + e.commits7d, 0)} commits across ${engines.length} engines`;
  }

  function drawLang(engines) {
    const { ctx, w, h } = surface("vLang");
    const counts = new Map();
    for (const e of engines) counts.set(e.language || "other", (counts.get(e.language || "other") ?? 0) + 1);
    const entries = [...counts].sort((a, b) => b[1] - a[1]);
    const total = engines.length;
    if (!total) return;
    const R = Math.min(w * 0.3, h / 2 - 8);
    const cx = R + 8;
    const cy = h / 2;
    let a0 = -Math.PI / 2;
    entries.forEach(([, n], i) => {
      const a1 = a0 + (n / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R, a0, a1);
      ctx.closePath();
      ctx.fillStyle = hue(i);
      ctx.fill();
      a0 = a1;
    });
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#e9f7dc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(total), cx, cy);
    ctx.textAlign = "left";
    entries.slice(0, 7).forEach(([name, n], i) => {
      ctx.fillStyle = hue(i);
      ctx.fillRect(cx + R + 18, 14 + i * 20, 10, 10);
      ctx.fillStyle = "#9bb89a";
      ctx.textBaseline = "top";
      ctx.fillText(`${name} ${n}`, cx + R + 34, 12 + i * 20);
    });
    $("capLang").textContent = `${entries.length} languages`;
  }

  function drawBubble(engines, now) {
    const { ctx, w, h } = surface("vBubble");
    if (!engines.length) return;
    const maxStars = Math.max(1, ...engines.map((e) => e.stars));
    const maxIssues = Math.max(1, ...engines.map((e) => e.openIssues));
    const pad = 16;
    const pos = (e) => ({
      x: pad + (Math.log10(e.stars + 1) / Math.log10(maxStars + 2)) * (w - pad * 2),
      y: h - pad - (e.openIssues / maxIssues) * (h - pad * 2),
    });
    engines.forEach((e) => {
      const { x, y } = pos(e);
      const r = Math.min(22, 3 + Math.sqrt(e.forks) * 2);
      const pulse = e.status === "running" ? 1 + 0.25 * Math.sin(now / 200) : 1;
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = STATUS_COLOR[e.status] ?? "#3d9a62";
      ctx.beginPath();
      ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#9bb89a";
    [...engines].sort((a, b) => b.stars - a.stars).slice(0, 3).forEach((e) => {
      const { x, y } = pos(e);
      ctx.fillText(e.name.slice(0, 18), x + 6, y - 6);
    });
    $("capBubble").textContent = `x = stars (log) · y = open issues · size = forks · top star ${maxStars}`;
  }

  function drawRecency(engines) {
    const { ctx, w, h } = surface("vRecency");
    const H = 3600_000;
    const buckets = [["<1h", H], ["<6h", 6 * H], ["<1d", 24 * H], ["<7d", 7 * 24 * H], ["<30d", 30 * 24 * H], ["older", Infinity]];
    const counts = buckets.map(() => 0);
    const nowMs = Date.now();
    for (const e of engines) {
      if (!e.pushedAt) continue;
      const age = nowMs - new Date(e.pushedAt).getTime();
      counts[buckets.findIndex(([, lim]) => age < lim)] += 1;
    }
    const max = Math.max(1, ...counts);
    const bw = w / buckets.length;
    buckets.forEach(([label], i) => {
      const bh = (counts[i] / max) * (h - 26);
      ctx.fillStyle = `hsl(${140 - i * 12} 70% 55%)`;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(i * bw + 6, h - 20 - bh, bw - 12, bh);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#9bb89a";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(`${label}`, i * bw + bw / 2, h - 16);
      ctx.fillText(String(counts[i]), i * bw + bw / 2, h - 4);
    });
    ctx.textAlign = "left";
    $("capRecency").textContent = `${counts[0]} pushed in the last hour`;
  }

  function drawEvents(now) {
    const { ctx, w, h } = surface("vEvents");
    const HOURS = 24;
    const slots = Array.from({ length: HOURS }, () => ({}));
    for (const ev of state.feed.events ?? []) {
      const age = (now - new Date(ev.at).getTime()) / 3600_000;
      if (age < 0 || age >= HOURS) continue;
      const slot = slots[HOURS - 1 - Math.floor(age)];
      slot[ev.kind] = (slot[ev.kind] ?? 0) + 1;
    }
    const totals = slots.map((s) => Object.values(s).reduce((a, b) => a + b, 0));
    const max = Math.max(1, ...totals);
    const bw = w / HOURS;
    slots.forEach((s, i) => {
      let y = h - 16;
      for (const kind of Object.keys(KIND_COLOR)) {
        const n = s[kind] ?? 0;
        if (!n) continue;
        const bh = (n / max) * (h - 28);
        ctx.fillStyle = KIND_COLOR[kind];
        ctx.globalAlpha = 0.85;
        ctx.fillRect(i * bw + 2, y - bh, bw - 4, bh);
        y -= bh;
      }
    });
    ctx.globalAlpha = 1;
    const total = totals.reduce((a, b) => a + b, 0);
    $("capEvents").textContent = `${total} events in 24 h · ${Object.keys(KIND_COLOR).map((k) => `${k.toLowerCase()} ${slots.reduce((t, s) => t + (s[k] ?? 0), 0)}`).join(" · ")}`;
  }

  function drawViz(now) {
    const f = state.feed;
    if (!f) return;
    const engines = f.engines;
    drawHeat(engines, now);
    drawCommits(engines);
    drawLang(engines);
    drawBubble(engines, now);
    drawRecency(engines);
    drawEvents(now);
  }

  $("filter").addEventListener("input", renderGrid);
  $("sort").addEventListener("change", renderGrid);
  $("grid").addEventListener("click", (ev) => {
    const card = ev.target.closest("[data-name]");
    if (card) openPanel(card.dataset.name);
  });
  $("close").addEventListener("click", () => $("panel").classList.remove("open"));

  tick();
  setInterval(tick, TICK_MS);
  fetchFeed();
})();
