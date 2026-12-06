"""Shared reader for backlink and referring-domain exports. Stdlib only.

Imported by backlink_profile.py and link_gap.py. It does four jobs:

1. Decode the file: UTF-8, UTF-8 with BOM, UTF-16 (some vendor exports), gzip.
   An .xlsx file is refused with a clear message; save it as CSV first.
2. Sniff the delimiter (comma, semicolon, tab) and read the table.
3. Map columns by case-insensitive alias (Ahrefs, Semrush, Moz, Majestic, Bing
   Webmaster, Search Console Links) or by explicit override. When no column
   matches, columns whose values are URLs stand in for the linking page and the
   target page, and the result carries a warning.
4. Reduce each host to a registrable domain with a small built-in suffix list.

Vendor headers change between releases. Run a script with --show-columns to see
the mapping it chose, and override it with --col-* flags when it is wrong.
"""
from __future__ import annotations

import csv
import gzip
import io
import re
import sys
from datetime import date, datetime, timezone
from urllib.parse import urlparse

csv.field_size_limit(10_000_000)


class ExportError(Exception):
    """Raised for input the reader cannot use. Scripts print it and exit 2."""


# ---------------------------------------------------------------- domains

# Two-label public suffixes. Partial by design: no network, no full Public
# Suffix List. A suffix missing here groups "a.example.com.xx" under
# "com.xx"; add it with --suffix com.xx.
MULTI_PART_SUFFIXES = frozenset(
    """
    co.uk org.uk ac.uk gov.uk me.uk ltd.uk plc.uk net.uk sch.uk
    com.au net.au org.au edu.au gov.au id.au
    co.nz org.nz net.nz ac.nz govt.nz
    co.za org.za net.za ac.za gov.za
    co.jp ne.jp or.jp ac.jp go.jp
    co.kr or.kr ne.kr go.kr
    co.in net.in org.in ac.in gov.in firm.in
    co.id or.id ac.id go.id
    co.il org.il ac.il gov.il
    co.th in.th ac.th go.th or.th
    com.br net.br org.br gov.br edu.br
    com.mx org.mx gob.mx edu.mx
    com.ar org.ar gob.ar edu.ar
    com.cn net.cn org.cn gov.cn edu.cn
    com.hk org.hk edu.hk gov.hk
    com.sg org.sg edu.sg gov.sg
    com.tw org.tw edu.tw gov.tw
    com.my org.my edu.my gov.my
    com.ph org.ph edu.ph gov.ph
    com.vn net.vn org.vn edu.vn gov.vn
    com.tr org.tr net.tr gov.tr edu.tr
    com.ua org.ua net.ua gov.ua
    com.pl org.pl net.pl
    com.pk org.pk gov.pk
    com.ng org.ng gov.ng
    com.eg org.eg gov.eg
    com.sa org.sa gov.sa
    com.co org.co
    com.pe com.ve com.uy com.ec com.bo com.py
    """.split()
)

# Hosts where each subdomain is a separate site, so the subdomain belongs to
# the registrable name ("a.github.io" and "b.github.io" are two sites).
PRIVATE_SUFFIXES = frozenset(
    """
    github.io gitlab.io blogspot.com wordpress.com substack.com tumblr.com
    netlify.app vercel.app pages.dev herokuapp.com myshopify.com wixsite.com
    weebly.com webflow.io notion.site fly.dev onrender.com web.app firebaseapp.com
    """.split()
)

_IPV4 = re.compile(r"^\d{1,3}(\.\d{1,3}){3}$")


def host_of(value: str) -> str:
    """Lowercase host from a URL or bare domain; empty string when none."""
    v = value.strip()
    if not v:
        return ""
    if "://" not in v:
        v = "//" + v
    try:
        host = urlparse(v).hostname or ""
    except ValueError:
        return ""
    return host.lower().rstrip(".")


def registrable_domain(host: str, extra_suffixes: frozenset = frozenset()) -> str:
    """Group a host under its registrable domain using the built-in suffix lists."""
    if not host or _IPV4.match(host) or ":" in host:
        return host
    labels = host.split(".")
    suffixes = MULTI_PART_SUFFIXES | PRIVATE_SUFFIXES | extra_suffixes
    for n in (3, 2):
        if len(labels) > n and ".".join(labels[-n:]) in suffixes:
            return ".".join(labels[-(n + 1):])
    return ".".join(labels[-2:])


# ---------------------------------------------------------------- columns

def norm(header: str) -> str:
    return re.sub(r"[^a-z0-9]", "", header.lower())


