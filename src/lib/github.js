import { curatedProjects } from "../data/projects";

// Public repositories come from GitHub's public API, which needs no token.
// The curated list comes from /api/projects, which serves what was saved in the
// admin panel (/admin) and falls back to src/data/projects.js.
//
// The curated list holds two kinds of entry, in display order:
//   - full projects (client and private work, or a customised public repo)
//   - { source: "github", repo } placeholders, which position, hide or feature
//     a public repository while its details still come from GitHub
// Public repositories that are not in the list yet are added at the end.
const GITHUB_USER = "TheLunatic1";
const API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`;
const CACHE_KEY = "portfolio:public-repos:v2";
const CACHE_TTL_MS = 30 * 60 * 1000;

const WEB_HINTS = ["react", "reactjs", "nextjs", "mern", "fullstack", "nodejs", "express", "expressjs", "mongodb", "tailwindcss", "typescript"];
const SYSTEMS_HINTS = ["rust", "docker", "devops", "nginx", "cloudflare", "linux", "homelab", "bash", "ssh-client", "tokio", "zerotier"];
const MOBILE_HINTS = ["react-native", "reactnative", "expo", "mobile", "ios", "android"];

const hasAny = (topics, hints) => topics.some((t) => hints.includes(t));

function categorise(repo) {
  const topics = (repo.topics || []).map((t) => t.toLowerCase());
  const categories = ["opensource"];

  if (hasAny(topics, MOBILE_HINTS) || repo.language === "Kotlin") categories.push("mobile");
  if (hasAny(topics, SYSTEMS_HINTS) || ["Rust", "Shell", "Dockerfile", "C++"].includes(repo.language)) {
    categories.push("systems");
  }
  if (hasAny(topics, WEB_HINTS) || ["JavaScript", "TypeScript", "HTML", "CSS"].includes(repo.language)) {
    if (!categories.includes("mobile")) categories.push("web");
  }
  return categories;
}

function normalise(repo) {
  return {
    id: `gh-${repo.name.toLowerCase()}`,
    repo: repo.name,
    name: repo.name.replace(/[-_]/g, " "),
    description: repo.description || "",
    topics: repo.topics || [],
    language: repo.language,
    homepage: repo.homepage || null,
    html_url: repo.html_url,
    image: `https://raw.githubusercontent.com/${GITHUB_USER}/${repo.name}/${repo.default_branch || "main"}/preview.png`,
    private: false,
    featured: false,
    stargazers_count: repo.stargazers_count,
    forks_count: repo.forks_count,
    updated_at: repo.updated_at,
    categories: categorise(repo),
  };
}

function readCache() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY));
    if (cached && Date.now() - cached.savedAt < CACHE_TTL_MS) return cached.repos;
  } catch {
    // Ignore unreadable cache entries and fetch again.
  }
  return null;
}

function writeCache(repos) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), repos }));
  } catch {
    // Storage can be unavailable (private browsing); the cache is optional.
  }
}

// Every public, non-fork repository, most starred first.
export async function fetchPublicRepos() {
  const cached = readCache();
  if (cached) return cached;

  const response = await fetch(API_URL, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`GitHub API responded with ${response.status}`);

  const data = await response.json();
  const repos = data
    // Forks and the profile README repo are noise on a portfolio.
    .filter((repo) => !repo.fork && !repo.archived && repo.name !== GITHUB_USER)
    .map(normalise)
    .sort((a, b) => {
      if (b.stargazers_count !== a.stargazers_count) return b.stargazers_count - a.stargazers_count;
      return new Date(b.updated_at) - new Date(a.updated_at);
    });

  writeCache(repos);
  return repos;
}

async function fetchCuratedProjects() {
  try {
    const response = await fetch("/api/projects", { headers: { Accept: "application/json" } });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.projects)) return data.projects;
    }
  } catch {
    // Fall through to the bundled list.
  }
  return curatedProjects;
}

export const fetchRepos = async () => {
  const [curatedResult, publicResult] = await Promise.allSettled([fetchCuratedProjects(), fetchPublicRepos()]);
  const curatedList = curatedResult.status === "fulfilled" ? curatedResult.value : curatedProjects;
  let publicRepos = [];
  if (publicResult.status === "fulfilled") {
    publicRepos = publicResult.value;
  } else {
    // Rate limited or offline: the curated list still renders on its own.
    console.warn("Could not load public repositories from GitHub:", publicResult.reason);
  }

  const byRepoName = new Map(publicRepos.map((repo) => [repo.repo.toLowerCase(), repo]));
  const listed = [];

  for (const project of curatedList) {
    const key = project.repo ? project.repo.toLowerCase() : null;
    const live = key ? byRepoName.get(key) : null;
    // Anything named in the list is placed (or hidden) here, never auto-added below.
    if (key) byRepoName.delete(key);
    if (project.hidden) continue;

    if (project.source === "github") {
      // A placeholder: all details come from GitHub. Skipped if the repo is gone.
      if (live) listed.push({ ...live, featured: project.featured === true });
      continue;
    }

    const featured = project.featured !== false;
    listed.push(
      live
        ? { ...project, featured, stargazers_count: live.stargazers_count, forks_count: live.forks_count }
        : { ...project, featured }
    );
  }

  // Public repositories the list does not mention yet: shown when they have a description.
  const unlisted = publicRepos.filter((repo) => byRepoName.has(repo.repo.toLowerCase()) && repo.description);
  return [...listed, ...unlisted];
};
