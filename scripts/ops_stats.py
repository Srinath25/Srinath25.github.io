"""Collect live delivery stats for the "Live ops" dashboard into assets/ops.json.

Runs inside the GitHub Pages workflow (uses the job's GITHUB_TOKEN when present),
so the numbers are real: deploys, success rate, build durations, commits.
"""
import json, os, re, statistics, sys, urllib.request
from datetime import datetime, timezone

REPO = os.environ.get("GITHUB_REPOSITORY", "Srinath25/Srinath25.github.io")
OUT = sys.argv[1] if len(sys.argv) > 1 else "assets/ops.json"
TOKEN = os.environ.get("GITHUB_TOKEN")


def api(path):
    req = urllib.request.Request(f"https://api.github.com/repos/{REPO}{path}", headers={
        "Accept": "application/vnd.github+json", "User-Agent": "portfolio-build",
        **({"Authorization": f"Bearer {TOKEN}"} if TOKEN else {}),
    })
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r), r.headers.get("Link", "")


def ts(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


try:
    runs, _ = api("/actions/workflows/deploy.yml/runs?per_page=100&status=completed")
    commits, link = api("/commits?per_page=1")
except Exception as e:  # keep the last good file if the API is unreachable
    print("GitHub API unavailable, keeping existing ops.json:", e)
    sys.exit(0)

done = [r for r in runs["workflow_runs"] if r["conclusion"] in ("success", "failure")]
ok = [r for r in done if r["conclusion"] == "success"]
fail = [r for r in done if r["conclusion"] == "failure"]
dur = lambda r: max(0, int((ts(r["updated_at"]) - ts(r["run_started_at"])).total_seconds()))
now = datetime.now(timezone.utc)
m = re.search(r'page=(\d+)>; rel="last"', link)
first = min((ts(r["run_started_at"]) for r in done), default=now)

stats = {
    "generated": now.isoformat(timespec="seconds"),
    "deploys": len(ok),
    "runs": len(done),
    "success_rate": round(100 * len(ok) / len(done), 1) if done else 100.0,
    "last_deploy": ok[0]["run_started_at"] if ok else None,
    "last_sha": ok[0]["head_sha"][:7] if ok else None,
    "median_duration_s": int(statistics.median([dur(r) for r in ok])) if ok else 0,
    "commits": int(m.group(1)) if m else len(commits),
    "days_without_failure": (now - (ts(fail[0]["updated_at"]) if fail else first)).days,
    "had_failure": bool(fail),
    "recent": [
        {"n": r["run_number"], "ok": r["conclusion"] == "success", "s": dur(r),
         "at": r["run_started_at"], "sha": r["head_sha"][:7], "event": r["event"]}
        for r in reversed(done[:24])
    ],
}
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(stats, f, indent=1)
print(f"ops: {stats['deploys']} deploys, {stats['success_rate']}% success, median {stats['median_duration_s']}s")
