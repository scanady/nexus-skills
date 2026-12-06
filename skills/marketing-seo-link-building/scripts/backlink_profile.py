#!/usr/bin/env python3
"""Profile a backlink or referring-domain export.

Usage:
    python3 backlink_profile.py links.csv --brand "acme|acme crm" --target-terms "cold email,crm software"
    python3 backlink_profile.py latest-links.csv more-sample-links.csv --brand acme   # merged, de-duplicated
    python3 backlink_profile.py ahrefs-backlinks.csv --brand acme --json
    python3 backlink_profile.py --demo

Reads exports from Ahrefs, Semrush, Moz, Majestic, Bing Webmaster Tools, or the
Search Console Links report. Columns are detected by name (see backlink_io.py);
override with --col-* flags and check the result with --show-columns.

Reports referring-domain and link counts, rel mix, anchor classes, top linked
pages, domains with many links, new and lost links by month, and concentration
warnings. It reports what the export contains and names what it cannot show.
It never scores a profile and never labels a link toxic. Vendor authority
columns are summarized as that vendor's own estimate and are not comparable
across vendors. Stdlib only; no network.
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import math
import re
import statistics
import sys
from collections import Counter, defaultdict

import backlink_io as bio

# Concentration thresholds. Working heuristics for triage, not Google rules.
# Each is overridable by the flag shown.
MIN_LINKS_FOR_SHARES = 30       # --min-links: shares on fewer links swing on one row
DOMAIN_SHARE_WARN = 0.10        # --max-domain-share: one domain above this share often means sitewide or template links
MANY_LINKS_PER_DOMAIN = 20      # --many-links: list domains at or above this link count
TOP_PAGE_SHARE_WARN = 0.50      # --max-page-share: more than half the links to one URL means the profile rests on one page
EXACT_MATCH_SHARE_WARN = 0.10   # --max-exact-share: share of anchors equal to a target term
MONTH_SPIKE_FACTOR = 3.0        # --spike-factor: a month at least this many times the median month
MONTH_SPIKE_MIN_LINKS = 20      # --spike-min: and at least this many new links
LOST_SHARE_WARN = 0.30          # --max-lost-share: share of listed links marked lost

GENERIC_ANCHORS = {
    "click here", "here", "read more", "learn more", "more", "website", "web site", "site", "link",
    "this", "this site", "this website", "this page", "this article", "this post", "source", "via",
    "visit", "visit website", "homepage", "home page", "check it out", "see more", "go", "official site",
    "official website", "original", "article", "post", "page", "read", "info", "details",
}
STOPWORDS = {"a", "an", "and", "the", "for", "of", "to", "in", "on", "with", "your", "my", "is", "at", "by"}
_URL_ANCHOR = re.compile(
    r"^(https?://|www\.)\S+$|^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(/\S*)?$", re.I)


# ---------------------------------------------------------------- demo

def demo_csv() -> str:
    """Ahrefs-shaped sample: editorial links, forum and sponsored links, one sitewide footer."""
    hdr = ["Referring page URL", "Target URL", "Anchor", "Domain rating", "Type", "Nofollow", "UGC",
           "Sponsored", "First seen", "Last seen", "Lost"]
    rows = [
        ["https://www.growthdigest.example/posts/email-tools", "https://acme.example/", "Acme", "58", "text", "", "", "", "2026-02-11", "2026-11-20", ""],
        ["https://blog.marketingweekly.example/cold-email", "https://acme.example/blog/cold-email-templates", "cold email templates", "61", "text", "", "", "", "2026-03-04", "2026-11-20", ""],
        ["https://sales-notes.example/tools", "https://acme.example/tools/email-validator", "email templates", "44", "text", "", "", "", "2026-03-19", "2026-11-18", ""],
        ["https://devjournal.example/stack-2026", "https://acme.example/", "acme.example", "52", "text", "", "", "", "2026-04-02", "2026-11-19", ""],
        ["https://news.startupwire.example/funding", "https://acme.example/", "Acme CRM", "66", "text", "", "", "", "2026-05-14", "2026-11-20", ""],
        ["https://www.crmreviews.example/best-crm", "https://acme.example/pricing", "best crm software", "39", "text", "true", "", "true", "2026-05-20", "2026-11-17", ""],
        ["https://forum.smallbiz.example/t/123", "https://acme.example/blog/cold-email-templates", "cold email templates", "71", "text", "true", "true", "", "2026-06-01", "2026-11-12", ""],
        ["https://forum.smallbiz.example/t/456", "https://acme.example/blog/cold-email-templates", "cold email templates", "71", "text", "true", "true", "", "2026-06-03", "2026-11-12", ""],
        ["https://mailstack.example/alternatives", "https://acme.example/", "click here", "33", "text", "true", "", "", "2026-07-08", "2026-11-14", ""],
        ["https://img.designblog.example/post", "https://acme.example/", "", "29", "image", "", "", "", "2026-07-22", "2026-11-14", ""],
        ["https://www.techbrief.example/review", "https://acme.example/pricing", "Acme", "57", "text", "", "", "", "2026-08-12", "2026-10-02", "2026-10-30"],
        ["https://oldblog.example/post", "https://acme.example/blog/cold-email-templates", "cold email templates", "28", "text", "", "", "", "2025-11-02", "2026-01-30", "2026-02-10"],
        ["https://leadgenpros.example/seo-links", "https://acme.example/blog/cold-email-templates", "cold email templates", "12", "text", "", "", "", "2026-09-09", "2026-11-10", ""],
        ["https://leadgenpros.example/more-links", "https://acme.example/", "Acme email software", "12", "text", "", "", "", "2026-09-09", "2026-11-10", ""],
    ]
    for i in range(1, 25):
        rows.append([f"https://partner-network.example/directory/page-{i}", "https://acme.example/", "Acme", "47",
                     "text", "", "", "", f"2026-10-{1 + (i % 9):02d}", "2026-11-20", ""])
    out = io.StringIO()
    w = csv.writer(out)
    w.writerow(hdr)
    w.writerows(rows)
    return out.getvalue()


# ---------------------------------------------------------------- anchors

def _norm_text(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def _term_tokens(terms: list) -> list:
    out = []
    for t in terms:
        norm = _norm_text(t)
        tokens = [w for w in norm.split() if w not in STOPWORDS]
        if tokens:
            out.append((norm, set(tokens), math.ceil(len(tokens) / 2)))
    return out


def classify_anchor(text: str, brand_re, terms: list) -> str:
    """image_or_empty, url, brand, exact, partial, generic, or other (first match wins)."""
    t = text.strip()
    if not t or t.lower() in ("(empty)", "[empty]", "empty"):
        return "image_or_empty"
    if _URL_ANCHOR.match(t):
        return "url"
    if brand_re is not None and brand_re.search(t):
        return "brand"
    norm = _norm_text(t)
    tokens = set(norm.split())
    if any(norm == term_norm for term_norm, _, _ in terms):
        return "exact"
    if any(len(tokens & term_tokens) >= need for _, term_tokens, need in terms):
        return "partial"
    if norm in GENERIC_ANCHORS:
        return "generic"
    return "other"


# ---------------------------------------------------------------- analysis

def merge(exports: list) -> list:
    """Combine files. Link-level rows de-duplicate on (page, target); domain-level keep the larger count."""
    modes = {e.mode for e in exports}
    if len(modes) > 1:
        bio.fail("mixed exports: some list linking pages, others only linking domains. Profile them separately.")
    seen: dict = {}
    for e in exports:
        for l in e.links:
            key = (l.src_url, l.target_url) if e.mode == "link" else l.src_domain
            if key not in seen or (e.mode == "domain" and l.count > seen[key].count):
                seen[key] = l
    return list(seen.values())


def pct(n: float, d: float) -> float:
    return round(100.0 * n / d, 1) if d else 0.0


def month(d) -> str:
    return d.strftime("%Y-%m")


def analyze(links: list, mode: str, has: dict, brand_re, terms: list, top: int, th: dict) -> dict:
    total = sum(l.count for l in links)
    per_domain: Counter = Counter()
    for l in links:
        per_domain[l.src_domain] += l.count
    res: dict = {
        "mode": mode,
        "links": total,
        "referring_domains": len(per_domain),
        "links_per_domain": round(total / len(per_domain), 2),
        "top_domains": [{"domain": d, "links": n, "share_pct": pct(n, total)}
                        for d, n in per_domain.most_common(top)],
    }
    if has["lost"]:
        live = {l.src_domain for l in links if not l.lost}
        lost_links = sum(l.count for l in links if l.lost)
        res["lost"] = {"links": lost_links, "share_pct": pct(lost_links, total),
                       "referring_domains_with_a_live_link": len(live)}

    if has["rel"] and mode == "link":
        mix = Counter(l.rel for l in links)
        res["rel_mix"] = {k: {"links": mix.get(k, 0), "share_pct": pct(mix.get(k, 0), total)}
                          for k in ("follow", "nofollow", "sponsored", "ugc")}

    if has["anchor"] and mode == "link":
        classes = Counter(classify_anchor(l.anchor, brand_re, terms) for l in links)
        res["anchor_classes"] = {k: {"links": n, "share_pct": pct(n, total)} for k, n in classes.most_common()}
        res["top_anchors"] = [{"anchor": a or "(empty)", "links": n}
                              for a, n in Counter(l.anchor.lower() for l in links).most_common(top)]

    if has["target"] and mode == "link":
        pages: Counter = Counter()
        page_domains = defaultdict(set)
        for l in links:
            if l.target_url:
                pages[l.target_url] += 1
                page_domains[l.target_url].add(l.src_domain)
        res["top_pages"] = [{"url": u, "links": n, "referring_domains": len(page_domains[u]),
                             "share_pct": pct(n, total)} for u, n in pages.most_common(top)]

    many = [{"domain": d, "links": n} for d, n in per_domain.most_common() if n >= th["many_links"]]
    res["domains_with_many_links"] = many

    if has["first_seen"] or any(l.lost_date for l in links):
        new_by_month = Counter(month(l.first_seen) for l in links if l.first_seen)
        lost_by_month = Counter(month(l.lost_date) for l in links if l.lost_date)
        res["monthly_unit"] = "links" if mode == "link" else "referring domains"
        res["monthly"] = [{"month": m, "new": new_by_month.get(m, 0), "lost": lost_by_month.get(m, 0)}
                          for m in sorted(set(new_by_month) | set(lost_by_month))]

    metric = _metric_summary(links)
    if metric:
        res["vendor_metric"] = metric
    res["warnings"] = _warnings(res, total, th, bool(terms))
    return res


def _metric_summary(links: list):
    by_domain: dict = {}
    for l in links:
        if l.metric and l.src_domain not in by_domain:
            by_domain[l.src_domain] = l.metric
    vals = []
    for v in by_domain.values():
        try:
            vals.append(float(v.replace(",", "")))
        except ValueError:
            continue
    if not vals:
        return None
    return {"domains_with_value": len(vals), "min": min(vals), "median": statistics.median(vals),
            "max": max(vals),
            "note": "first value seen per domain, as the vendor reports it; a third-party estimate, not a Google signal"}


def _warnings(res: dict, total: int, th: dict, has_terms: bool) -> list:
    w = []

    def add(code, message, value, threshold, constant):
        w.append({"code": code, "message": message, "value": value, "threshold": threshold, "constant": constant})

    if total >= th["min_links"]:
        top = res["top_domains"][0]
        if top["share_pct"] / 100 > th["domain_share"]:
            add("domain_concentration",
                f"{top['domain']} holds {top['share_pct']}% of all links. Usually sitewide, footer, or template links; "
                "judge it as one referring domain.",
                top["share_pct"], round(th["domain_share"] * 100, 1), "DOMAIN_SHARE_WARN")
        pages = res.get("top_pages")
        if pages and pages[0]["share_pct"] / 100 > th["page_share"]:
            add("single_page_dependence",
                f"{pages[0]['url']} receives {pages[0]['share_pct']}% of links; the profile rests on one page.",
                pages[0]["share_pct"], round(th["page_share"] * 100, 1), "TOP_PAGE_SHARE_WARN")
        ac = res.get("anchor_classes")
        if ac and has_terms and ac.get("exact", {}).get("share_pct", 0) / 100 > th["exact_share"]:
            add("exact_match_anchors",
                f"{ac['exact']['share_pct']}% of anchors equal a target term exactly. Check whether those links "
                "were earned or placed.",
                ac["exact"]["share_pct"], round(th["exact_share"] * 100, 1), "EXACT_MATCH_SHARE_WARN")
        lost = res.get("lost")
        if lost and lost["share_pct"] / 100 > th["lost_share"]:
            add("many_lost_links", f"{lost['share_pct']}% of listed links are marked lost; start with reclamation.",
                lost["share_pct"], round(th["lost_share"] * 100, 1), "LOST_SHARE_WARN")
    many = res["domains_with_many_links"]
    if many:
        add("domains_with_many_links",
            f"{len(many)} domain(s) have {th['many_links']}+ links each (largest: {many[0]['domain']}, "
            f"{many[0]['links']}). Count them once when you judge breadth.",
            len(many), th["many_links"], "MANY_LINKS_PER_DOMAIN")
    monthly = res.get("monthly")
    if monthly and len([m for m in monthly if m["new"]]) >= 4:
        med = statistics.median(m["new"] for m in monthly if m["new"])
        spikes = [m for m in monthly
                  if m["new"] >= th["spike_min"] and m["new"] >= th["spike_factor"] * med]
        for m in spikes:
            add("link_spike",
                f"{m['month']}: {m['new']} new {res['monthly_unit']} against a median month of {med:g}. Find what caused it "
                "(campaign, press, sitewide link, or purchased placement).",
                m["new"], round(th["spike_factor"] * med, 1), "MONTH_SPIKE_FACTOR x median, MONTH_SPIKE_MIN_LINKS")
    return w


def not_visible(has: dict, mode: str, brand_re, terms: list) -> list:
    n = []
    if mode == "domain":
        n.append("Linking pages, target pages, and anchors: the export lists domains only.")
    if mode == "link" and not has["target"]:
        n.append("Target pages: no target column; top linked pages not computed.")
    if mode == "link" and not has["anchor"]:
        n.append("Anchor text: no anchor column; anchor classes not computed.")
    if not has["rel"]:
        n.append("Link attributes (follow, nofollow, sponsored, ugc): not in this export. Search Console never "
                 "includes them; do not read the absence as follow.")
    if not has["first_seen"]:
        n.append("First-seen dates: no first-seen column; link velocity by month not computed. A last-seen or "
                 "last-crawled date is not the date a link was created.")
    if not has["lost"]:
        n.append("Lost links: no lost column or date; reclamation candidates cannot be listed from this file.")
    if brand_re is None and has["anchor"]:
        n.append("Brand anchors: no --brand pattern given; brand anchors fall into 'other' or 'partial'.")
    if not terms and has["anchor"]:
        n.append("Exact and partial match anchors: no --target-terms given.")
    n.append("Completeness: every index, Search Console included, holds a sample of the web's links.")
    return n


# ---------------------------------------------------------------- render

def render(res: dict, sources: list, notes: list, th: dict) -> str:
    L = []
    L.append("Backlink profile")
    L.append("=" * 16)
    for s in sources:
        L.append(f"Source: {s['file']}  ({s['vendor_guess']}, {s['level']}-level, {s['rows']} rows)")
        for w in s["warnings"]:
            L.append(f"  note: {w}")
    L.append("")
    L.append(f"Links: {res['links']}   Referring domains: {res['referring_domains']}   "
             f"Links per domain: {res['links_per_domain']}")
    if "lost" in res:
        L.append(f"Lost links: {res['lost']['links']} ({res['lost']['share_pct']}%); referring domains with a live "
                 f"link: {res['lost']['referring_domains_with_a_live_link']}")
    if "rel_mix" in res:
        L.append("")
        L.append("Link attributes")
        for k, v in res["rel_mix"].items():
            L.append(f"  {k:<10}{v['links']:>6}  {v['share_pct']:>5}%")
    if "anchor_classes" in res:
        L.append("")
        L.append("Anchor classes")
        for k, v in res["anchor_classes"].items():
            L.append(f"  {k:<15}{v['links']:>6}  {v['share_pct']:>5}%")
        L.append("  Top anchors: " + "; ".join(f"{a['anchor']} ({a['links']})" for a in res["top_anchors"][:8]))
    if "top_pages" in res:
        L.append("")
        L.append("Top linked pages")
        for p in res["top_pages"]:
            L.append(f"  {p['links']:>5} links  {p['referring_domains']:>4} domains  {p['url']}")
    L.append("")
    L.append("Top referring domains by link count")
    for d in res["top_domains"]:
        L.append(f"  {d['links']:>5}  {d['share_pct']:>5}%  {d['domain']}")
    if "monthly" in res:
        L.append("")
        L.append(f"New and lost {res['monthly_unit']} by month")
        for m in res["monthly"][-24:]:
            L.append(f"  {m['month']}  new {m['new']:>4}  lost {m['lost']:>4}")
    if "vendor_metric" in res:
        v = res["vendor_metric"]
        L.append("")
        L.append(f"Vendor authority metric (third-party estimate; never compare across vendors): "
                 f"{v['domains_with_value']} domains, min {v['min']:g}, median {v['median']:g}, max {v['max']:g}")
    L.append("")
    L.append("Concentration warnings (heuristic thresholds, not Google rules)")
    if res["warnings"]:
        for w in res["warnings"]:
            L.append(f"  [{w['code']}] {w['message']}  (value {w['value']}, threshold {w['threshold']}, "
                     f"constant {w['constant']})")
    else:
        L.append(f"  none at the current thresholds (shares need at least {th['min_links']} links)")
    L.append("")
    L.append("Not visible in this data")
    L.extend(f"  - {n}" for n in notes)
    return "\n".join(L)


# ---------------------------------------------------------------- main

def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="Profile a backlink or referring-domain export (Ahrefs, Semrush, Moz, Majestic, Bing, Search Console).")
    p.add_argument("exports", nargs="*", help="one or more export files; multiple files are merged and de-duplicated")
    p.add_argument("--brand", metavar="REGEX", help="regex that identifies your brand in anchors, case-insensitive")
    p.add_argument("--target-terms", metavar="A,B", help="comma-separated phrases you want to rank for; enables exact and partial anchors")
    p.add_argument("--own-domain", action="append", default=[], metavar="DOMAIN",
                   help="drop rows whose linking domain is this (internal links); repeatable")
    p.add_argument("--top", type=int, default=10, help="rows per ranked list (default 10)")
    p.add_argument("--min-links", type=int, default=MIN_LINKS_FOR_SHARES)
    p.add_argument("--max-domain-share", type=float, default=DOMAIN_SHARE_WARN, metavar="FRACTION")
    p.add_argument("--many-links", type=int, default=MANY_LINKS_PER_DOMAIN, metavar="N")
    p.add_argument("--max-page-share", type=float, default=TOP_PAGE_SHARE_WARN, metavar="FRACTION")
    p.add_argument("--max-exact-share", type=float, default=EXACT_MATCH_SHARE_WARN, metavar="FRACTION")
    p.add_argument("--spike-factor", type=float, default=MONTH_SPIKE_FACTOR)
    p.add_argument("--spike-min", type=int, default=MONTH_SPIKE_MIN_LINKS)
    p.add_argument("--max-lost-share", type=float, default=LOST_SHARE_WARN, metavar="FRACTION")
    p.add_argument("--json", action="store_true", help="machine-readable output")
    p.add_argument("--demo", action="store_true", help="run on built-in Ahrefs-shaped sample data")
    bio.add_column_args(p)
    return p


def main(argv=None) -> int:
    args = build_parser().parse_args(argv)
    if args.demo == bool(args.exports):
        bio.fail("give one or more export files, or --demo")
    try:
        brand_re = re.compile(args.brand, re.I) if args.brand else None
    except re.error as e:
        bio.fail(f"--brand is not a valid regex: {e}")
    brand_arg, terms_arg = args.brand, args.target_terms
    if args.demo:
        brand_re = re.compile(brand_arg or r"acme", re.I)
        terms_arg = terms_arg or "cold email templates,best crm software"
    terms = _term_tokens([t for t in (terms_arg or "").split(",") if t.strip()])
    th = {"min_links": args.min_links, "domain_share": args.max_domain_share, "many_links": args.many_links,
          "page_share": args.max_page_share, "exact_share": args.max_exact_share,
          "spike_factor": args.spike_factor, "spike_min": args.spike_min, "lost_share": args.max_lost_share}
    try:
        overrides = bio.overrides_from(args)
        if args.demo:
            exports = [bio.load_export("(demo: Ahrefs-shaped sample)", demo_csv(), overrides, args.dayfirst, args.suffix)]
        else:
            exports = [bio.read_export(p, overrides, args.dayfirst, args.suffix) for p in args.exports]
    except bio.ExportError as e:
        bio.fail(str(e))
    if args.show_columns:
        for e in exports:
            print("\n".join(bio.mapping_lines(e)), file=sys.stderr)

    mode = exports[0].mode
    links = merge(exports)
    own = {bio.registrable_domain(bio.host_of(d), frozenset(args.suffix)) for d in args.own_domain}
    dropped = 0
    if own:
        kept = [l for l in links if l.src_domain not in own]
        dropped, links = len(links) - len(kept), kept
        if not links:
            bio.fail("every row was dropped by --own-domain")
    has = {k: any(e.has[k] for e in exports) for k in exports[0].has}
    res = analyze(links, mode, has, brand_re, terms, args.top, th)
    sources = [{"file": e.label, "vendor_guess": e.vendor, "level": e.mode, "rows": len(e.links),
                "mapping": e.mapping, "metric_column": e.metric_name or None, "warnings": e.warnings}
               for e in exports]
    notes = not_visible(has, mode, brand_re, terms)
    if dropped:
        notes.append(f"{dropped} row(s) dropped as internal links via --own-domain.")
    if args.json:
        res["sources"] = sources
        res["not_visible"] = notes
        res["thresholds"] = th
        print(json.dumps(res, indent=2, default=str))
    else:
        print(render(res, sources, notes, th))
    return 0


if __name__ == "__main__":
    sys.exit(main())
