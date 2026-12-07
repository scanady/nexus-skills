#!/usr/bin/env python3
"""Search GitHub for new AI repositories via the REST API. Free, no auth required.
Optional: set GITHUB_TOKEN env var for higher rate limits (60/hr -> 5000/hr).

Results list repos CREATED inside the window, so stars_per_day (stars / age in
days) is a real velocity. --trending also lists established AI-topic repos that
were PUSHED inside the window; their stars_per_day is null because the search
API does not say when their stars arrived. For true trending, fetch
github.com/trending.

Usage:
    python search_github.py "AI agent framework" --days 30 --limit 25
    python search_github.py "LLM" --days 7 --min-stars 100
    python search_github.py "AI" --days 7 --min-stars 10 --trending
"""

import argparse
import json
import os
import sys
from datetime import datetime, timedelta, timezone
from urllib.request import urlopen, Request
from urllib.parse import urlencode
from urllib.error import URLError


API_BASE = "https://api.github.com"


def _query(q: str, sort: str, limit: int) -> list[dict]:
    params = urlencode({
        "q": q,
        "sort": sort,
        "order": "desc",
        "per_page": min(limit, 100),
    })
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "ai-landscape-brief/1.0",
    }
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = Request(f"{API_BASE}/search/repositories?{params}", headers=headers)
    with urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode()).get("items", [])


def _shape(repo: dict, window_start: datetime) -> dict:
    """Shape one API item. stars_per_day is set only for repos created in the window."""
    stars = repo.get("stargazers_count", 0)
    created_at = repo.get("created_at", "")
    stars_per_day = None
    try:
        created = datetime.fromisoformat(created_at.replace("Z", "+00:00"))
        if created >= window_start:
            days_old = max(1, (datetime.now(timezone.utc) - created).days)
            stars_per_day = round(stars / days_old, 1)
    except (ValueError, TypeError, AttributeError):
        pass
    return {
        "name": repo.get("full_name", ""),
        "description": (repo.get("description") or "")[:300],
        "url": repo.get("html_url", ""),
        "stars": stars,
        "stars_per_day": stars_per_day,
        "forks": repo.get("forks_count", 0),
        "language": repo.get("language", ""),
        "topics": repo.get("topics", []),
        "created_at": created_at,
        "updated_at": repo.get("updated_at", ""),
        "open_issues": repo.get("open_issues_count", 0),
        "license": (repo.get("license") or {}).get("spdx_id", ""),
        "source": "github",
    }


def _window_start(days: int) -> datetime:
    return datetime.now(timezone.utc) - timedelta(days=days)


def search_repos(query: str, days: int = 30, limit: int = 25, min_stars: int = 50) -> list[dict]:
    """Repos created inside the window, most-starred first."""
    start = _window_start(days)
    q = f"{query} created:>{start:%Y-%m-%d} stars:>={min_stars}"
    return [_shape(r, start) for r in _query(q, "stars", limit)]


def search_active_topics(days: int = 30, limit: int = 25, min_stars: int = 100) -> list[dict]:
    """AI-topic repos pushed inside the window, including established ones (no velocity).

    GitHub search rejects OR between qualifiers, so each topic is its own query.
    """
    start = _window_start(days)
    merged: dict[str, dict] = {}
    for topic in ("llm", "artificial-intelligence", "machine-learning"):
        q = f"topic:{topic} pushed:>{start:%Y-%m-%d} stars:>={min_stars}"
        for repo in _query(q, "updated", limit):
            merged.setdefault(repo.get("html_url", ""), _shape(repo, start))
    return list(merged.values())[:limit]


def main():
    parser = argparse.ArgumentParser(description="Search GitHub AI repositories (REST API)")
    parser.add_argument("query", help="Search query")
    parser.add_argument("--days", type=int, default=30, help="Lookback window in days (default: 30)")
    parser.add_argument("--limit", type=int, default=25, help="Max results (default: 25)")
    parser.add_argument("--min-stars", type=int, default=50, help="Minimum star count (default: 50)")
    parser.add_argument(
        "--trending",
        action="store_true",
        help="Also list established AI-topic repos pushed in the window (stars_per_day is null)",
    )
    args = parser.parse_args()

    try:
        results = search_repos(args.query, args.days, args.limit, args.min_stars)
        output = {
            "query": args.query,
            "days": args.days,
            "count": len(results),
            "results": results,
        }

        if args.trending:
            active = search_active_topics(args.days, args.limit, args.min_stars)
            seen = {r["url"] for r in results}
            active = [r for r in active if r["url"] not in seen]
            output["trending_count"] = len(active)
            output["trending"] = active

        json.dump(output, sys.stdout, indent=2)
    except URLError as e:
        json.dump({"error": str(e), "query": args.query}, sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