# Normalized header aliases, best match first. Headers are lowercased and
# stripped of every non-alphanumeric character before comparison.
ALIASES: dict = {
    "source_url": [
        "sourceurl", "referringpageurl", "referringpage", "linkingpage", "linkingpageurl",
        "linkingurl", "referringurl", "fromurl", "sourcepage", "backlinkurl",
    ],
    "source_domain": [
        "refdomain", "referringdomain", "referringdomains", "sourcedomain", "linkingdomain",
        "linkingsite", "rootdomain", "domain", "site",
    ],
    "target_url": [
        "targeturl", "targetpage", "linkedpage", "linkedurl", "destinationurl", "toreferenceurl",
        "tourl",
    ],
    "anchor": ["anchor", "anchortext", "linktext", "linkcontextmiddle"],
    "first_seen": [
        "firstseen", "linkfirstindexeddate", "firstindexeddate", "firstfound", "sourcefirstfounddate",
        "datefirstseen", "firstdetected", "firstdiscovered", "discovered", "discovereddate",
    ],
    "last_seen": [
        "lastseen", "linklastseendate", "lastseendate", "lastcrawled", "lastchecked",
        "sourcecrawldate", "datelastseen", "lastvisited",
    ],
    "lost": ["lostdate", "datelost", "linklostdate", "lost"],
    "lost_flag": ["islost", "lostlink", "loststatus", "flagoldcrawl"],
    "nofollow": ["nofollow", "isnofollow", "flagnofollow", "linkflagnofollow"],
    "sponsored": ["sponsored", "issponsored"],
    "ugc": ["ugc", "isugc"],
    "rel_text": ["rel", "linkattributes", "linkattribute", "linkflags", "linkrel", "follow", "followtype"],
    "type_text": ["type", "linktype", "linksubtype"],
    "image": ["image", "isimage", "flagimagelink", "imagelink"],
    "count": [
        "linkstotarget", "backlinksnum", "backlinkscount", "backlinks", "incominglinks", "linkcount",
        "numberoflinks", "totallinks", "linkingpages", "links",
    ],
}

# Vendor authority metrics, preferred first. Domain-level metrics come before
# page-level ones. The value is carried through as the vendor wrote it; the
# scripts never convert, scale, or compare metrics across vendors.
METRIC_ALIASES = [
    "domainrating", "dr", "domainascore", "authorityscore", "domainauthority",
    "sourcedomainauthority", "da", "refdomaintrustflow", "domaintrustflow",
    "pageascore", "urlrating", "ur", "pageauthority", "sourcepageauthority", "pa",
    "sourcetrustflow",
]

VENDOR_SIGNS = [
    ("Ahrefs", {"referringpageurl", "domainrating", "ur", "droptype", "dropreason"}),
    ("Semrush", {"pageascore", "domainascore", "authorityscore", "sitewide", "newlink", "lostlink", "backlinksnum"}),
    ("Moz", {"spamscore", "sourcedomainauthority", "pageauthority", "linkflags"}),
    ("Majestic", {"sourcetrustflow", "linkfirstindexeddate", "isnofollow", "refdomaintrustflow", "reftrustflow"}),
]

COLUMN_FLAGS = {
    "source_url": "--col-source", "source_domain": "--col-domain", "target_url": "--col-target",
    "anchor": "--col-anchor", "first_seen": "--col-first-seen", "last_seen": "--col-last-seen",
    "lost": "--col-lost", "rel_text": "--col-rel", "metric": "--col-metric", "count": "--col-count",
}


def add_column_args(parser) -> None:
    """Add the shared --col-*, --dayfirst, --suffix, --show-columns flags."""
    g = parser.add_argument_group("column overrides (exact header text, case-insensitive)")
    for field, flag in COLUMN_FLAGS.items():
        g.add_argument(flag, dest="col_" + field, metavar="HEADER", help=f"header to use for {field}")
    parser.add_argument("--dayfirst", action="store_true",
                        help="read 03/04/2026 as 3 April (default: 4 March)")
    parser.add_argument("--suffix", action="append", default=[], metavar="SUFFIX",
                        help="extra multi-part public suffix, e.g. com.xx (repeatable)")
    parser.add_argument("--show-columns", action="store_true",
                        help="print how each file's columns were mapped, then continue")


def overrides_from(args) -> dict:
    return {f: getattr(args, "col_" + f) for f in COLUMN_FLAGS if getattr(args, "col_" + f, None)}


def decode(raw: bytes) -> str:
    if raw[:2] == b"PK":
        raise ExportError("file looks like .xlsx; open it and save as CSV")
    if raw[:2] == b"\x1f\x8b":
        raw = gzip.decompress(raw)
    if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return raw.decode("utf-16")
    try:
        return raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        return raw.decode("cp1252", errors="replace")


