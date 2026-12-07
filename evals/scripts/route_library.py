#!/usr/bin/env python3
"""Route every suite's trigger-queries.json against the whole library at once and report where skills collide.

    python3 evals/scripts/route_library.py <workspace> <n> [--model sonnet] [--samples 3] [--jobs 12] [--only a,b]

Each query is owned by the suite it sits in (evals/<skill>/trigger-queries.json) and passes as in `harness.py route`.
<workspace>/iteration-<n>/routing-library.json holds, besides every query and its picks:
    per_skill  pass counts, and the queries that failed
    confusion  owner -> skill that won instead, over should-trigger queries the owner lost, most frequent first
    steals     how often each skill won a should-trigger query owned by another skill
"""
import argparse
from collections import Counter
from pathlib import Path

import harness


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("workspace")
    parser.add_argument("n", type=int, help="iteration number")
    parser.add_argument("--model", default="sonnet")
    parser.add_argument("--samples", type=int, default=3)
    parser.add_argument("--jobs", type=int, default=12)
    parser.add_argument("--only", help="comma-separated suites to route (default: every suite with trigger-queries.json)")
    args = parser.parse_args()

    only = set(args.only.split(",")) if args.only else None
    queries = []
    for path in sorted(harness.EVALS.glob("*/trigger-queries.json")):
        owner = path.parent.name
        if only is None or owner in only:
            queries += [{**q, "owner": owner} for q in harness.load(path)]

    rows, confusion, steals = [], Counter(), Counter()
    for q, got in zip(queries, harness.route_picks(queries, args.model, args.samples, args.jobs)):
        rows.append({**q, "picks": got, "passed": harness.route_passed(q["owner"], q, got)})
        if q["should_trigger"]:
            for pick in got:
                if pick != q["owner"]:
                    confusion[(q["owner"], pick)] += 1
                    if pick not in ("none", "error"):
                        steals[pick] += 1

    per_skill = {}
    for r in rows:
        s = per_skill.setdefault(r["owner"], {"passed": 0, "total": 0, "failed": []})
        s["total"] += 1
        s["passed"] += r["passed"]
        if not r["passed"]:
            s["failed"].append({"query": r["query"], "should_trigger": r["should_trigger"], "picks": r["picks"]})

    summary = {"model": args.model, "samples": args.samples, "skills": len(per_skill),
               "passed": sum(r["passed"] for r in rows), "total": len(rows),
               "errors": sum(r["picks"].count("error") for r in rows)}
    harness.dump(Path(args.workspace) / f"iteration-{args.n}" / "routing-library.json", {
        "summary": summary,
        "per_skill": per_skill,
        "confusion": [{"owner": o, "picked": p, "count": c} for (o, p), c in confusion.most_common()],
        "steals": dict(steals.most_common()),
        "queries": rows,
    })
    print(f"routing: {summary['passed']} of {summary['total']} queries routed as expected across {summary['skills']} skills"
          f" ({summary['errors']} errored samples)")


if __name__ == "__main__":
    main()
