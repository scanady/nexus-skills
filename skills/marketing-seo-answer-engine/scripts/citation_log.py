#!/usr/bin/env python3
"""Keep a citation log for AI answers and summarize it without overstating it.

Usage:
    python3 citation_log.py add log.csv --engine ChatGPT --prompt "best crm for freelancers" \\
        --run 1 --cited yes --url https://example.com/crm --position 2 --competitors "rival.com; other.io"
    python3 citation_log.py validate log.csv
    python3 citation_log.py summarize log.csv --min-runs 5 --json
    python3 citation_log.py --demo

One CSV row is one run of one prompt on one engine. Columns:
    date, engine, prompt, run, cited, cited_url, position, competitors_cited, notes
`cited` is yes or no. `run` counts repeats of the same prompt on the same engine
on the same date (1, 2, 3 ...). `competitors_cited` separates names with ";" or ",".

`summarize` gives citation rate per engine and per prompt by month, with counts and a 95%
Wilson interval. It withholds the rate for any cell under --min-runs. Answers vary from run to
run, so a thin cell says little. Stdlib only, Python 3.9+.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import os
import re
import sys
from collections import Counter, defaultdict
from datetime import date

COLUMNS = ["date", "engine", "prompt", "run", "cited", "cited_url", "position", "competitors_cited", "notes"]

# Below this many runs in one cell, one flipped result moves the rate by 20 points or more.
MIN_RUNS = 5
# 95% two-sided normal quantile for the Wilson interval.
Z95 = 1.96

DEMO_SPECS = [
    # (date, engine, prompt, results by run, competitors named in the answers)
    ("2026-10-14", "ChatGPT", "best invoicing software for freelancers", "YNNYN", "rivalbooks.com; ledgerly.io"),
    ("2026-10-14", "ChatGPT", "how do I send a recurring invoice", "NNNNN", "rivalbooks.com"),
    ("2026-10-14", "ChatGPT", "invoice template with late fee clause", "YYNYY", ""),
    ("2026-10-15", "Perplexity", "best invoicing software for freelancers", "NNYNN", "ledgerly.io"),
    ("2026-10-15", "Perplexity", "invoice template with late fee clause", "YNYYN", ""),
    ("2026-11-12", "ChatGPT", "best invoicing software for freelancers", "YYNYN", "rivalbooks.com"),
    ("2026-11-12", "ChatGPT", "how do I send a recurring invoice", "NNYNN", "rivalbooks.com; ledgerly.io"),
    ("2026-11-12", "ChatGPT", "invoice template with late fee clause", "YYYYN", ""),
    ("2026-11-13", "Perplexity", "best invoicing software for freelancers", "YNN", "ledgerly.io"),
    ("2026-11-13", "Google AI Overviews", "how do I send a recurring invoice", "NN", "rivalbooks.com"),
]
DEMO_URL = "https://example.com/guides/invoicing"


# --- rows -------------------------------------------------------------------

def norm_prompt(p: str) -> str:
    return " ".join(p.split()).casefold()


def split_names(s: str) -> list:
    return [n.strip().lower() for n in re.split(r"[;,]", s) if n.strip()]


def check_row(r: dict) -> list:
    """Return error strings for one row (field-level checks only)."""
    errs = []
    try:
        date.fromisoformat(r["date"].strip())
    except ValueError:
        errs.append("date %r is not YYYY-MM-DD" % r["date"])
    if not r["engine"].strip():
        errs.append("engine is empty")
    if not r["prompt"].strip():
        errs.append("prompt is empty")
    if not re.fullmatch(r"[1-9][0-9]*", r["run"].strip()):
        errs.append("run %r must be a whole number from 1" % r["run"])
    cited = r["cited"].strip().lower()
    if cited not in ("yes", "no"):
        errs.append("cited %r must be yes or no" % r["cited"])
    url = r["cited_url"].strip()
    if cited == "yes" and not re.match(r"https?://\S+$", url):
        errs.append("cited is yes but cited_url %r is not an http(s) URL" % r["cited_url"])
    pos = r["position"].strip()
    if pos and not re.fullmatch(r"[1-9][0-9]*", pos):
        errs.append("position %r must be a whole number from 1 or empty" % r["position"])
    return errs


def read_rows(path: str) -> list:
    try:
        with open(path, newline="", encoding="utf-8-sig") as f:
            reader = csv.DictReader(f)
            fields = [(h or "").strip().lower() for h in (reader.fieldnames or [])]
            missing = [c for c in COLUMNS if c not in fields]
            if missing:
                sys.exit("[error] %s is missing columns: %s. Expected: %s" % (path, ", ".join(missing), ", ".join(COLUMNS)))
            reader.fieldnames = fields
            rows = []
            for line, raw in enumerate(reader, 2):
                row = {c: (raw.get(c) or "") for c in COLUMNS}
                row["_line"] = line
                rows.append(row)
            return rows
    except OSError as e:
        sys.exit("[error] cannot read %s: %s" % (path, e))
    except csv.Error as e:
        sys.exit("[error] %s is not valid CSV: %s" % (path, e))


def demo_rows() -> list:
    rows, line = [], 2
    for d, engine, prompt, results, comps in DEMO_SPECS:
        for n, ch in enumerate(results, 1):
            yes = ch == "Y"
            rows.append({"date": d, "engine": engine, "prompt": prompt, "run": str(n),
                         "cited": "yes" if yes else "no", "cited_url": DEMO_URL if yes else "",
                         "position": str((n % 3) + 1) if yes else "", "competitors_cited": comps,
                         "notes": "", "_line": line})
            line += 1
    return rows


# --- validate ---------------------------------------------------------------

def validate(rows: list) -> dict:
    errors, warnings = [], []
    seen = {}
    prompt_forms = defaultdict(set)
    engine_forms = defaultdict(set)
    for r in rows:
        for e in check_row(r):
            errors.append({"line": r["_line"], "message": e})
        if r["cited"].strip().lower() == "no" and r["cited_url"].strip():
            warnings.append({"line": r["_line"], "message": "cited is no but cited_url is set"})
        if r["cited"].strip().lower() == "no" and r["position"].strip():
            warnings.append({"line": r["_line"], "message": "cited is no but position is set"})
        key = (r["date"].strip(), r["engine"].strip().casefold(), norm_prompt(r["prompt"]), r["run"].strip())
        if key in seen:
            errors.append({"line": r["_line"], "message": "duplicate of line %d (same date, engine, prompt, run)" % seen[key]})
        else:
            seen[key] = r["_line"]
        prompt_forms[norm_prompt(r["prompt"])].add(" ".join(r["prompt"].split()))
        engine_forms[r["engine"].strip().casefold()].add(r["engine"].strip())
    for key, forms in prompt_forms.items():
        if len(forms) > 1:
            warnings.append({"line": None, "message": "one prompt is written %d ways: %s. Use identical wording every run." % (
                len(forms), " | ".join(sorted(forms)))})
    for key, forms in engine_forms.items():
        if len(forms) > 1:
            warnings.append({"line": None, "message": "engine name varies in case: %s" % " | ".join(sorted(forms))})
    return {"rows": len(rows), "errors": errors, "warnings": warnings}


# --- summarize --------------------------------------------------------------

def wilson(k: int, n: int):
    """95% Wilson score interval for k successes in n runs."""
    p = k / n
    denom = 1 + Z95 ** 2 / n
    centre = (p + Z95 ** 2 / (2 * n)) / denom
    half = Z95 * math.sqrt(p * (1 - p) / n + Z95 ** 2 / (4 * n ** 2)) / denom
    return max(0.0, centre - half), min(1.0, centre + half)


def cell(label: str, month: str, cited: int, runs: int, min_runs: int) -> dict:
    out = {"label": label, "month": month, "cited": cited, "runs": runs,
           "rate": None, "ci_low": None, "ci_high": None}
    if runs >= min_runs:
        lo, hi = wilson(cited, runs)
        out.update(rate=round(cited / runs, 3), ci_low=round(lo, 3), ci_high=round(hi, 3))
    return out


def summarize(rows: list, min_runs: int) -> dict:
    by_engine, by_prompt = defaultdict(lambda: [0, 0]), defaultdict(lambda: [0, 0])
    engine_label, prompt_label = {}, {}
    competitors = Counter()
    for r in rows:
        month = r["date"].strip()[:7]
        e, p = r["engine"].strip(), " ".join(r["prompt"].split())
        ek, pk = (month, e.casefold()), (month, norm_prompt(p))
        engine_label.setdefault(ek, e)
        prompt_label.setdefault(pk, p)
        hit = 1 if r["cited"].strip().lower() == "yes" else 0
        for table, k in ((by_engine, ek), (by_prompt, pk)):
            table[k][0] += hit
            table[k][1] += 1
        competitors.update(set(split_names(r["competitors_cited"])))
    engines = [cell(engine_label[k], k[0], v[0], v[1], min_runs) for k, v in sorted(by_engine.items(), key=lambda kv: (kv[0][1], kv[0][0]))]
    prompts = [cell(prompt_label[k], k[0], v[0], v[1], min_runs) for k, v in sorted(by_prompt.items(), key=lambda kv: (kv[0][1], kv[0][0]))]
    dates = sorted(r["date"].strip() for r in rows)
    return {
        "runs": len(rows), "first_date": dates[0] if dates else None, "last_date": dates[-1] if dates else None,
        "min_runs": min_runs, "by_engine": engines, "by_prompt": prompts,
        "competitors": [{"name": n, "runs_named": c} for n, c in competitors.most_common()],
    }


def fmt_cell(c: dict) -> str:
    counts = "%d/%d runs" % (c["cited"], c["runs"])
    if c["rate"] is None:
        return "%-12s rate withheld (under the minimum run count)" % counts
    return "%-12s %3d%%  (95%% interval %d%%-%d%%)" % (counts, round(c["rate"] * 100), round(c["ci_low"] * 100), round(c["ci_high"] * 100))


def render(summary: dict, check: dict) -> str:
    out = ["Citation log: %d runs, %s to %s. Minimum runs per cell: %d." % (
        summary["runs"], summary["first_date"], summary["last_date"], summary["min_runs"])]
    if check["warnings"]:
        out.append("Warnings:")
        out += ["  - %s%s" % ("line %d: " % w["line"] if w["line"] else "", w["message"]) for w in check["warnings"]]
    for title, key in (("CITATION RATE BY ENGINE AND MONTH", "by_engine"), ("CITATION RATE BY PROMPT AND MONTH", "by_prompt")):
        out += ["", title, "-" * len(title)]
        group = None
        for c in summary[key]:
            if c["label"] != group:
                group = c["label"]
                out.append(group)
            out.append("  %s  %s" % (c["month"], fmt_cell(c)))
    if summary["competitors"]:
        out += ["", "COMPETITORS NAMED (runs in which each appeared)", "-" * 45]
        out += ["  %-30s %d" % (c["name"], c["runs_named"]) for c in summary["competitors"][:10]]
    out += ["", "A rate is a share of sampled runs, not a share of all AI answers. Compare months only when both cells",
            "show a rate and their intervals do not overlap; confirm over a second cycle."]
    return "\n".join(out)


def render_validation(check: dict) -> str:
    out = ["%d rows checked: %d errors, %d warnings." % (check["rows"], len(check["errors"]), len(check["warnings"]))]
    for kind, items in (("error", check["errors"]), ("warning", check["warnings"])):
        out += ["  %s%s: %s" % (kind, " (line %d)" % i["line"] if i["line"] else "", i["message"]) for i in items]
    return "\n".join(out)


# --- add --------------------------------------------------------------------

def add_row(args) -> None:
    row = {"date": args.date, "engine": args.engine, "prompt": args.prompt, "run": str(args.run),
           "cited": args.cited, "cited_url": args.url or "", "position": str(args.position or ""),
           "competitors_cited": args.competitors or "", "notes": args.notes or ""}
    errs = check_row(row)
    if errs:
        sys.exit("[error] row not added: " + "; ".join(errs))
    exists = os.path.exists(args.file) and os.path.getsize(args.file) > 0
    if exists:
        existing = read_rows(args.file)
        key = (row["date"], row["engine"].strip().casefold(), norm_prompt(row["prompt"]), row["run"])
        for r in existing:
            if (r["date"].strip(), r["engine"].strip().casefold(), norm_prompt(r["prompt"]), r["run"].strip()) == key:
                sys.exit("[error] row not added: line %d already logs this date, engine, prompt, and run" % r["_line"])
    try:
        with open(args.file, "a", newline="", encoding="utf-8") as f:
            if exists:
                with open(args.file, "rb") as rf:
                    rf.seek(-1, os.SEEK_END)
                    if rf.read(1) not in (b"\n", b"\r"):
                        f.write("\r\n")
            w = csv.writer(f)
            if not exists:
                w.writerow(COLUMNS)
            w.writerow([row[c] for c in COLUMNS])
    except OSError as e:
        sys.exit("[error] cannot write %s: %s" % (args.file, e))
    print("Added run %s of %r on %s (%s) to %s" % (row["run"], row["prompt"], row["engine"], row["cited"], args.file))


# --- cli --------------------------------------------------------------------

def load_rows(args) -> list:
    if args.demo:
        return demo_rows()
    if not args.file:
        sys.exit("[error] give a CSV file, or use --demo")
    return read_rows(args.file)


def main() -> None:
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument("--json", action="store_true", default=argparse.SUPPRESS, help="machine-readable output")
    common.add_argument("--demo", action="store_true", default=argparse.SUPPRESS, help="use built-in sample data")

    ap = argparse.ArgumentParser(description="Citation log for AI answers: add runs, validate the CSV, summarize rates.",
                                 parents=[common])
    ap.set_defaults(json=False, demo=False)
    sub = ap.add_subparsers(dest="command")

    a = sub.add_parser("add", help="append one run to the CSV (creates it with a header if new)")
    a.add_argument("file")
    a.add_argument("--date", default=date.today().isoformat(), help="YYYY-MM-DD (default: today)")
    a.add_argument("--engine", required=True)
    a.add_argument("--prompt", required=True)
    a.add_argument("--run", type=int, required=True, help="1, 2, 3 ... for repeats of the same prompt that day")
    a.add_argument("--cited", required=True, choices=["yes", "no"])
    a.add_argument("--url", help="your URL cited, when cited is yes")
    a.add_argument("--position", type=int, help="position of the citation when the engine shows an order")
    a.add_argument("--competitors", help='names or domains cited, separated by ";"')
    a.add_argument("--notes")

    v = sub.add_parser("validate", help="check every row; exit 1 on errors", parents=[common])
    v.add_argument("file", nargs="?")

    s = sub.add_parser("summarize", help="citation rate per engine and per prompt by month", parents=[common])
    s.add_argument("file", nargs="?")
    s.add_argument("--min-runs", type=int, default=MIN_RUNS,
                   help="withhold the rate for cells with fewer runs (default %d)" % MIN_RUNS)

    args = ap.parse_args()

    if args.command == "add":
        return add_row(args)
    command = args.command or "summarize"
    if command == "summarize" and not hasattr(args, "min_runs"):
        args.min_runs = MIN_RUNS
    if not hasattr(args, "file"):
        args.file = None
    if command == "summarize" and args.min_runs < 1:
        ap.error("--min-runs must be at least 1")

    rows = load_rows(args)
    check = validate(rows)
    if command == "validate":
        print(json.dumps(check, indent=2) if args.json else render_validation(check))
        sys.exit(1 if check["errors"] else 0)

    if check["errors"]:
        print(render_validation(check), file=sys.stderr)
        sys.exit("[error] fix the errors above before summarizing")
    if not rows:
        sys.exit("[error] the log has no rows")
    summary = summarize(rows, args.min_runs)
    summary["warnings"] = check["warnings"]
    print(json.dumps(summary, indent=2) if args.json else render(summary, check))


if __name__ == "__main__":
    main()
