// Single namespace for temporary GitHub repos created by Corso tests.
// Bulk cleanup relies on this prefix being unmistakable — never reuse `corso-`
// (collides with real repos like `corso`, `corso-website`).
export const TEMP_GITHUB_REPO_PREFIX = "corsotmp-";

export function createTempGithubRepoName(category: string): string {
  const rand = Math.random().toString(16).slice(2, 8);
  return `${TEMP_GITHUB_REPO_PREFIX}${category}-${Date.now()}-${rand}`;
}