def parse_table(text: str) -> tuple:
    head = next((ln for ln in text.splitlines() if ln.strip()), "")
    delim = max((",", "\t", ";"), key=lambda d: (head.count(d), d == ","))
    reader = csv.reader(io.StringIO(text), delimiter=delim)
    headers: list = []
    rows: list = []
    for r in reader:
        if not any(c.strip() for c in r):
            continue
        if not headers:
            headers = [h.strip() for h in r]
        else:
            rows.append(r)
    if len(headers) < 2:
        raise ExportError("could not split the header row; is this a CSV or TSV export?")
    if not rows:
        raise ExportError("no data rows (need a header row and at least one row)")
    return headers, rows


# ---------------------------------------------------------------- values

_FALSY = {"", "0", "false", "no", "n", "none", "null", "nan", "-", "not lost", "f"}
_TRUTHY = {"1", "true", "yes", "y", "x", "t"}
_MONTHS = ("%b %d, %Y", "%B %d, %Y", "%d %b %Y", "%d %B %Y")


def truthy(v: str) -> bool:
    return v.strip().lower() in _TRUTHY


def parse_date(v: str, dayfirst: bool = False):
    s = v.strip()
    if not s:
        return None
    if re.fullmatch(r"\d{10}", s):
        return datetime.fromtimestamp(int(s), tz=timezone.utc).date()
    if re.fullmatch(r"\d{13}", s):
        return datetime.fromtimestamp(int(s) / 1000, tz=timezone.utc).date()
    m = re.match(r"^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})", s)
    if m:
        return _safe_date(int(m[1]), int(m[2]), int(m[3]))
    m = re.match(r"^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})", s)
    if m:
        a, b, y = int(m[1]), int(m[2]), int(m[3])
        day_first = dayfirst or a > 12
        return _safe_date(y, b, a) if day_first else _safe_date(y, a, b)
    for fmt in _MONTHS:
        try:
            return datetime.strptime(s, fmt).date()
        except ValueError:
            continue
    return None


def _safe_date(y: int, m: int, d: int):
    try:
        return date(y, m, d)
    except ValueError:
        return None


def to_int(v: str, default: int = 1) -> int:
    s = re.sub(r"[,\s]", "", v)
    try:
        return max(int(float(s)), 0) if s else default
    except ValueError:
        return default


# ---------------------------------------------------------------- export

class Link:
    __slots__ = ("src_url", "src_domain", "target_url", "anchor", "rel", "image",
                 "first_seen", "last_seen", "lost", "lost_date", "count", "metric")

    def __init__(self):
        self.src_url = ""
        self.src_domain = ""
        self.target_url = ""
        self.anchor = ""
        self.rel = None          # follow | nofollow | sponsored | ugc | None (not in export)
        self.image = False
        self.first_seen = None
        self.last_seen = None
        self.lost = False
        self.lost_date = None
        self.count = 1           # links the row stands for (domain-level exports)
        self.metric = ""


class Export:
    def __init__(self, label: str):
        self.label = label
        self.mode = "link"       # link: one row per linking page; domain: one row per linking domain
        self.headers: list = []
        self.mapping: dict = {}  # field -> header text actually used
        self.vendor = "unrecognized"
        self.links: list = []
        self.metric_name = ""
        self.has = {"target": False, "anchor": False, "rel": False, "first_seen": False,
                    "dates": False, "lost": False}
        self.warnings: list = []


def _find(headers_norm: dict, aliases: list):
    for a in aliases:
        if a in headers_norm:
            return headers_norm[a]
    return None


def detect_columns(headers: list, rows: list, overrides: dict) -> tuple:
    """Return ({field: index}, warnings). Overrides win; URL-shaped columns are the last resort."""
    by_norm = {}
    for i, h in enumerate(headers):
        by_norm.setdefault(norm(h), i)
    idx: dict = {}
    warnings: list = []
    for field, header in overrides.items():
        i = by_norm.get(norm(header))
        if i is None:
            raise ExportError(f"--col override for {field}: no header '{header}'. Headers: {', '.join(headers)}")
        idx[field] = i
    for field, aliases in ALIASES.items():
        if field not in idx:
            i = _find(by_norm, aliases)
            if i is not None:
                idx[field] = i
    if "metric" not in idx:
        i = _find(by_norm, METRIC_ALIASES)
        if i is not None:
            idx["metric"] = i
    if "source_url" not in idx and "source_domain" not in idx:
        url_cols = [
            i for i in range(len(headers))
            if i not in idx.values() and _url_share(rows, i) >= 0.8
        ]
        if url_cols:
            idx["source_url"] = url_cols[0]
            warnings.append(
                f"no linking-page column matched a known header; using the first URL-shaped column "
                f"'{headers[url_cols[0]]}' (inferred)")
            if "target_url" not in idx and len(url_cols) > 1:
                idx["target_url"] = url_cols[1]
                warnings.append(f"using '{headers[url_cols[1]]}' as the target page (inferred)")
    if "source_url" not in idx and "source_domain" not in idx:
        raise ExportError(
            "no linking-page or linking-domain column found. Headers: " + ", ".join(headers)
            + ". This looks like a table without linking sources (for example Top linked pages or "
            "Top linking text). Export a linking-page or linking-domain table, or pass --col-source / --col-domain.")
    return idx, warnings


