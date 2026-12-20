export async function fetchCity(stats) {
  let budget = 60;
  async function api(path) {
    if (budget <= 2) throw Error("Rate limit");
    let r = await fetch("https://api.github.com/" + path, {
      credentials: "omit",
      signal: AbortSignal.timeout(12000),
    });
    budget = Number(r.headers.get("x-ratelimit-remaining") ?? budget - 1);
    if (r.status === 409 && path.includes("/commits?")) return [];
    if (!r.ok) throw Error("GitHub " + r.status);
    return r.json();
  }
  async function pages(path) {
    let out = [];
    for (let i = 1; ; i++) {
      let batch = await api(
        path + (path.includes("?") ? "&" : "?") + "per_page=100&page=" + i,
      );
      out.push(...batch);
      if (batch.length < 100) return out;
    }
  }
  let data = [],
    next = Object.create(null),
    diff = Object.create(null);
  for (let r of await pages("users/T-J-DEV/repos?type=owner")) {
    let name = r.name,
      path = "repos/T-J-DEV/" + encodeURIComponent(name) + "/",
      e = (next[name] = {
        stars: r.stargazers_count,
        forks: r.forks_count,
        branch: r.default_branch,
      });
    let rows = await pages(path + "commits");
    for (let i of rows) {
      data.push([
        name,
        i.sha,
        i.commit.committer.date,
        i.commit.message.split("\n")[0],
      ]);
      if (stats[i.sha]) diff[i.sha] = stats[i.sha];
    }
    e.branches = await pages(path + "branches");
    e.languages = await api(path + "languages");
    e.issues = await pages(path + "issues?state=all");
    e.releases = await pages(path + "releases");
    try {
      let response = await api(path + "actions/runs?per_page=10");
      e.runs = response.workflow_runs.map(
        ({ name, conclusion, status, id }) => ({
          name,
          conclusion,
          status,
          id,
        }),
      );
      e.failed = e.runs.find((r) => r.conclusion)?.conclusion === "failure";
    } catch {}
  }
  data.sort((a, b) => b[2].localeCompare(a[2]));
  let allowance = Math.min(6, budget - 4);
  for (let [name, sha] of data) {
    if (diff[sha]) continue;
    if (allowance-- <= 0) break;
    try {
      let d = await api(
        "repos/T-J-DEV/" + encodeURIComponent(name) + "/commits/" + sha,
      );
      diff[sha] = [d.stats.additions, d.stats.deletions];
    } catch {
      break;
    }
  }
  return [data, diff, next, new Date().toISOString()];
}
