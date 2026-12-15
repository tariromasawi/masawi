// Builds data/feed.json for the repository matrix page. Runs inside GitHub Actions.
// Public repositories only. Failed per-repo reads fall back to the previous snapshot.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const OWNER = process.env.FEED_OWNER ?? "tariromasawi";
const TOKEN = process.env.FEED_TOKEN || process.env.GITHUB_TOKEN || "";
const PREV_PATH = process.env.PREV_FEED ?? "";
const OUT_PATH = process.env.OUT_FEED ?? "feed.json";
const API = "https://api.github.com";
const MAX_EVENTS = 300;
const CONCURRENCY = 5;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
// FEED_TOKEN is a user token that can see private repos. Without it, only public repos are read.
const HAS_USER_TOKEN = Boolean(process.env.FEED_TOKEN);

async function gh(path, { allow404 = false } = {}) {
  const res = await fetch(API + path, {
    headers: {
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "masawi-engine-feed",
      ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}),
    },
  });
  if (allow404 && res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${path}`);
  return res.json();
}

async function listRepos() {
  const repos = [];
  const path = HAS_USER_TOKEN
    ? "/user/repos?visibility=all&affiliation=owner&per_page=100&sort=pushed"
    : `/users/${OWNER}/repos?per_page=100&type=owner&sort=pushed`;
  for (let page = 1; ; page++) {
    const batch = await gh(`${path}&page=${page}`);
    repos.push(...batch.filter((r) => r.owner?.login === OWNER));
    if (batch.length < 100) break;
  }
  return repos;
}

async function readPrevious() {
  if (!PREV_PATH) return null;
  try {
    return JSON.parse(await readFile(PREV_PATH, "utf8"));
  } catch {
    return null;
  }
}

function classify(archived, run) {
  if (archived) return "archived";
  if (!run) return "idle";
  if (run.status !== "completed") return "running";
  if (run.conclusion === "success") return "ok";
  if (["failure", "timed_out", "action_required", "startup_failure"].includes(run.conclusion)) return "fail";
  return "unknown";
}

async function snapshot(r, since, observedAt) {
  const base = `/repos/${OWNER}/${encodeURIComponent(r.name)}`;
  const [commits, runs, release] = await Promise.all([
    gh(`${base}/commits?per_page=100&since=${encodeURIComponent(since)}`),
    gh(`${base}/actions/runs?per_page=1`),
    gh(`${base}/releases/latest`, { allow404: true }),
  ]);
  const run = runs.workflow_runs?.[0] ?? null;
  const last = commits[0] ?? null;
  return {
    name: r.name,
    url: r.html_url,
    description: r.description ?? "",
    language: r.language ?? "",
    archived: Boolean(r.archived),
    stars: r.stargazers_count ?? 0,
    forks: r.forks_count ?? 0,
    openIssues: r.open_issues_count ?? 0,
    pushedAt: r.pushed_at ?? null,
    commits7d: commits.length,
    commits7dCapped: commits.length === 100,
    status: classify(r.archived, run),
    latestRun: run
      ? { name: run.name, status: run.status, conclusion: run.conclusion, url: run.html_url, createdAt: run.created_at }
      : null,
    release: release ? { tag: release.tag_name, url: release.html_url, publishedAt: release.published_at } : null,
    lastCommit: last
      ? {
          sha: last.sha.slice(0, 7),
          message: last.commit.message.split("\n")[0].slice(0, 120),
          date: last.commit.author?.date ?? null,
          url: last.html_url,
        }
      : null,
    observedAt,
  };
}

function event(at, engine, kind, msg) {
  return { at, engine, kind, msg };
}

function diffEvents(prev, next) {
  const at = next.observedAt;
  if (!prev) return [event(at, next.name, "NEW", `engine observed · status ${next.status}`)];
  const out = [];
  if (prev.pushedAt !== next.pushedAt && next.lastCommit) {
    out.push(event(at, next.name, "PUSH", `${next.lastCommit.sha} ${next.lastCommit.message}`));
  }
  if (prev.status !== next.status) {
    out.push(event(at, next.name, "STATUS", `${prev.status} -> ${next.status}`));
  }
  if (next.release && prev.release?.tag !== next.release.tag) {
    out.push(event(at, next.name, "RELEASE", next.release.tag));
  }
  return out;
}

async function mapInChunks(items, size, fn) {
  const results = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  }
  return results;
}

const observedAt = new Date().toISOString();
const since = new Date(Date.now() - WEEK_MS).toISOString();
const prev = await readPrevious();
const prevById = new Map((prev?.engines ?? []).map((e) => [e.name, e]));

const repos = await listRepos();
if (repos.length === 0) throw new Error("No repositories returned; keeping previous feed");

// Private repos: keep names and metrics, drop descriptions, commit messages and run names.
function redactPrivate(repo, e) {
  e.private = Boolean(repo.private);
  if (!e.private) return e;
  return {
    ...e,
    description: "",
    lastCommit: e.lastCommit && { sha: e.lastCommit.sha, message: "(private)", date: e.lastCommit.date, url: null },
    latestRun: e.latestRun && { ...e.latestRun, name: "(private)", url: null },
    url: null,
  };
}

const errors = [];
const newEvents = [];
const engines = await mapInChunks(repos, CONCURRENCY, async (r) => {
  try {
    const next = redactPrivate(r, await snapshot(r, since, observedAt));
    newEvents.push(...diffEvents(prevById.get(r.name), next));
    return next;
  } catch (err) {
    // Never reuse previous numbers for a failed read: report the engine as unreadable instead.
    errors.push({ engine: r.name, message: err.message });
    return redactPrivate(r, {
      name: r.name,
      url: r.html_url,
      description: r.description ?? "",
      language: r.language ?? "",
      archived: Boolean(r.archived),
      stars: r.stargazers_count ?? 0,
      forks: r.forks_count ?? 0,
      openIssues: r.open_issues_count ?? 0,
      pushedAt: r.pushed_at ?? null,
      commits7d: 0,
      commits7dCapped: false,
      status: "unreadable",
      latestRun: null,
      release: null,
      lastCommit: null,
      observedAt,
    });
  }
});

const live = engines.filter(Boolean);
live.sort((a, b) => a.name.localeCompare(b.name));
const count = (s) => live.filter((e) => e.status === s).length;
const sum = (k) => live.reduce((t, e) => t + (Number(e[k]) || 0), 0);

const feed = {
  schema: 1,
  owner: OWNER,
  generatedAt: observedAt,
  refreshMinutes: 10,
  includesPrivate: HAS_USER_TOKEN,
  summary: {
    engines: live.length,
    ok: count("ok"),
    fail: count("fail"),
    running: count("running"),
    idle: count("idle"),
    archived: count("archived"),
    unreadable: count("unreadable"),
    publicRepos: repos.length,
    commits7d: sum("commits7d"),
    stars: sum("stars"),
    forks: sum("forks"),
    openIssues: sum("openIssues"),
  },
  engines: live,
  events: [...newEvents, ...(prev?.events ?? [])].slice(0, MAX_EVENTS),
  errors,
};

await mkdir(dirname(OUT_PATH), { recursive: true });
await writeFile(OUT_PATH, JSON.stringify(feed, null, 2) + "\n", "utf8");
console.log(`engines=${live.length} events+=${newEvents.length} errors=${errors.length}`);