def _url_share(rows: list, i: int) -> float:
    vals = [r[i].strip() for r in rows[:200] if i < len(r) and r[i].strip()]
    if not vals:
        return 0.0
    return sum(1 for v in vals if re.match(r"^https?://", v, re.I)) / len(vals)


def guess_vendor(headers: list) -> str:
    names = {norm(h) for h in headers}
    best, hits = "unrecognized", 0
    for vendor, signs in VENDOR_SIGNS:
        n = len(names & signs)
        if n > hits:
            best, hits = vendor, n
    return best


def load_export(label: str, text: str, overrides: dict = None, dayfirst: bool = False,
                extra_suffixes=()) -> Export:
    headers, rows = parse_table(text)
    idx, warnings = detect_columns(headers, rows, overrides or {})
    extra = frozenset(s.lower().lstrip(".") for s in extra_suffixes)
    ex = Export(label)
    ex.headers = headers
    ex.mapping = {f: headers[i] for f, i in idx.items()}
    ex.vendor = guess_vendor(headers)
    ex.warnings = warnings
    ex.mode = "link" if "source_url" in idx else "domain"
    ex.metric_name = ex.mapping.get("metric", "")
    rel_known = any(f in idx for f in ("nofollow", "sponsored", "ugc", "rel_text"))
    ex.has.update(
        target="target_url" in idx, anchor="anchor" in idx, rel=rel_known,
        first_seen="first_seen" in idx, dates="first_seen" in idx or "last_seen" in idx,
        lost="lost" in idx or "lost_flag" in idx)

    def cell(row, field):
        i = idx.get(field)
        return row[i].strip() if i is not None and i < len(row) else ""

    for row in rows:
        link = Link()
        if ex.mode == "link":
            link.src_url = cell(row, "source_url")
            host = host_of(link.src_url)
        else:
            host = host_of(cell(row, "source_domain"))
            link.count = to_int(cell(row, "count"))
        if not host:
            continue
        link.src_domain = registrable_domain(host, extra)
        link.target_url = cell(row, "target_url")
        link.anchor = cell(row, "anchor")
        link.metric = cell(row, "metric")
        link.first_seen = parse_date(cell(row, "first_seen"), dayfirst)
        link.last_seen = parse_date(cell(row, "last_seen"), dayfirst)
        lost_cell = cell(row, "lost")
        if lost_cell.lower() not in _FALSY:
            link.lost = True
            link.lost_date = parse_date(lost_cell, dayfirst)
        if cell(row, "lost_flag").lower() not in _FALSY:
            link.lost = True
        type_text = cell(row, "type_text").lower()
        link.image = truthy(cell(row, "image")) or "image" in type_text
        if rel_known:
            rel_text = cell(row, "rel_text").lower()
            if truthy(cell(row, "sponsored")) or "sponsored" in rel_text:
                link.rel = "sponsored"
            elif truthy(cell(row, "ugc")) or "ugc" in rel_text:
                link.rel = "ugc"
            elif truthy(cell(row, "nofollow")) or re.search(r"no[-_ ]?follow", rel_text):
                link.rel = "nofollow"
            else:
                link.rel = "follow"
        ex.links.append(link)
    if not ex.links:
        raise ExportError("no usable rows: the linking column was empty or held no URLs or domains")
    return ex


def read_export(path: str, overrides: dict = None, dayfirst: bool = False, extra_suffixes=()) -> Export:
    try:
        with open(path, "rb") as f:
            raw = f.read()
    except OSError as e:
        raise ExportError(f"cannot read {path}: {e.strerror}") from e
    try:
        text = decode(raw)
    except (OSError, EOFError, UnicodeError) as e:
        raise ExportError(f"cannot decode {path}: {e}") from e
    try:
        return load_export(path, text, overrides, dayfirst, extra_suffixes)
    except ExportError as e:
        raise ExportError(f"{path}: {e}") from e


def mapping_lines(ex: Export) -> list:
    lines = [f"{ex.label}: vendor guess {ex.vendor} (inferred), {ex.mode}-level, {len(ex.links)} rows"]
    for field, header in ex.mapping.items():
        lines.append(f"    {field:<14} <- {header}")
    lines.extend(f"    warning: {w}" for w in ex.warnings)
    return lines


def fail(message: str) -> None:
    print(f"error: {message}", file=sys.stderr)
    raise SystemExit(2)
