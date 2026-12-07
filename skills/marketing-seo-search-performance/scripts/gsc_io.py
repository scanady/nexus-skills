"""Loader for Search Console and Bing Webmaster CSV exports, used by gsc_analyzer.py.

Detects delimiter, encoding, and column names; parses CTR percentages,
thousands separators, and decimal commas; aggregates rows into clicks,
impressions, and impression-weighted position. Python 3.9+, stdlib only.
"""
from __future__ import annotations

import csv
import io
import sys
from pathlib import Path

# The Search Console Performance table shows at most this many rows (Google Help, "Troubleshooting data discrepancies").
UI_ROW_CAP = 1000
# Exported CTR is rounded; disagreement beyond this many points of CTR means a wrong column or mixed aggregation.
CTR_TOLERANCE = 0.005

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
