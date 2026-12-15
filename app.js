(() => {
  const OWNER = "tariromasawi";
  const API = "https://api.github.com";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (iso) => (iso ? new Date(iso).toLocaleString() : "—");

  async function gh(path) {
    const res = await fetch(API + path, { headers: { accept: "application/vnd.github+json" } });
    if (!res.ok) {
      const why = res.status === 403 || res.status === 429 ? "GitHub rate limit reached; try again later" : `GitHub returned ${res.status}`;
      throw new Error(why);
    }
    return res.json();
  }

  let repos = [];

  async function loadRepos() {
    try {
      const raw = await gh(`/users/${OWNER}/repos?per_page=100&type=owner&sort=pushed`);
      repos = raw.filter((r) => !r.private);
      $("meta").textContent = `${repos.length} public repositories · observed ${new Date().toLocaleString()}`;
      render();
    } catch (e) {
      $("meta").textContent = "";
      $("err").textContent = `Feed unavailable: ${e.message}`;
    }
  }

  function render() {
    const q = $("filter").value.trim().toLowerCase();
    const shown = repos.filter((r) => !q || r.name.toLowerCase().includes(q) || (r.description || "").toLowerCase().includes(q));
    $("grid").innerHTML = shown
      .map((r) => `
        <button class="card" type="button" data-name="${esc(r.name)}">
          <span class="name">${esc(r.name)}${r.archived ? " (archived)" : ""}</span>
          <div class="desc">${esc(r.description || "No description")}</div>
          <div class="stats">
            <span>${esc(r.language || "—")}</span><span>★ ${r.stargazers_count}</span>
            <span>forks ${r.forks_count}</span><span>issues ${r.open_issues_count}</span>
            <span>pushed ${fmt(r.pushed_at).split(",")[0]}</span>
          </div>
        </button>`)
      .join("");
  }

  async function openDetail(name) {
    $("panelTitle").textContent = name;
    $("commits").innerHTML = "<li>Reading…</li>";
    $("runs").innerHTML = "<li>Reading…</li>";
    $("panel").classList.add("open");
    const base = `/repos/${OWNER}/${encodeURIComponent(name)}`;
    const [c, r] = await Promise.allSettled([gh(`${base}/commits?per_page=5`), gh(`${base}/actions/runs?per_page=5`)]);
    $("commits").innerHTML = c.status === "fulfilled"
      ? c.value.map((x) => `<li><a href="${esc(x.html_url)}" target="_blank" rel="noreferrer">${esc(x.sha.slice(0, 7))} ${esc(x.commit.message.split("\n")[0])}</a> <span class="meta">${fmt(x.commit.author.date)}</span></li>`).join("") || "<li>No commits found</li>"
      : `<li class="err">Unavailable: ${esc(c.reason.message)}</li>`;
    $("runs").innerHTML = r.status === "fulfilled"
      ? r.value.workflow_runs.map((x) => `<li><a href="${esc(x.html_url)}" target="_blank" rel="noreferrer">${esc(x.name)}</a> <span class="meta">${esc(x.conclusion || x.status)} · ${fmt(x.created_at)}</span></li>`).join("") || "<li>No workflow runs found</li>"
      : `<li class="err">Unavailable: ${esc(r.reason.message)}</li>`;
  }

  $("filter").addEventListener("input", render);
  $("grid").addEventListener("click", (e) => {
    const card = e.target.closest("[data-name]");
    if (card) openDetail(card.dataset.name);
  });
  $("close").addEventListener("click", () => $("panel").classList.remove("open"));

  loadRepos();
})();
