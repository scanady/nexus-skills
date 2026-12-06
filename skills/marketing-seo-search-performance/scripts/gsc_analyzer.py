#!/usr/bin/env python3
"""Analyze Search Console (and Bing Webmaster) performance exports.

Usage:
    python3 gsc_analyzer.py --queries Queries.csv --pages Pages.csv --brand "acme|acme\\.com"
    python3 gsc_analyzer.py --queries q.csv --query-pages qp.csv --pages p.csv \\
        --previous-queries q_prev.csv --previous-pages p_prev.csv --previous-query-pages qp_prev.csv
    python3 gsc_analyzer.py --demo
    python3 gsc_analyzer.py --queries Queries.csv --json

Inputs are CSV files. Each needs a query column, a page column, or both, plus
clicks and impressions. CTR and position are optional. Column names are
detected case-insensitively ("Top queries", "Top pages", "Query", "Page", "Url",
"Avg. position" ...); override with --col-*. Handles a UTF-8 or UTF-16 BOM,
comma, semicolon, or tab delimiters, CTR as "5.2%", thousands separators, and
decimal commas in CTR and position columns.

Sections (each names the input it needs and is skipped when it is absent):
    1 totals and brand split       --queries / --pages / --query-pages (+ --brand)
    2 striking distance            --queries (or --query-pages)
    3 CTR gap vs the site's own curve   any current input
    4 cannibalization              --query-pages
    5 movers and decays            any --previous-* with its current input
    6 new and lost queries         --queries and --previous-queries

No benchmark CTR curve is used. Expected CTR comes from the median CTR per
position bucket of the data you supply. Click upside is an inference from that
curve, not a forecast. Python 3.9+, stdlib only, no network.
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import math
import random
import re
import statistics
import sys
from collections import defaultdict
from pathlib import Path

# ---- Thresholds. Every one is a convention, printed in the output, and overridable by flag.

# Below this many impressions, CTR and average position are mostly noise.
IMPRESSION_FLOOR = 100
# Striking distance: bottom of the first results page through the second page.
STRIKING_MIN_POS = 8.0
STRIKING_MAX_POS = 20.0
# Position used to estimate striking-distance upside. A goal to test, not a promise.
TARGET_POS = 5
# A bucket's median CTR is used only when this many rows (at the floor) support it.
MIN_CURVE_ROWS = 10
# One-sided 95% normal quantile: flag a CTR gap only when it exceeds sampling noise.
GAP_Z = 1.645
# A page counts as a contender for a query when it holds this share of the query's impressions.
CANNIBAL_MIN_SHARE = 0.20
# Rows listed per table.
TOP_N = 15
# The Search Console Performance table shows at most this many rows (Google Help, "Troubleshooting data discrepancies").
UI_ROW_CAP = 1000
# Exported CTR is rounded; disagreement beyond this many points of CTR means a wrong column or mixed aggregation.
CTR_TOLERANCE = 0.005

BUCKETS = [str(i) for i in range(1, 11)] + ["11-20"]

SYNONYMS = {
    "query": ["top queries", "queries", "query", "search query", "search queries", "keyword",
              "keywords", "search term", "search terms", "top search queries"],
    "page": ["top pages", "pages", "page", "url", "urls", "landing page", "page url", "address"],
    "clicks": ["clicks", "click", "total clicks"],
    "impressions": ["impressions", "impression", "total impressions"],
    "ctr": ["ctr", "avg. ctr", "avg ctr", "average ctr", "site ctr", "url ctr",
            "click-through rate", "click through rate"],
    "position": ["position", "average position", "avg. position", "avg position",
                 "avg. impression position", "average impression position",
                 "site average position", "url average position", "avg. click position"],
}

ROUTING = {
    "striking": ("marketing-content-seo-article",
                 "Strengthen the page that ranks 8-20 for each query; add internal links to it. "
                 "No clear owning page: marketing-seo-keyword-strategy."),
    "gap": ("marketing-content-seo-article",
            "Rewrite title and meta description for the low-CTR page. Check the live results page "
            "for features that take clicks first."),
    "cannibal": ("marketing-seo-keyword-strategy",
                 "Pick one URL per query, then consolidate or differentiate the other. "
                 "Rewrites go to marketing-content-seo-article."),
    "decay": ("marketing-content-seo-article",
              "Refresh decayed pages. Loss across many templates or after a release or migration: "
              "marketing-seo-audit."),
    "new_lost": ("marketing-seo-keyword-strategy",
                 "Map new demand to a URL. Lost queries on lost pages: marketing-seo-audit."),
    "brand": ("marketing-analytics-campaign-attribution",
              "Brand-query decline is a demand signal, not a ranking fault. Check campaigns and channel mix."),
}

STANDING_NOT_ASSESSED = [
    "Conversions and revenue: these exports carry no outcomes. Join landing pages to GA4 or Plausible "
    "(marketing-analytics-tracking-plan sets up the events).",
    "Anonymized queries: Search Console leaves rare queries out of query rows but keeps them in chart totals, "
    "so query totals run below the chart total.",
    "Device, country, and search appearance splits: not in the supplied files.",
    "Causes: this script scopes where and when. A site-side cause is for marketing-seo-audit.",
]


def die(msg: str) -> None:
    print(f"error: {msg}", file=sys.stderr)
    sys.exit(1)


# ---------------------------------------------------------------- data model

class Agg:
    """Clicks, impressions, and impression-weighted position for one key."""
    __slots__ = ("clicks", "impr", "pw", "pi")

    def __init__(self) -> None:
        self.clicks = 0.0
        self.impr = 0.0
        self.pw = 0.0   # sum(position * impressions)
        self.pi = 0.0   # impressions that carried a position

    def add(self, clicks: float, impr: float, pos) -> None:
        self.clicks += clicks
        self.impr += impr
        if pos is not None:
            self.pw += pos * impr
            self.pi += impr

    @property
    def ctr(self) -> float:
        return self.clicks / self.impr if self.impr else 0.0

    @property
    def pos(self):
        return self.pw / self.pi if self.pi else None


EMPTY = Agg()


class Dataset:
    def __init__(self, path: str, kind: str) -> None:
        self.path = path
        self.kind = kind          # queries | pages | query_pages
        self.rows: dict = {}
        self.file_rows = 0
        self.skipped = 0
        self.blank = 0
        self.notes: list = []
        self.columns: dict = {}


def parse_number(text: str, integer: bool) -> float:
    """Parse a cell. Count columns (integer=True) read a lone separator followed by exactly three
    digits as a thousands separator. Decimal columns read a lone separator as the decimal mark.
    With both separators present, the last one is the decimal mark."""
    s = text.strip().replace("\u00a0", "").replace("\u202f", "").replace(" ", "").replace("'", "")
    s = s.rstrip("%")
    if s in ("-", "~", "\u2014"):
        return 0.0   # Search Console exports "-" and "~" cells as zero
    if re.fullmatch(r"\d+(\.\d+)?[eE][+-]?\d+", s):
        return float(s)
    if not re.fullmatch(r"[0-9.,]+", s):
        raise ValueError(text)
    dots, commas = s.count("."), s.count(",")
    if dots and commas:
        dec = "." if s.rfind(".") > s.rfind(",") else ","
        thou = "," if dec == "." else "."
        if s.count(dec) != 1:
            raise ValueError(text)
        s = s.replace(thou, "").replace(dec, ".")
    elif dots + commas:
        sep = "." if dots else ","
        if dots + commas > 1:
            groups = s.split(sep)
            if not all(len(g) == 3 for g in groups[1:]):
                raise ValueError(text)
            s = "".join(groups)
        else:
            head, _, tail = s.partition(sep)
            if integer:
                if len(tail) == 3 and head:
                    s = head + tail
                elif set(tail) <= {"0"}:
                    s = head + "." + tail
                else:
                    raise ValueError(text)
            else:
                s = (head or "0") + "." + tail
    return float(s)


def read_text(path: str) -> str:
    try:
        raw = Path(path).read_bytes()
    except OSError as e:
        die(f"cannot read {path}: {e.strerror}")
    if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return raw.decode("utf-16")
    try:
        return raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        return raw.decode("cp1252", errors="replace")


def load_dataset(path: str, kind: str, over: dict) -> Dataset:
    text = read_text(path)
    first = next((ln for ln in text.splitlines() if ln.strip()), "")
    if not first:
        die(f"{path}: file is empty")
    delim = max(",;\t", key=first.count)
    if first.count(delim) == 0:
        die(f"{path}: header row has no comma, semicolon, or tab delimiter")
    rows = [r for r in csv.reader(io.StringIO(text), delimiter=delim) if any(c.strip() for c in r)]
    header = [h.strip() for h in rows[0]]
    heads = [h.lower() for h in header]
    body = rows[1:]

    def pick(field: str):
        want = over.get(field)
        if want and want.lower() in heads:
            return heads.index(want.lower())
        for syn in SYNONYMS[field]:
            if syn in heads:
                return heads.index(syn)
        return None

    idx = {f: pick(f) for f in SYNONYMS}
    need = {"queries": ["query"], "pages": ["page"], "query_pages": ["query", "page"]}[kind]
    for f in need + ["clicks", "impressions"]:
        if idx[f] is None:
            die(f"{path}: no {f} column found. Columns present: {header}. Use --col-{f} to name it.")
    if kind == "queries" and idx["page"] is not None:
        die(f"{path}: has query and page columns. Pass it as --query-pages (or --previous-query-pages).")
    if kind == "pages" and idx["query"] is not None:
        die(f"{path}: has query and page columns. Pass it as --query-pages (or --previous-query-pages).")

    ds = Dataset(path, kind)
    ds.columns = {f: header[i] for f, i in idx.items() if i is not None}
    ds.file_rows = len(body)

    ictr = idx["ctr"]
    ctr_scale = 1.0
    if ictr is not None:
        cells = [r[ictr] for r in body if len(r) > ictr and r[ictr].strip()]
        if not any("%" in c for c in cells):
            try:
                if max(parse_number(c, False) for c in cells) <= 1.0:
                    ctr_scale = 1.0
                else:
                    ctr_scale = 0.01
            except ValueError:
                ctr_scale = 0.01
        else:
            ctr_scale = 0.01
    ctr_checked = ctr_off = 0
    keyed = 0

    for n, r in enumerate(body, start=2):
        try:
            clicks = parse_number(r[idx["clicks"]], True)
            impr = parse_number(r[idx["impressions"]], True)
            pos = None
            ip = idx["position"]
            if ip is not None and len(r) > ip and r[ip].strip():
                pos = parse_number(r[ip], False)
                if pos <= 0:
                    pos = None   # "-" or "~" in the UI exports as zero: no position
        except (ValueError, IndexError):
            ds.skipped += 1
            continue
        if clicks < 0 or impr <= 0 or clicks > impr:
            ds.skipped += 1
            continue
        parts = []
        if "query" in need:
            q = r[idx["query"]].strip().lower()
            if not q:
                ds.blank += 1
                continue
            parts.append(q)
        if "page" in need:
            pg = r[idx["page"]].strip()
            if not pg:
                ds.skipped += 1
                continue
            parts.append(pg)
        key = parts[0] if len(parts) == 1 else tuple(parts)
        if ictr is not None and len(r) > ictr and r[ictr].strip():
            try:
                ctr_checked += 1
                if abs(parse_number(r[ictr], False) * ctr_scale - clicks / impr) > CTR_TOLERANCE:
                    ctr_off += 1
            except ValueError:
                ctr_checked -= 1
        ds.rows.setdefault(key, Agg()).add(clicks, impr, pos)
        keyed += 1

    if not ds.rows:
        die(f"{path}: no usable rows ({ds.skipped} unreadable). Check the column names and number formats.")
    if ds.skipped > len(body) * 0.5:
        die(f"{path}: {ds.skipped} of {len(body)} rows unreadable; check the file format.")
    if ds.skipped:
        ds.notes.append(f"{ds.skipped} unreadable or invalid rows skipped")
    if ds.blank:
        ds.notes.append(f"{ds.blank} rows with a blank query skipped (anonymized queries export as blank)")
    if ctr_checked and ctr_off > 0.05 * ctr_checked:
        ds.notes.append(f"CTR column disagrees with clicks/impressions on {ctr_off} of {ctr_checked} rows; "
                        "CTR is recomputed from clicks and impressions. Check the column mapping.")
    if keyed == UI_ROW_CAP:
        ds.notes.append(f"exactly {UI_ROW_CAP:,} rows: matches the Search Console table cap, "
                        "so the long tail is missing")
    if ds.columns.get("position") is None:
        ds.notes.append("no position column: position-based sections skip rows of this input")
    return ds


# ---------------------------------------------------------------- analysis helpers

def total(aggs) -> Agg:
    t = Agg()
    for a in aggs:
        t.clicks += a.clicks
        t.impr += a.impr
        t.pw += a.pw
        t.pi += a.pi
    return t


def summary(a: Agg) -> dict:
    return {"clicks": a.clicks, "impressions": a.impr, "ctr": a.ctr, "position": a.pos}


def change(cur: float, prev: float):
    return None if not prev else (cur - prev) / prev


def qpart(key) -> str:
    return key[0] if isinstance(key, tuple) else key


def key_fields(key) -> dict:
    if isinstance(key, tuple):
        return {"query": key[0], "page": key[1]}
    return {"key": key}


def bucket(pos: float):
    p = max(1, int(pos + 0.5))
    if p <= 10:
        return str(p)
    return "11-20" if p <= 20 else None


def build_curve(rows: dict, floor: int, min_rows: int, skip=None) -> dict:
    by = {b: [] for b in BUCKETS}
    for k, a in rows.items():
        if skip and skip(k):
            continue
        if a.impr >= floor and a.pos is not None:
            b = bucket(a.pos)
            if b:
                by[b].append(a.ctr)
    return {b: {"rows": len(v), "median_ctr": statistics.median(v) if len(v) >= min_rows else None}
            for b, v in by.items()}


def striking_rows(src: dict, curve: dict, cfg: dict, skip, top_page) -> dict:
    target = curve.get(bucket(cfg["target_pos"]), {}).get("median_ctr")
    out, excluded = [], 0
    for k, a in src.items():
        if a.pos is None or a.impr < cfg["floor"] or not (cfg["sd_min"] <= a.pos <= cfg["sd_max"]):
            continue
        if skip(k):
            excluded += 1
            continue
        upside = max(0.0, target * a.impr - a.clicks) if target is not None else None
        row = {**key_fields(k), **summary(a), "upside_clicks": upside}
        if top_page and not isinstance(k, tuple) and k in top_page:
            row["top_page"] = top_page[k]
        out.append(row)
    out.sort(key=lambda r: (r["upside_clicks"] is None, -(r["upside_clicks"] or 0), -r["impressions"]))
    return {"rows": out, "brand_excluded": excluded, "target_ctr": target}


def ctr_gaps(src: dict, curve: dict, cfg: dict, skip, top_page=None) -> list:
    out = []
    for k, a in src.items():
        if a.pos is None or a.impr < cfg["floor"] or skip(k):
            continue
        b = bucket(a.pos)
        med = curve.get(b, {}).get("median_ctr") if b else None
        if med is None or not 0 < med < 1:
            continue
        expected = med * a.impr
        z = (expected - a.clicks) / math.sqrt(a.impr * med * (1 - med))
        if z >= cfg["gap_z"]:
            row = {**key_fields(k), **summary(a), "bucket": b, "curve_ctr": med,
                   "upside_clicks": expected - a.clicks, "z": z}
            if top_page and k in top_page:
                row["top_page"] = top_page[k]
            out.append(row)
    out.sort(key=lambda r: -r["upside_clicks"])
    return out


def cannibalization(qp: dict, cfg: dict, skip) -> dict:
    by_q = defaultdict(list)
    for (q, page), a in qp.items():
        by_q[q].append((page, a))
    out, excluded = [], 0
    for q, items in by_q.items():
        tot = total(a for _, a in items)
        if tot.impr < cfg["floor"]:
            continue
        if skip(q):
            excluded += 1
            continue
        pages = [(p, a, a.impr / tot.impr) for p, a in items if a.impr / tot.impr >= cfg["cannibal_share"]]
        if len(pages) < 2:
            continue
        pages.sort(key=lambda t: -t[1].impr)
        out.append({"query": q, "impressions": tot.impr, "clicks": tot.clicks,
                    "pages": [{"page": p, "share": s, **summary(a)} for p, a, s in pages]})
    out.sort(key=lambda r: -r["impressions"])
    return {"rows": out, "brand_excluded": excluded}


def compare(cur: dict, prev: dict, floor: int, top: int, is_brand=None) -> dict:
    recs = []
    for k in set(cur) | set(prev):
        c, p = cur.get(k, EMPTY), prev.get(k, EMPTY)
        if max(c.impr, p.impr) < floor:
            continue
        status = "new" if not p.impr else "lost" if not c.impr else "both"
        d = c.clicks - p.clicks
        rec = {**key_fields(k), "status": status, "brand": bool(is_brand and is_brand(k)),
               "clicks_prev": p.clicks, "clicks_cur": c.clicks, "delta_clicks": d,
               "change_clicks": change(c.clicks, p.clicks),
               "impressions_prev": p.impr, "impressions_cur": c.impr,
               "change_impressions": change(c.impr, p.impr),
               "position_prev": p.pos, "position_cur": c.pos,
               "delta_position": (c.pos - p.pos) if c.pos is not None and p.pos is not None else None,
               "ctr_prev": p.ctr, "ctr_cur": c.ctr, "driver": status}
        if status == "both":
            # Exact split: delta clicks = (impressions change at previous CTR) + (CTR change at current impressions).
            imp_eff = (c.impr - p.impr) * p.ctr
            ctr_eff = c.impr * (c.ctr - p.ctr)
            rec["impressions_effect"], rec["ctr_effect"] = imp_eff, ctr_eff
            rec["driver"] = "impressions" if abs(imp_eff) >= abs(ctr_eff) else "ctr"
        recs.append(rec)
    losers = sorted((r for r in recs if r["delta_clicks"] < 0), key=lambda r: r["delta_clicks"])
    gainers = sorted((r for r in recs if r["delta_clicks"] > 0), key=lambda r: -r["delta_clicks"])
    loss = sum(r["delta_clicks"] for r in losers)
    gain = sum(r["delta_clicks"] for r in gainers)
    top_loss = sum(r["delta_clicks"] for r in losers[:top])
    return {"decays": losers[:top], "gains": gainers[:top], "decay_count": len(losers),
            "gain_count": len(gainers), "loss_total": loss, "gain_total": gain,
            "top_decay_share": (top_loss / loss) if loss else None}


def page_loss_queries(decay_pages: list, qp_cur: dict, qp_prev: dict, n: int = 3) -> dict:
    wanted = {r["key"] for r in decay_pages}
    by_page = defaultdict(list)
    for k in set(qp_cur) | set(qp_prev):
        if k[1] in wanted:
            by_page[k[1]].append(k)
    out = {}
    for page, keys in by_page.items():
        deltas = sorted(((qp_cur.get(k, EMPTY).clicks - qp_prev.get(k, EMPTY).clicks, k[0]) for k in keys))
        out[page] = [{"query": q, "delta_clicks": d} for d, q in deltas[:n] if d < 0]
    return out


# ---------------------------------------------------------------- analysis

def analyze(data: dict, brand_re, cfg: dict) -> dict:
    q, p, qp = data.get("queries"), data.get("pages"), data.get("query_pages")
    pq, pp, pqp = data.get("previous_queries"), data.get("previous_pages"), data.get("previous_query_pages")
    top = cfg["top"]
    is_brand = (lambda k: bool(brand_re.search(qpart(k)))) if brand_re else (lambda k: False)
    skip_brand = is_brand if brand_re else None
    res: dict = {"sections": {}, "not_assessed": []}

    def skipped(sec: str, needs: str, why: str = "") -> dict:
        res["not_assessed"].append(f"{sec}: needs {needs}" + (f" ({why})" if why else ""))
        return {"status": "skipped", "needs": needs, "reason": f"skipped: needs {needs}" + (f" ({why})" if why else "")}

    # 1. totals and brand split
    sec = {"status": "ok", "needs": "--queries, --pages, or --query-pages", "inputs": {}}
    for name, cur, prev in (("queries", q, pq), ("pages", p, pp), ("query_pages", qp, pqp)):
        if cur:
            t = total(cur.rows.values())
            entry = {"current": summary(t)}
            if prev:
                pt = total(prev.rows.values())
                entry["previous"] = summary(pt)
                entry["change_clicks"] = change(t.clicks, pt.clicks)
                entry["change_impressions"] = change(t.impr, pt.impr)
            sec["inputs"][name] = entry
    res["sections"]["totals"] = sec if sec["inputs"] else skipped("Totals", "--queries, --pages, or --query-pages")
    if q and brand_re:
        def split(ds):
            b = total(a for k, a in ds.rows.items() if is_brand(k))
            n = total(a for k, a in ds.rows.items() if not is_brand(k))
            return {"brand": summary(b), "non_brand": summary(n),
                    "brand_click_share": b.clicks / (b.clicks + n.clicks) if b.clicks + n.clicks else None}
        sec["brand_split"] = {"status": "ok", "needs": "--queries and --brand", "current": split(q)}
        if pq:
            sec["brand_split"]["previous"] = split(pq)
            for part in ("brand", "non_brand"):
                sec["brand_split"][f"change_{part}_clicks"] = change(
                    sec["brand_split"]["current"][part]["clicks"], sec["brand_split"]["previous"][part]["clicks"])
    elif sec["inputs"]:
        sec["brand_split"] = skipped("Brand split", "--queries and --brand")

    # curves (built once; brand queries are left out because their CTR is not a measure of ranking appeal)
    qsrc = q or qp
    curves = {}
    if q:
        curves["queries"] = build_curve(q.rows, cfg["floor"], cfg["min_curve_rows"], skip_brand)
    if p:
        curves["pages"] = build_curve(p.rows, cfg["floor"], cfg["min_curve_rows"])
    if qp:
        curves["query_pages"] = build_curve(qp.rows, cfg["floor"], cfg["min_curve_rows"], skip_brand)
    res["curves"] = curves

    # 2. striking distance
    top_page = {}
    if q and qp:
        best = {}
        for (qq, pg), a in qp.rows.items():
            if qq not in best or a.impr > best[qq][1]:
                best[qq] = (pg, a.impr)
        top_page = {k: v[0] for k, v in best.items()}
    if qsrc:
        level = "queries" if q else "query_pages"
        sd = striking_rows(qsrc.rows, curves[level], cfg, is_brand, top_page)
        res["sections"]["striking"] = {"status": "ok", "needs": "--queries (or --query-pages)", "level": level, **sd}
    else:
        res["sections"]["striking"] = skipped("Striking distance", "--queries (or --query-pages)")

    # 3. CTR gap
    # query+page rows repeat the query level, so they get their own gap table only when no queries file is given
    gap = {"status": "ok", "needs": "--queries, --pages, or --query-pages", "levels": {}}
    for name, ds in (("queries", q), ("pages", p), ("query_pages", None if q else qp)):
        if ds:
            gap["levels"][name] = ctr_gaps(ds.rows, curves[name], cfg, is_brand if name != "pages" else (lambda k: False),
                                           top_page if name == "queries" else None)
    res["sections"]["ctr_gap"] = gap if gap["levels"] else skipped("CTR gap", "--queries, --pages, or --query-pages")

    # 4. cannibalization
    res["sections"]["cannibalization"] = (
        {"status": "ok", "needs": "--query-pages", **cannibalization(qp.rows, cfg, is_brand)}
        if qp else skipped("Cannibalization", "--query-pages"))

    # 5. movers and decays
    mv = {"status": "ok", "needs": "--previous-queries, --previous-pages, or --previous-query-pages", "levels": {}}
    for name, cur, prev in (("queries", q, pq), ("pages", p, pp), ("query_pages", None if pq else qp, pqp)):
        if cur and prev:
            mv["levels"][name] = compare(cur.rows, prev.rows, cfg["floor"], top, is_brand if name != "pages" else None)
    if "pages" in mv["levels"] and qp and pqp:
        mv["page_loss_queries"] = page_loss_queries(mv["levels"]["pages"]["decays"], qp.rows, pqp.rows)
    res["sections"]["movers"] = mv if mv["levels"] else skipped(
        "Movers and decays", "--previous-queries, --previous-pages, or --previous-query-pages with its current file")

    # 6. new and lost queries
    if q and pq:
        new = [(k, a) for k, a in q.rows.items() if k not in pq.rows and a.impr >= cfg["floor"]]
        lost = [(k, a) for k, a in pq.rows.items() if k not in q.rows and a.impr >= cfg["floor"]]
        order = lambda t: (-t[1].clicks, -t[1].impr)
        new.sort(key=order)
        lost.sort(key=order)
        fmt = lambda lst: [{"query": k, "brand": is_brand(k), **summary(a)} for k, a in lst[:top]]
        res["sections"]["new_lost"] = {
            "status": "ok", "needs": "--queries and --previous-queries",
            "new_count": len(new), "lost_count": len(lost), "new": fmt(new), "lost": fmt(lost),
            "truncation_risk": any(UI_ROW_CAP == len(d.rows) for d in (q, pq))}
    else:
        res["sections"]["new_lost"] = skipped("New and lost queries", "--queries and --previous-queries")

    res["opportunities"] = rank_opportunities(res, top)
    res["findings"] = build_findings(res, cfg)
    res["not_assessed"] += STANDING_NOT_ASSESSED
    return res


def rank_opportunities(res: dict, top: int) -> list:
    items = []
    sd = res["sections"]["striking"]
    if sd["status"] == "ok":
        for r in sd["rows"]:
            if r["upside_clicks"]:
                items.append({"type": "striking distance", "item": r.get("key") or f'{r["query"]}', **r,
                              "action": "striking"})
    gap = res["sections"]["ctr_gap"]
    if gap["status"] == "ok":
        for level, rows in gap["levels"].items():
            for r in rows:
                name = r.get("key") or f'{r["query"]} -> {r["page"]}'
                items.append({"type": f"CTR gap ({level.replace('_', '+')})", "item": name, **r, "action": "gap"})
    items.sort(key=lambda r: -r["upside_clicks"])
    return items[:top]


def short(key: str, width: int = 54) -> str:
    key = re.sub(r"^https?://[^/]+", "", key) or "/"
    return key if len(key) <= width else key[: width - 1] + "~"


def show(item: dict) -> str:
    if "key" in item:
        return item["key"]
    return f'{item["query"]} -> {item["page"]}'


def n0(x: float) -> str:
    return f"{x:,.0f}"


def pct(x) -> str:
    return "n/a" if x is None else f"{x * 100:.1f}%"


def pos(x) -> str:
    return "n/a" if x is None else f"{x:.1f}"


def signed(x: float) -> str:
    return f"{x:+,.0f}"


def rel(x) -> str:
    return "new" if x is None else f"{x * 100:+.0f}%"


def build_findings(res: dict, cfg: dict) -> list:
    out = []
    tot = res["sections"]["totals"]
    if tot["status"] == "ok":
        name = next(iter(tot["inputs"]))
        e = tot["inputs"][name]
        c = e["current"]
        line = (f"verified: {n0(c['clicks'])} clicks, {n0(c['impressions'])} impressions, CTR {pct(c['ctr'])}, "
                f"average position {pos(c['position'])} ({name.replace('_', '-')} file)")
        if "previous" in e:
            line += f"; clicks {rel(e['change_clicks'])} and impressions {rel(e['change_impressions'])} vs the previous period"
        bs = tot.get("brand_split", {})
        if bs.get("status") == "ok":
            line += f"; brand queries are {pct(bs['current']['brand_click_share'])} of clicks"
            if "change_non_brand_clicks" in bs:
                line += f", non-brand clicks {rel(bs['change_non_brand_clicks'])}, brand clicks {rel(bs['change_brand_clicks'])}"
        out.append(line)
    mv = res["sections"]["movers"]
    if mv["status"] == "ok":
        lvl = "pages" if "pages" in mv["levels"] else next(iter(mv["levels"]))
        m = mv["levels"][lvl]
        if m["decays"]:
            d = m["decays"][0]
            drv = {"impressions": "impressions-led", "ctr": "CTR-led", "lost": "dropped out of results"}.get(d["driver"], d["driver"])
            line = (f"verified: biggest {lvl.replace('_', '+')} decay is {short(show(d), 60)} at {signed(d['delta_clicks'])} clicks "
                    f"({drv}")
            if d["delta_position"] is not None:
                line += f", position {pos(d['position_prev'])} to {pos(d['position_cur'])}"
            line += f"); {m['decay_count']} rows lost clicks in total {signed(m['loss_total'])}"
            if m["top_decay_share"] is not None:
                line += f", the top {len(m['decays'])} carry {m['top_decay_share'] * 100:.0f}% of that loss"
            out.append(line)
    sd = res["sections"]["striking"]
    if sd["status"] == "ok" and sd["rows"]:
        up = sum(r["upside_clicks"] or 0 for r in sd["rows"])
        line = (f"verified: {len(sd['rows'])} {'non-brand ' if cfg['brand'] else ''}"
                f"queries sit at position {cfg['sd_min']:g}-{cfg['sd_max']:g} with at least {cfg['floor']} impressions")
        if sd["target_ctr"] is not None:
            line += f"; reaching position {cfg['target_pos']:g} is worth about {n0(up)} clicks at the site's own CTR there (inferred)"
        out.append(line)
    gap = res["sections"]["ctr_gap"]
    if gap["status"] == "ok":
        best = None
        for lvl, rows in gap["levels"].items():
            if rows and (best is None or rows[0]["upside_clicks"] > best[1]["upside_clicks"]):
                best = (lvl, rows[0])
        if best:
            lvl, r = best
            out.append(f"inferred: {short(show(r), 60)} ({lvl.replace('_', '+')}) has CTR {pct(r['ctr'])} at position "
                       f"{pos(r['position'])}, against the site's median {pct(r['curve_ctr'])} for that position; "
                       f"about {n0(r['upside_clicks'])} clicks below the curve")
    can = res["sections"]["cannibalization"]
    if can["status"] == "ok" and can["rows"]:
        r = can["rows"][0]
        n_can = len(can["rows"])
        out.append(f"verified: {n_can} {'query splits' if n_can == 1 else 'queries split'} impressions across 2 or more pages; "
                   f"largest is \"{r['query']}\" ({n0(r['impressions'])} impressions over {len(r['pages'])} pages)")
    return out[:5]


# ---------------------------------------------------------------- output

NUMERIC_CELL = re.compile(r"^([+-]?[\d.,]+%?|n/a|new|not used.*)?$")


def table(headers: list, rows: list) -> list:
    widths = [max(len(str(c)) for c in col) for col in zip(headers, *rows)] if rows else [len(h) for h in headers]
    left = [i == 0 or bool(rows) and not NUMERIC_CELL.match(str(rows[0][i])) for i in range(len(headers))]
    line = lambda r: "  " + "  ".join(str(c).ljust(w) if lf else str(c).rjust(w) for c, w, lf in zip(r, widths, left))
    return [line(headers)] + [line(r) for r in rows]


def render(res: dict, data: dict, cfg: dict) -> str:
    L = []
    S = res["sections"]
    L.append("SEARCH PERFORMANCE ANALYSIS")
    for k, ds in data.items():
        L.append(f"  {k.replace('_', '-')}: {len(ds.rows):,} rows from {Path(ds.path).name if ds.path != 'demo' else 'built-in demo data'}")
        for n in ds.notes:
            L.append(f"    note: {n}")
    L.append(f"  thresholds: impression floor {cfg['floor']}, striking distance {cfg['sd_min']:g}-{cfg['sd_max']:g}, "
             f"target position {cfg['target_pos']:g}, curve needs {cfg['min_curve_rows']} rows per bucket, "
             f"gap z {cfg['gap_z']}, cannibalization share {cfg['cannibal_share'] * 100:.0f}%")
    if any(k.startswith("previous") for k in data):
        L.append("  compare: both periods must be the same length and start on the same weekday; the script cannot check this.")

    L += ["", "== VERDICT"]
    L += [f"  {i}. {f}" for i, f in enumerate(res["findings"], 1)] or ["  no findings from the supplied inputs"]

    L += ["", "== OPPORTUNITIES ranked by estimated click upside (inferred from the site's own curve)",
          "  Types are alternative levers on overlapping rows; do not add them together."]
    if res["opportunities"]:
        rows = [[i, o["type"], short(o["item"], 46), n0(o["impressions"]), pos(o["position"]), n0(o["clicks"]),
                 f"+{o['upside_clicks']:,.0f}"] for i, o in enumerate(res["opportunities"], 1)]
        L += table(["#", "type", "item", "impr", "pos", "clicks", "est. upside"], rows)
    else:
        L.append("  none found (no striking-distance or CTR-gap rows above the floors, or no curve bucket had enough rows)")

    L += ["", "== ACTION ROUTING (owning skill per action)"]
    present = {"striking": res["sections"]["striking"].get("rows"),
               "gap": any(S["ctr_gap"].get("levels", {}).values()),
               "cannibal": S["cannibalization"].get("rows"),
               "decay": any(l["decays"] for l in S["movers"].get("levels", {}).values()),
               "new_lost": S["new_lost"].get("new") or S["new_lost"].get("lost")}
    bs = S["totals"].get("brand_split", {})
    present["brand"] = bs.get("status") == "ok" and (bs.get("change_brand_clicks") or 0) < 0
    for k, on in present.items():
        if on:
            L.append(f"  {k.replace('_', '/')}: {ROUTING[k][0]}. {ROUTING[k][1]}")

    L += ["", "== 1. TOTALS AND BRAND SPLIT   [needs: --queries, --pages, or --query-pages; brand split needs --queries and --brand]"]
    t = S["totals"]
    if t["status"] == "skipped":
        L.append("  " + t["reason"])
    else:
        rows = []
        for name, e in t["inputs"].items():
            c = e["current"]
            rows.append([name, "current", n0(c["clicks"]), n0(c["impressions"]), pct(c["ctr"]), pos(c["position"])])
            if "previous" in e:
                pv = e["previous"]
                rows.append([name, "previous", n0(pv["clicks"]), n0(pv["impressions"]), pct(pv["ctr"]), pos(pv["position"])])
                rows.append([name, "change", rel(e["change_clicks"]), rel(e["change_impressions"]), "", ""])
        L += table(["input", "period", "clicks", "impressions", "CTR", "position"], rows)
        L.append("  Totals differ by input (anonymized queries, row caps, page vs property aggregation). Compare like with like; do not add inputs.")
        b = t.get("brand_split", {})
        if b.get("status") == "ok":
            rows = []
            for per in ("current", "previous"):
                if per in b:
                    for part in ("brand", "non_brand"):
                        s = b[per][part]
                        rows.append([per, part.replace("_", "-"), n0(s["clicks"]), n0(s["impressions"]), pct(s["ctr"]), pos(s["position"])])
            L += ["", "  Brand split (queries file, regex match on the query):"]
            L += table(["period", "class", "clicks", "impressions", "CTR", "position"], rows)
            L.append(f"  brand share of clicks: {pct(b['current']['brand_click_share'])}")
        elif b:
            L.append("  brand split " + b["reason"])

    L += ["", "== 2. STRIKING DISTANCE   [needs: --queries (or --query-pages); optional --query-pages adds the ranking page]"]
    sd = S["striking"]
    if sd["status"] == "skipped":
        L.append("  " + sd["reason"])
    else:
        L.append(f"  Source: {sd['level'].replace('_', '+')} rows."
                 + (f" Brand queries left out ({sd['brand_excluded']} matched)." if cfg["brand"] else " No --brand given, so brand queries are included."))
        if sd["target_ctr"] is None:
            L.append(f"  No curve bucket at position {cfg['target_pos']:g} has {cfg['min_curve_rows']} rows at the floor, so upside is not estimated.")
        else:
            L.append(f"  Upside = (site median CTR at position {cfg['target_pos']:g}, {pct(sd['target_ctr'])}) x impressions - current clicks. Inferred; not a forecast.")
        rows = [[short(r.get("key") or show(r), 44), n0(r["impressions"]), pos(r["position"]), n0(r["clicks"]),
                 pct(r["ctr"]), ("+" + n0(r["upside_clicks"])) if r["upside_clicks"] is not None else "n/a",
                 short(r.get("top_page", ""), 36) if r.get("top_page") else ""] for r in sd["rows"][:cfg["top"]]]
        if rows:
            L += table(["query", "impr", "pos", "clicks", "CTR", "est. upside", "ranking page"], rows)
            if len(sd["rows"]) > cfg["top"]:
                L.append(f"  ... {len(sd['rows']) - cfg['top']} more (raise --top or use --json)")
        else:
            L.append("  no rows in the band above the impression floor")

    L += ["", "== 3. CTR GAP vs THE SITE'S OWN CURVE   [needs: any current input; the curve is built from the same input]"]
    g = S["ctr_gap"]
    if g["status"] == "skipped":
        L.append("  " + g["reason"])
    else:
        for name, rows in g["levels"].items():
            cv = res["curves"][name]
            L.append(f"  {name.replace('_', '+')} curve: median CTR per position bucket"
                     + (" (brand queries excluded)" if name != "pages" and cfg["brand"] else "")
                     + (" (page curve includes brand-driven pages)" if name == "pages" and cfg["brand"] else ""))
            L += table(["bucket", "rows >= floor", "median CTR"],
                       [[b, cv[b]["rows"], pct(cv[b]["median_ctr"]) if cv[b]["median_ctr"] is not None else f"not used (<{cfg['min_curve_rows']} rows)"] for b in BUCKETS])
            if rows:
                L.append(f"  Rows below the curve beyond sampling noise (z >= {cfg['gap_z']}):")
                L += table(["item", "impr", "pos", "clicks", "CTR", "curve CTR", "est. upside"],
                           [[short(show(r), 44), n0(r["impressions"]), pos(r["position"]), n0(r["clicks"]), pct(r["ctr"]),
                             pct(r["curve_ctr"]), "+" + n0(r["upside_clicks"])] for r in rows[:cfg["top"]]])
                if len(rows) > cfg["top"]:
                    L.append(f"  ... {len(rows) - cfg['top']} more")
            else:
                L.append("  no rows fall below the curve beyond sampling noise")
            L.append("")
        L.append("  A gap is a lead, not a verdict: check the live results page for features, sitelinks, and intent mismatch before rewriting.")

    L += ["", "== 4. CANNIBALIZATION   [needs: --query-pages]"]
    c = S["cannibalization"]
    if c["status"] == "skipped":
        L.append("  " + c["reason"])
    else:
        L.append(f"  Queries where 2+ pages each hold at least {cfg['cannibal_share'] * 100:.0f}% of the query's impressions "
                 f"(floor {cfg['floor']}); {c['brand_excluded']} brand queries left out.")
        if c["rows"]:
            rows = []
            for r in c["rows"][:cfg["top"]]:
                for i, pg in enumerate(r["pages"]):
                    rows.append([r["query"] if i == 0 else "", short(pg["page"], 40), f"{pg['share'] * 100:.0f}%",
                                 n0(pg["impressions"]), n0(pg["clicks"]), pos(pg["position"])])
            L += table(["query", "page", "share", "impr", "clicks", "pos"], rows)
            L.append("  Both pages may appear in one results page (two listings), or they may alternate. Pull the date dimension to tell which; this file cannot.")
        else:
            L.append("  none found")

    L += ["", "== 5. MOVERS AND DECAYS   [needs: a --previous-* file with its current file]"]
    m = S["movers"]
    if m["status"] == "skipped":
        L.append("  " + m["reason"])
    else:
        for name, lv in m["levels"].items():
            L.append(f"  {name.replace('_', '+')}: {lv['decay_count']} rows lost clicks ({signed(lv['loss_total'])}), "
                     f"{lv['gain_count']} gained ({signed(lv['gain_total'])}); rows need {cfg['floor']}+ impressions in either period.")
            L.append("  driver: impressions = the click change follows impressions at the old CTR; ctr = it follows CTR at the new impressions.")
            for title, rows_ in (("Decays", lv["decays"]), ("Gains", lv["gains"])):
                if rows_:
                    L.append(f"  {title}:")
                    L += table(["item", "clicks prev", "clicks now", "change", "rel", "pos prev", "pos now", "driver"],
                               [[short(show(r), 44) + (" [brand]" if r.get("brand") else ""), n0(r["clicks_prev"]), n0(r["clicks_cur"]), signed(r["delta_clicks"]),
                                 rel(r["change_clicks"]), pos(r["position_prev"]), pos(r["position_cur"]), r["driver"]] for r in rows_])
            L.append("")
        if m.get("page_loss_queries"):
            L.append("  Queries behind the biggest page decays (query-page files):")
            for page, items in m["page_loss_queries"].items():
                if items:
                    L.append(f"    {short(page, 50)}: " + "; ".join(f"{i['query']} ({signed(i['delta_clicks'])})" for i in items))

    L += ["", "== 6. NEW AND LOST QUERIES   [needs: --queries and --previous-queries]"]
    n = S["new_lost"]
    if n["status"] == "skipped":
        L.append("  " + n["reason"])
    else:
        L.append(f"  {n['new_count']} new and {n['lost_count']} lost queries at {cfg['floor']}+ impressions. Absence can mean the query fell "
                 "below the export row cap or became anonymized, not that demand vanished.")
        if n["truncation_risk"]:
            L.append(f"  warning: a file has exactly {UI_ROW_CAP:,} rows; treat 'lost' as unconfirmed.")
        for title, rows_ in (("New", n["new"]), ("Lost", n["lost"])):
            if rows_:
                L.append(f"  {title}:")
                L += table(["query", "clicks", "impr", "pos"],
                           [[short(r["query"], 50) + (" [brand]" if r["brand"] else ""), n0(r["clicks"]), n0(r["impressions"]), pos(r["position"])] for r in rows_])

    L += ["", "== NOT ASSESSED"]
    L += [f"  - {x}" for x in res["not_assessed"]]
    return "\n".join(L)


# ---------------------------------------------------------------- demo data

def demo_data() -> dict:
    """Synthetic exports with planted cases. Numbers are invented for the demo only."""
    rnd = random.Random(20261205)
    nouns = ["standing desk", "office chair", "monitor arm", "desk lamp", "footrest",
             "keyboard tray", "cable tray", "laptop stand", "desk mat", "wrist rest"]
    mods = ["review", "best", "cheap", "vs", "setup", "assembly", "for small spaces", "under 300",
            "height", "weight limit", "warranty", "lifespan", "noise", "installation", "reddit",
            "alternatives", "brands", "comparison", "problems", "cleaning"]
    synth_ctr = lambda p: 0.32 / p ** 1.15   # demo-only generator; no finding uses this function

    def positions():
        for b in range(1, 11):
            for _ in range(14):
                yield rnd.uniform(max(1.0, b - 0.45), b + 0.45)
        for _ in range(60):
            yield rnd.uniform(10.6, 20.4)

    def row(impr_lo, impr_hi, p):
        impr = int(rnd.uniform(impr_lo, impr_hi))
        return impr, min(impr, int(impr * synth_ctr(p) * rnd.uniform(0.7, 1.3) + 0.5))

    cur_q, prev_q, cur_qp, prev_qp, cur_p, prev_p = {}, {}, {}, {}, {}, {}

    def put(store, key, clicks, impr, p):
        store.setdefault(key, Agg()).add(clicks, impr, p)

    combos = [f"{n} {m}" for n in nouns for m in mods]
    rnd.shuffle(combos)
    for i, p in enumerate(positions()):
        qk = combos[i]
        page = f"https://example.com/{qk.split()[0]}s/{qk.replace(' ', '-')}"
        impr, clicks = row(100, 2500, p)
        put(cur_q, qk, clicks, impr, p)
        put(cur_qp, (qk, page), clicks, impr, p)
        pi_ = max(1, int(impr * rnd.uniform(0.85, 1.15)))
        pc = min(pi_, int(clicks * rnd.uniform(0.85, 1.15)))
        pp_ = max(1.0, p + rnd.uniform(-0.6, 0.6))
        put(prev_q, qk, pc, pi_, pp_)
        put(prev_qp, (qk, page), pc, pi_, pp_)
    # Brand queries
    for qk, imr in (("acme desks", 9000), ("acme", 12000), ("acme login", 3200), ("acme desk coupon", 2100)):
        c = int(imr * rnd.uniform(0.45, 0.65))
        put(cur_q, qk, c, imr, 1.1)
        put(cur_qp, (qk, "https://example.com/"), c, imr, 1.1)
        put(prev_q, qk, int(c * 1.02), imr, 1.1)
        put(prev_qp, (qk, "https://example.com/"), int(c * 1.02), imr, 1.1)
    # Planted: striking distance, cannibalization, decay, new, lost
    put(cur_q, "best standing desk for small spaces", 150, 9800, 11.4)
    put(prev_q, "best standing desk for small spaces", 140, 9300, 11.9)
    put(cur_qp, ("best standing desk for small spaces", "https://example.com/standing-desks/small-spaces"), 150, 9800, 11.4)
    put(prev_qp, ("best standing desk for small spaces", "https://example.com/standing-desks/small-spaces"), 140, 9300, 11.9)
    calc, blog = "https://example.com/tools/desk-height-calculator", "https://example.com/blog/standing-desk-height"
    put(cur_q, "standing desk height calculator", 140, 6200, 9.1)
    put(prev_q, "standing desk height calculator", 150, 6100, 8.8)
    for store, f in ((cur_qp, 1.0), (prev_qp, 1.05)):
        put(store, ("standing desk height calculator", calc), int(95 * f), 3400, 8.2)
        put(store, ("standing desk height calculator", blog), int(45 * f), 2800, 10.3)
    benefits = "https://example.com/blog/standing-desk-benefits"
    for qk, pc, pi_, pp_, cc, ci, cp_ in (("standing desk benefits", 700, 6100, 3.0, 170, 2600, 8.0),
                                          ("are standing desks worth it", 450, 4200, 3.5, 110, 1800, 9.0)):
        put(prev_q, qk, pc, pi_, pp_)
        put(cur_q, qk, cc, ci, cp_)
        put(prev_qp, (qk, benefits), pc, pi_, pp_)
        put(cur_qp, (qk, benefits), cc, ci, cp_)
    put(cur_q, "l-shaped standing desk", 90, 1400, 6.2)
    put(cur_qp, ("l-shaped standing desk", "https://example.com/standing-desks/l-shaped"), 90, 1400, 6.2)
    put(prev_q, "standing desk sale", 160, 1900, 4.8)
    put(prev_qp, ("standing desk sale", "https://example.com/standing-desks/sale"), 160, 1900, 4.8)

    # Pages (property-independent synthetic set with its own planted cases)
    for i, p in enumerate(positions()):
        url = f"https://example.com/{nouns[i % 10].replace(' ', '-')}/{mods[i % 20].replace(' ', '-')}-{i}"
        impr, clicks = row(100, 6000, p)
        put(cur_p, url, clicks, impr, p)
        pi_ = max(1, int(impr * rnd.uniform(0.85, 1.15)))
        put(prev_p, url, min(pi_, int(clicks * rnd.uniform(0.85, 1.15))), pi_, max(1.0, p + rnd.uniform(-0.6, 0.6)))
    put(cur_p, "https://example.com/", 12600, 30000, 1.1)
    put(prev_p, "https://example.com/", 12900, 30500, 1.1)
    put(cur_p, "https://example.com/guides/ergonomic-chair-guide", 540, 22000, 2.3)
    put(prev_p, "https://example.com/guides/ergonomic-chair-guide", 560, 22400, 2.3)
    put(prev_p, benefits, 1400, 12500, 3.2)
    put(cur_p, benefits, 380, 5200, 8.9)

    def ds(kind, rows):
        d = Dataset("demo", kind)
        d.rows = rows
        return d
    return {"queries": ds("queries", cur_q), "pages": ds("pages", cur_p), "query_pages": ds("query_pages", cur_qp),
            "previous_queries": ds("queries", prev_q), "previous_pages": ds("pages", prev_p),
            "previous_query_pages": ds("query_pages", prev_qp)}


# ---------------------------------------------------------------- CLI

def parse_args(argv=None):
    ap = argparse.ArgumentParser(
        description="Analyze Search Console or Bing Webmaster performance exports (CSV).",
        epilog="Python 3.9+, stdlib only. Run --demo to see the output on built-in sample data.")
    for flag, meta in (("queries", "query"), ("pages", "page"), ("query-pages", "query and page")):
        ap.add_argument(f"--{flag}", metavar="CSV", help=f"current period, one row per {meta}")
        ap.add_argument(f"--previous-{flag}", metavar="CSV", help=f"previous period for --{flag} (Compare)")
    ap.add_argument("--brand", metavar="REGEX", help="case-insensitive regex matched against the query, e.g. 'acme|acme\\.com'")
    for f in SYNONYMS:
        ap.add_argument(f"--col-{f}", metavar="NAME", help=f"{f} column name when auto-detection fails")
    ap.add_argument("--impression-floor", type=int, default=IMPRESSION_FLOOR, metavar="N",
                    help=f"minimum impressions for a row to count (default {IMPRESSION_FLOOR})")
    ap.add_argument("--striking-min-pos", type=float, default=STRIKING_MIN_POS, metavar="P",
                    help=f"striking-distance band start (default {STRIKING_MIN_POS:g})")
    ap.add_argument("--striking-max-pos", type=float, default=STRIKING_MAX_POS, metavar="P",
                    help=f"striking-distance band end (default {STRIKING_MAX_POS:g})")
    ap.add_argument("--target-pos", type=float, default=TARGET_POS, metavar="P",
                    help=f"position used for striking-distance upside (default {TARGET_POS:g})")
    ap.add_argument("--min-curve-rows", type=int, default=MIN_CURVE_ROWS, metavar="N",
                    help=f"rows a position bucket needs before its median CTR is used (default {MIN_CURVE_ROWS})")
    ap.add_argument("--gap-z", type=float, default=GAP_Z, metavar="Z",
                    help=f"how far below the curve, in standard errors, counts as a gap (default {GAP_Z})")
    ap.add_argument("--cannibal-share", type=float, default=CANNIBAL_MIN_SHARE, metavar="S",
                    help=f"impression share a page needs to count as a contender (default {CANNIBAL_MIN_SHARE})")
    ap.add_argument("--top", type=int, default=TOP_N, metavar="N", help=f"rows per table (default {TOP_N})")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    ap.add_argument("--demo", action="store_true", help="run on built-in synthetic data")
    return ap, ap.parse_args(argv)


def main() -> None:
    ap, a = parse_args()
    files = {k: getattr(a, k.replace("-", "_")) for k in
             ("queries", "pages", "query_pages", "previous_queries", "previous_pages", "previous_query_pages")}
    if a.demo:
        if any(files.values()):
            ap.error("--demo cannot be combined with input files")
        data = demo_data()
    else:
        for k in ("queries", "pages", "query_pages"):
            if files[f"previous_{k}"] and not files[k]:
                ap.error(f"--previous-{k.replace('_', '-')} needs --{k.replace('_', '-')}")
        if not any(files[k] for k in ("queries", "pages", "query_pages")):
            ap.error("give at least one of --queries, --pages, --query-pages (or --demo)")
        over = {f: getattr(a, f"col_{f}") for f in SYNONYMS}
        data = {}
        for k, path in files.items():
            if path:
                data[k] = load_dataset(path, k.replace("previous_", ""), over)
    brand = a.brand or ("acme" if a.demo else None)
    brand_re = None
    if brand:
        try:
            brand_re = re.compile(brand, re.I)
        except re.error as e:
            ap.error(f"--brand is not a valid regex: {e}")
    if a.impression_floor < 0 or a.top < 1 or a.min_curve_rows < 1:
        ap.error("--impression-floor must be >= 0; --top and --min-curve-rows must be >= 1")
    if not 0 < a.cannibal_share <= 1:
        ap.error("--cannibal-share must be between 0 and 1")
    if a.striking_min_pos > a.striking_max_pos:
        ap.error("--striking-min-pos must not exceed --striking-max-pos")
    cfg = {"floor": a.impression_floor, "sd_min": a.striking_min_pos, "sd_max": a.striking_max_pos,
           "target_pos": a.target_pos, "min_curve_rows": a.min_curve_rows, "gap_z": a.gap_z,
           "cannibal_share": a.cannibal_share, "top": a.top, "brand": brand}
    res = analyze(data, brand_re, cfg)
    if a.json:
        res["inputs"] = {k: {"path": d.path, "rows": len(d.rows), "columns": d.columns, "notes": d.notes}
                         for k, d in data.items()}
        res["thresholds"] = {k: v for k, v in cfg.items() if k != "brand"}
        res["brand_regex"] = cfg["brand"]
        print(json.dumps(res, indent=2, default=str))
    else:
        print(render(res, data, cfg))


if __name__ == "__main__":
    main()
