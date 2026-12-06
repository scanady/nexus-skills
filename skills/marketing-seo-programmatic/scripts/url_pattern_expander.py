#!/usr/bin/env python3
"""Expand a URL pattern over a CSV and check the result before any page ships.

Usage:
    python3 url_pattern_expander.py data.csv --pattern '/cocktails/{spirit}/{name}'
    python3 url_pattern_expander.py data.csv --pattern '/recipes/{slug}' --base-url https://example.com --urls-only
    python3 url_pattern_expander.py data.csv --pattern '/cocktails/{spirit}/{name}' --json
    python3 url_pattern_expander.py --demo

Each {variable} is replaced by a slug of the matching CSV column (header match is
case-insensitive): lowercase, ASCII-folded, hyphenated, apostrophes dropped, "&"
read as "and", capped at MAX_SLUG_LEN. Reports:
  empty       a variable is blank, or has no ASCII letters or digits to slug
  duplicate   the same variable values appear on more than one row
  collision   different values that slug to the same URL
  truncated   a slug hit the length cap (can create collisions)
  too_long    the URL path is longer than MAX_URL_LEN
Row numbers match a spreadsheet: the header is row 1.

Exit code: 0 clean, 1 blocking problems found (empty, duplicate, collision,
too_long), 2 bad input. --demo always exits 0: its sample has planted faults.
Stdlib only, no network.
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import re
import sys
import unicodedata
from collections import defaultdict

# Per-variable slug cap. About eight words; long enough to stay readable, short
# enough that two variables plus a folder still fit under MAX_URL_LEN.
MAX_SLUG_LEN = 50
# URL path cap. Same "about 75 characters" guideline the audit skill uses for
# readable URLs. It is a readability rule, not a Google limit.
MAX_URL_LEN = 75

BLOCKING = ("empty", "duplicate", "collision", "too_long")

# Letters NFKD does not decompose into ASCII.
_FOLD = {
    "ß": "ss", "æ": "ae", "œ": "oe", "ø": "o", "đ": "d", "ð": "d",
    "þ": "th", "ł": "l", "ı": "i", "ħ": "h",
}
_FOLD_RE = re.compile("|".join(map(re.escape, _FOLD)))
_VAR_RE = re.compile(r"\{([^{}]*)\}")

DEMO_CSV = """name,spirit
Old Fashioned,Whiskey
Manhattan,Whiskey
Whiskey Sour,Whiskey
Sazerac,Whiskey
Boulevardier,Whiskey
Mint Julep,Whiskey
Daiquiri,Rum
Mojito,Rum
Piña Colada,Rum
Pina Colada,Rum
Dark and Stormy,Rum
Gimlet,Gin
Gin Fizz,Gin
Bee's Knees,Gin
Bees Knees,gin
Negroni,Gin
Classic Negroni,Gin
Negroni Cocktail,Gin
Martini,Gin
Tom Collins,Gin
Margarita,Tequila
Paloma,Tequila
Tequila Sunrise,Tequila
Oaxaca Old Fashioned,Tequila
Moscow Mule,Vodka
London Mule,Gin
Cosmopolitan,Vodka
Espresso Martini,Vodka
Bloody Mary,Vodka
White Russian,Vodka
Sea Breeze,Vodka
Screwdriver,Vodka
Pisco Sour,Pisco
Sidecar,Brandy
Brandy Alexander,Brandy
Jack Rose,
,Brandy
Aperol Spritz,Aperitif
Americano,Aperitif
Old Fashioned,Whiskey
"""
DEMO_PATTERN = "/cocktails/{spirit}/{name}"


class InputError(Exception):
    """Bad arguments or unreadable input; mapped to exit code 2."""


def slugify(value: str, max_len: int = MAX_SLUG_LEN) -> tuple[str, bool]:
    """Return (slug, truncated). Lowercase, ASCII-folded, hyphenated, capped."""
    text = _FOLD_RE.sub(lambda m: _FOLD[m.group(0)], value.strip().lower())
    text = text.replace("&", " and ")
    text = unicodedata.normalize("NFKD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))
    text = text.encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"['`]", "", text)
    slug = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    if len(slug) <= max_len:
        return slug, False
    cut = slug[:max_len]
    boundary = cut.rfind("-")
    # Back off to a word boundary unless that throws away more than half the cap.
    if boundary >= max_len // 2:
        cut = cut[:boundary]
    return cut.strip("-"), True


def parse_pattern(pattern: str) -> list[str]:
    if not pattern.startswith("/"):
        raise InputError("pattern must start with '/', for example '/cocktails/{spirit}/{name}'")
    stripped = _VAR_RE.sub("", pattern)
    if "{" in stripped or "}" in stripped:
        raise InputError("pattern has an unmatched brace")
    names = [n.strip() for n in _VAR_RE.findall(pattern)]
    if not names:
        raise InputError("pattern has no {variable}; every page would get the same URL")
    if any(not n for n in names):
        raise InputError("pattern has an empty {} variable")
    return names


def read_rows(text: str) -> tuple[list[str], list[dict]]:
    if not text.strip():
        raise InputError("CSV is empty")
    try:
        dialect = csv.Sniffer().sniff(text[:4096], delimiters=",;\t|")
    except csv.Error:
        dialect = csv.excel
    reader = csv.DictReader(io.StringIO(text), dialect=dialect)
    if not reader.fieldnames:
        raise InputError("CSV has no header row")
    headers = [h.strip() for h in reader.fieldnames]
    reader.fieldnames = headers
    return headers, list(reader)


def map_columns(variables: list[str], headers: list[str]) -> dict[str, str]:
    by_lower: dict[str, list[str]] = defaultdict(list)
    for h in headers:
        by_lower[h.lower()].append(h)
    mapping = {}
    for var in variables:
        hits = by_lower.get(var.lower(), [])
        if not hits:
            raise InputError(f"pattern variable {{{var}}} matches no CSV column; columns: {', '.join(headers)}")
        if len(hits) > 1:
            raise InputError(f"CSV has more than one column named {var!r} (case-insensitive)")
        mapping[var] = hits[0]
    return mapping


def expand(pattern: str, variables: list[str], mapping: dict[str, str], rows: list[dict],
           max_slug: int, max_url: int) -> list[dict]:
    results = []
    for i, row in enumerate(rows, start=2):
        raw = {v: " ".join((row.get(mapping[v]) or "").split()) for v in variables}
        slugs, flags, notes = {}, [], []
        for v in variables:
            slug, cut = slugify(raw[v], max_slug)
            slugs[v] = slug
            if not raw[v]:
                flags.append("empty")
                notes.append(f"{{{v}}} is blank")
            elif not slug:
                flags.append("empty")
                notes.append(f"{{{v}}} = {raw[v]!r} has no ASCII letters or digits to slug")
            if cut:
                flags.append("truncated")
                notes.append(f"{{{v}}} slug cut to {max_slug} characters")
        url = None
        if "empty" not in flags:
            url = _VAR_RE.sub(lambda m: slugs[m.group(1).strip()], pattern)
            if len(url) > max_url:
                flags.append("too_long")
                notes.append(f"path is {len(url)} characters (limit {max_url})")
        results.append({"row": i, "values": raw, "url": url, "flags": sorted(set(flags)), "notes": notes})
    return results


def find_groups(results: list[dict], variables: list[str]) -> tuple[list[dict], list[dict]]:
    """Tag duplicate and collision rows in place. Return (duplicates, collisions)."""
    by_url: dict[str, list[dict]] = defaultdict(list)
    for r in results:
        if r["url"]:
            by_url[r["url"]].append(r)
    duplicates, collisions = [], []
    for url, group in by_url.items():
        if len(group) < 2:
            continue
        distinct = {tuple(r["values"][v] for v in variables) for r in group}
        kind = "collision" if len(distinct) > 1 else "duplicate"
        for r in group:
            r["flags"] = sorted(set(r["flags"]) | {kind})
            others = [str(o["row"]) for o in group if o is not r]
            r["notes"].append(f"{kind}: same URL as row {', '.join(others)}")
        entry = {
            "type": kind,
            "url": url,
            "rows": [r["row"] for r in group],
            "values": [[r["values"][v] for v in variables] for r in group],
        }
        (collisions if kind == "collision" else duplicates).append(entry)
    return duplicates, collisions


def summarize(results: list[dict], duplicates: list[dict], collisions: list[dict]) -> dict:
    def count(flag: str) -> int:
        return sum(1 for r in results if flag in r["flags"])

    clean = [r for r in results if not r["flags"]]
    return {
        "rows": len(results),
        "clean_urls": len(clean),
        "empty_rows": count("empty"),
        "duplicate_groups": len(duplicates),
        "collision_groups": len(collisions),
        "truncated_slugs": count("truncated"),
        "too_long": count("too_long"),
        "blocking": any(count(f) for f in BLOCKING),
    }


def render_text(report: dict, base_url: str) -> str:
    s, lim = report["summary"], report["limits"]
    out = [
        f"Pattern: {report['pattern']}   variables: {', '.join(report['variables'])}",
        f"Limits: slug <= {lim['max_slug']} chars, path <= {lim['max_url']} chars (readability gates; override with --max-slug / --max-url)",
        "",
        f"Rows {s['rows']} | clean URLs {s['clean_urls']} | empty variable {s['empty_rows']} | "
        f"duplicate groups {s['duplicate_groups']} | collision groups {s['collision_groups']} | "
        f"truncated {s['truncated_slugs']} | over-long {s['too_long']}",
    ]
    if report["collisions"]:
        out += ["", "Collisions (different values, same URL; add a distinguishing variable or merge the rows):"]
        for c in report["collisions"]:
            vals = "; ".join(f"row {r}: {' / '.join(v)}" for r, v in zip(c["rows"], c["values"]))
            out.append(f"  {c['url']}  <-  {vals}")
    if report["duplicates"]:
        out += ["", "Duplicates (same values on several rows; keep one):"]
        for d in report["duplicates"]:
            out.append(f"  {d['url']}  <-  rows {', '.join(map(str, d['rows']))}")
    others = [r for r in report["urls"] if set(r["flags"]) & {"empty", "too_long", "truncated"}]
    if others:
        out += ["", "Empty variables, long URLs, truncated slugs:"]
        for r in others:
            out.append(f"  row {r['row']}: " + "; ".join(n for n in r["notes"] if not n.startswith(("collision", "duplicate"))))
    clean = [r["url"] for r in report["urls"] if not r["flags"]]
    out += ["", f"URLs with no problems ({len(clean)}; rows with any flag are left out until fixed):"]
    out += [f"  {base_url}{u}" for u in clean]
    out += ["", "Exit 1 means at least one blocking problem. Fix the data, then re-run before building pages."]
    return "\n".join(out)


def build_report(text: str, pattern: str, max_slug: int, max_url: int) -> dict:
    variables = parse_pattern(pattern)
    headers, rows = read_rows(text)
    if not rows:
        raise InputError("CSV has a header but no data rows")
    mapping = map_columns(list(dict.fromkeys(variables)), headers)
    results = expand(pattern, list(mapping), mapping, rows, max_slug, max_url)
    duplicates, collisions = find_groups(results, list(mapping))
    return {
        "pattern": pattern,
        "variables": list(mapping),
        "limits": {"max_slug": max_slug, "max_url": max_url},
        "summary": summarize(results, duplicates, collisions),
        "collisions": collisions,
        "duplicates": duplicates,
        "urls": results,
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Expand a URL pattern over a CSV and report slug problems.")
    ap.add_argument("csv", nargs="?", help="CSV file, or '-' for stdin")
    ap.add_argument("--pattern", help="URL pattern such as '/cocktails/{spirit}/{name}'")
    ap.add_argument("--base-url", default="", help="prefix for printed URLs, e.g. https://example.com")
    ap.add_argument("--max-slug", type=int, default=MAX_SLUG_LEN, help=f"slug length cap (default {MAX_SLUG_LEN})")
    ap.add_argument("--max-url", type=int, default=MAX_URL_LEN, help=f"URL path length limit (default {MAX_URL_LEN})")
    ap.add_argument("--urls-only", action="store_true", help="print only the problem-free URLs, one per line")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    ap.add_argument("--demo", action="store_true", help="run on built-in sample data")
    args = ap.parse_args(argv)

    try:
        if args.max_slug < 5 or args.max_url < 10:
            raise InputError("--max-slug must be at least 5 and --max-url at least 10")
        if args.demo:
            text, pattern = DEMO_CSV, args.pattern or DEMO_PATTERN
        else:
            if not args.csv or not args.pattern:
                raise InputError("give a CSV file and --pattern, or use --demo")
            try:
                if args.csv == "-":
                    text = sys.stdin.read()
                else:
                    with open(args.csv, encoding="utf-8-sig", newline="") as f:
                        text = f.read()
            except (OSError, UnicodeDecodeError) as exc:
                raise InputError(f"cannot read {args.csv}: {exc}")
            pattern = args.pattern
        report = build_report(text, pattern, args.max_slug, args.max_url)
    except InputError as exc:
        print(f"[error] {exc}", file=sys.stderr)
        return 2

    base = args.base_url.rstrip("/")
    if args.json:
        for r in report["urls"]:
            r["absolute_url"] = f"{base}{r['url']}" if base and r["url"] else r["url"]
        print(json.dumps(report, indent=2, ensure_ascii=False))
    elif args.urls_only:
        for r in report["urls"]:
            if not r["flags"]:
                print(f"{base}{r['url']}")
    else:
        print(render_text(report, base))
    return 1 if report["summary"]["blocking"] and not args.demo else 0


if __name__ == "__main__":
    sys.exit(main())
