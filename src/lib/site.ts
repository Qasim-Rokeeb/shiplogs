/**
 * Public site config.
 *
 * Set NEXT_PUBLIC_GITHUB_REPO_URL to your repo (e.g. https://github.com/you/shiplogs)
 * so the "Fork" / "Clone & Launch" buttons point at the real project.
 */
const rawRepo = process.env.NEXT_PUBLIC_GITHUB_REPO_URL?.trim().replace(/\/+$/, "");

export const GITHUB_REPO_URL = rawRepo || "https://github.com";
export const GITHUB_FORK_URL = rawRepo ? `${rawRepo}/fork` : "https://github.com/new";
