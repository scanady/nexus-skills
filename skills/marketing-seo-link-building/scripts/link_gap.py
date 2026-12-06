#!/usr/bin/env python3
"""List domains that link to your competitors and not to you.

Usage:
    python3 link_gap.py --mine mine.csv --competitor a=rival-a.csv --competitor b=rival-b.csv
    python3 link_gap.py --mine latest.csv --mine sample.csv --competitor rival-a.csv \\
        --competitor rival-b.csv --competitor rival-c.csv --min-competitors 2 --json
    python3 link_gap.py --demo

Each --competitor is PATH or LABEL=PATH. Exports come from Ahrefs, Semrush, Moz,
Majestic, Bing Webmaster Tools, or the Search Console Links report (yours only);
columns are detected by name (see backlink_io.py). Linking hosts are reduced to a
registrable domain with a small built-in suffix list, so blog.example.co.uk and
www.example.co.uk count as one domain. The list is partial and makes no network
call; add a missing suffix with --suffix.

Ranking is by how many competitors a domain links to, then by total links. The
vendor authority column, when a competitor export has one, is shown as the vendor
wrote it. It never affects the ranking and is never mixed across vendors.
A domain missing from your export may still link to you: exports are samples.
Stdlib only.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from collections import Counter

import backlink_io as bio

MIN_COMPETITORS_DEFAULT = 2   # linking to two or more rivals suggests a topical fit, not one editor's habit
TOP_DEFAULT = 50              # rows printed; 0 prints all


def demo_files() -> tuple:
    mine = (
        "Linking page,Target page,Last crawled\n"
        "https://tools-roundup.example/best-email-tools,https://acme.example/,2026-10-02\n"
        "https://forum.smallbiz.example/t/123,https://acme.example/blog/cold-email-templates,2026-11-01\n"
        "https://growthdigest.example/posts/email-tools,https://acme.example/,2026-09-18\n"
    )
    rival_a = (
        "Referring page URL,Target URL,Anchor,Domain rating,Nofollow,First seen,Lost\n"
        "https://blog.example.co.uk/crm-guide,https://rival-a.example/,Rival A,64,,2026-03-02,\n"
        "https://news.startupwire.example/funding,https://rival-a.example/pricing,Rival A pricing,66,,2026-05-14,\n"
        "https://www.crmreviews.example/best-crm,https://rival-a.example/,best crm,39,true,2026-05-20,\n"
        "https://tools-roundup.example/best-email-tools,https://rival-a.example/,Rival A,55,,2026-04-11,\n"
        "https://devforum.example/t/77,https://rival-a.example/,Rival A,31,,2026-06-01,\n"
        "https://www.oldlistings.example/rival-a,https://rival-a.example/,Rival A,22,,2025-12-01,2026-03-15\n"
        "https://rival-a.example/blog/post,https://rival-a.example/,home,70,,2026-01-01,\n"
    )
    rival_b = (
        "Domain,Domain rating,Links to target,First seen\n"
        "www.example.co.uk,64,2,2026-02-20\n"
        "startupwire.example,66,1,2026-07-09\n"
        "tools-roundup.example,55,1,2026-04-30\n"
        "mailbench.example,48,3,2026-08-01\n"
        "rival-c.example,60,4,2026-01-15\n"
    )
    rival_c = (
        "Page ascore,Source title,Source url,Target url,Anchor,Nofollow,Sponsored,Ugc,First seen,Last seen\n"
        "41,Best CRMs,https://crmreviews.example/best-crm,https://rival-c.example/,Rival C,false,false,false,2026-02-02,2026-11-10\n"
        "52,Funding news,https://startupwire.example/funding-2,https://rival-c.example/,Rival C,false,false,false,2026-06-05,2026-11-10\n"
        "35,Email stack,https://mailbench.example/stack,https://rival-c.example/features,rival c crm,false,false,false,2026-08-14,2026-11-09\n"
    )
    return mine, [("rival-a", rival_a), ("rival-b", rival_b), ("rival-c", rival_c)]


def split_spec(spec: str) -> tuple:
    if not os.path.exists(spec) and "=" in spec:
        label, path = spec.split("=", 1)
        return label.strip(), path
    return os.path.splitext(os.path.basename(spec))[0], spec


def own_domain(ex: bio.Export, extra: frozenset) -> str:
    """Most common registrable domain among target URLs; empty when the export has none."""
    counts = Counter(
        bio.registrable_domain(bio.host_of(l.target_url), extra) for l in ex.links if l.target_url)
    return counts.most_common(1)[0][0] if counts else ""


def compute(mine_exports: list, competitors: list, min_competitors: int, own: set, extra: frozenset) -> dict:
    notes: list = []
    mine_domains: dict = {}
    for ex in mine_exports:
        for l in ex.links:
            mine_domains.setdefault(l.src_domain, []).append(l)
    my_own = set(own) or {d for d in (own_domain(ex, extra) for ex in mine_exports) if d}
    if not my_own:
        notes.append("Your own domain could not be inferred (no target column); pass --own-domain so internal "
                     "links are not counted as prospects (inferred).")
    live_mine = {d for d, ls in mine_domains.items() if any(not l.lost for l in ls)}
    reclaim = sorted(d for d in mine_domains if d not in live_mine)

    per_comp: list = []
    comp_own: set = set()
    for label, ex in competitors:
        o = own_domain(ex, extra)
        if o:
            comp_own.add(o)
        domains: dict = {}
        ignored_lost = 0
        for l in ex.links:
            if l.lost:
                ignored_lost += 1
                continue
            d = domains.setdefault(l.src_domain, {"links": 0, "link": l})
            d["links"] += l.count
        if ignored_lost:
            notes.append(f"{label}: {ignored_lost} row(s) marked lost were ignored.")
        if ex.mode == "domain":
            notes.append(f"{label}: domain-level export, so no linking page, target, or anchor is shown for its domains.")
        per_comp.append({"label": label, "export": ex, "own": o, "domains": domains})

    names = Counter(p["export"].metric_name for p in per_comp if p["export"].metric_name)
    metric_name = names.most_common(1)[0][0] if names else ""
    if len({norm for norm in (bio.norm(n) for n in names)}) > 1:
        notes.append("Competitor exports carry different authority columns (" + ", ".join(sorted(names))
                     + f"). Only '{metric_name}' is shown; values from different vendors are never mixed or compared.")

    excluded_own = my_own | comp_own
    rows: dict = {}
    for p in per_comp:
        for d, info in p["domains"].items():
            if d in excluded_own:
                continue
            r = rows.setdefault(d, {"domain": d, "competitors": [], "links": 0, "example": None, "metric": None})
            r["competitors"].append(p["label"])
            r["links"] += info["links"]
            link = info["link"]
            if r["example"] is None and (link.src_url or link.target_url):
                r["example"] = {"source_url": link.src_url, "target_url": link.target_url,
                                "anchor": link.anchor, "competitor": p["label"]}
            if r["metric"] is None and link.metric and p["export"].metric_name == metric_name:
                r["metric"] = {"column": metric_name, "value": link.metric, "competitor": p["label"]}

    any_comp = len(rows)
    already = sum(1 for d in rows if d in live_mine)
    gap = [r for d, r in rows.items() if d not in mine_domains and len(r["competitors"]) >= min_competitors]
    for r in gap:
        r["competitor_count"] = len(r["competitors"])
    gap.sort(key=lambda r: (-r["competitor_count"], -r["links"], r["domain"]))
    notes.append("Search Console and every vendor index hold a sample of links: a domain absent from your export "
                 "may still link to you. Check a prospect's page before treating it as a gap (inferred).")
    return {
        "min_competitors": min_competitors,
        "mine": {"files": [ex.label for ex in mine_exports], "own_domains": sorted(my_own),
                 "linking_domains": len(live_mine), "lost_only_domains": reclaim},
        "competitors": [{"label": p["label"], "file": p["export"].label, "vendor_guess": p["export"].vendor,
                         "level": p["export"].mode, "linking_domains": len(p["domains"]),
                         "inferred_own_domain": p["own"] or None, "metric_column": p["export"].metric_name or None}
                        for p in per_comp],
        "summary": {"domains_linking_to_any_competitor": any_comp,
                    "of_those_already_linking_to_you": already,
                    "gap_domains": len(gap)},
        "metric_column": metric_name or None,
        "gap": gap,
        "notes": notes,
    }


def render(res: dict, top: int) -> str:
    L = ["Link gap", "========"]
    L.append(f"Yours: {res['mine']['linking_domains']} linking domains from {', '.join(res['mine']['files'])}"
             f" (own: {', '.join(res['mine']['own_domains']) or 'unknown'})")
    for c in res["competitors"]:
        L.append(f"  {c['label']}: {c['linking_domains']} linking domains ({c['vendor_guess']}, {c['level']}-level)")
    s = res["summary"]
    L.append("")
    L.append(f"{s['gap_domains']} domain(s) link to at least {res['min_competitors']} competitor(s) and not to you "
             f"({s['domains_linking_to_any_competitor']} link to any competitor; "
             f"{s['of_those_already_linking_to_you']} of those already link to you).")
    gap = res["gap"][:top] if top else res["gap"]
    if gap:
        mname = res["metric_column"] or "metric"
        L.append("")
        L.append(f"{'#':>3}  {'domain':<32} {'rivals':>6} {'links':>5}  {mname[:16]:<16}  linked from (rivals)  example page")
        for i, r in enumerate(gap, 1):
            metric = r["metric"]["value"] if r["metric"] else "-"
            ex = r["example"]["source_url"] if r["example"] and r["example"]["source_url"] else "-"
            L.append(f"{i:>3}  {r['domain']:<32} {r['competitor_count']:>6} {r['links']:>5}  {metric:<16}  "
                     f"{','.join(r['competitors'])}  {ex}")
        if top and len(res["gap"]) > top:
            L.append(f"  ... {len(res['gap']) - top} more (raise --top or use --json)")
    if res["mine"]["lost_only_domains"]:
        L.append("")
        L.append("Domains whose every link to you is marked lost (reclamation, not gap): "
                 + ", ".join(res["mine"]["lost_only_domains"][:15]))
    L.append("")
    L.append("Notes")
    L.extend(f"  - {n}" for n in res["notes"])
    return "\n".join(L)


def main(argv=None) -> int:
    p = argparse.ArgumentParser(
        description="Find domains that link to competitors and not to you, from backlink exports.")
    p.add_argument("--mine", action="append", default=[], metavar="EXPORT",
                   help="your export; repeat to merge (Search Console: Latest links plus More sample links)")
    p.add_argument("--competitor", action="append", default=[], metavar="[LABEL=]EXPORT",
                   help="a competitor export; repeat per competitor")
    p.add_argument("--min-competitors", type=int, default=None, metavar="N",
                   help=f"minimum competitors a domain must link to (default {MIN_COMPETITORS_DEFAULT}, "
                        "or the number of competitors if fewer)")
    p.add_argument("--own-domain", action="append", default=[], metavar="DOMAIN",
                   help="your domain; excluded from prospects (default: inferred from target URLs)")
    p.add_argument("--top", type=int, default=TOP_DEFAULT, help=f"rows to print (default {TOP_DEFAULT}; 0 = all)")
    p.add_argument("--json", action="store_true", help="machine-readable output")
    p.add_argument("--demo", action="store_true", help="run on built-in samples shaped like three vendors' exports")
    bio.add_column_args(p)
    args = p.parse_args(argv)

    if args.demo == bool(args.mine or args.competitor):
        bio.fail("give --mine and at least one --competitor, or --demo")
    if not args.demo and (not args.mine or not args.competitor):
        bio.fail("need --mine and at least one --competitor")
    extra = frozenset(s.lower().lstrip(".") for s in args.suffix)
    overrides = bio.overrides_from(args)
    try:
        if args.demo:
            mine_text, comp_texts = demo_files()
            mine = [bio.load_export("(demo: Search Console-style)", mine_text, overrides, args.dayfirst, args.suffix)]
            competitors = [(label, bio.load_export(f"(demo: {label})", text, overrides, args.dayfirst, args.suffix))
                           for label, text in comp_texts]
        else:
            mine = [bio.read_export(f, overrides, args.dayfirst, args.suffix) for f in args.mine]
            competitors = []
            for spec in args.competitor:
                label, path = split_spec(spec)
                competitors.append((label, bio.read_export(path, overrides, args.dayfirst, args.suffix)))
    except bio.ExportError as e:
        bio.fail(str(e))
    labels = [label for label, _ in competitors]
    if len(set(labels)) != len(labels):
        bio.fail("competitor labels must be unique; use LABEL=PATH")
    if args.show_columns:
        for ex in mine + [e for _, e in competitors]:
            print("\n".join(bio.mapping_lines(ex)), file=sys.stderr)

    minimum = args.min_competitors or min(MIN_COMPETITORS_DEFAULT, len(competitors))
    own = {bio.registrable_domain(bio.host_of(d), extra) for d in args.own_domain}
    res = compute(mine, competitors, minimum, own, extra)
    if args.json:
        print(json.dumps(res, indent=2, default=str))
    else:
        print(render(res, args.top))
    return 0


if __name__ == "__main__":
    sys.exit(main())
