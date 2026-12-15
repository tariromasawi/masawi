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
    const rank = { fail: 0, running: 1, ok: 2, unknown: 3, idle: 4, archived: 5 };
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
        <div class="row"><span class="led"></span><span class="name">${esc(e.name)}</span></div>
        <div class="desc">${esc(e.description || "No description")}</div>
        <div class="bar" title="commits in last 7 days"><i style="width:${Math.round((e.commits7d / max) * 100)}%"></i></div>
        <div class="stats">
          <span>${esc(e.language || "—")}</span><span>★ ${esc(e.stars)}</span><span>forks ${esc(e.forks)}</span>
          <span>issues ${esc(e.openIssues)}</span><span>commits 7d ${esc(e.commits7d)}${e.commits7dCapped ? "+" : ""}</span>
          <span>pushed <time data-ago="${esc(e.pushedAt)}">${esc(ago(e.pushedAt))}</time></span>
        </div>
        <div class="run">${e.latestRun ? `run: ${esc(e.latestRun.conclusion || e.latestRun.status)} · ${esc(e.latestRun.name)}` : "no workflow runs"}${e.stale ? " · stale" : ""}</div>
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
