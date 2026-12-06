#!/usr/bin/env python3
"""Cluster keyword exports into draft topics, label intent, and flag URL conflicts.

Usage:
    python3 keyword_cluster.py queries.csv [more.csv ...]
    python3 keyword_cluster.py gsc.csv tool.csv --brand "acme|acme mail" --json
    python3 keyword_cluster.py --demo

Reads one or more keyword CSVs (Search Console, Bing Webmaster Tools, Google Keyword
Planner, Ahrefs, Semrush, or any file with a query column). Column names are detected
case-insensitively; override with --col-query, --col-volume, --col-difficulty,
--col-impressions, --col-clicks, --col-position, --col-url. Keyword Planner files with
a title preamble and tab-separated UTF-16 text load as they come.

Method
    1. Normalize: Unicode NFKC, lowercase, apostrophes dropped, other punctuation
       becomes a space, whitespace collapsed. Identical normalized queries merge.
       Across files and rows: volume and difficulty keep the highest value (tools
       estimate the same quantity); impressions and clicks add up (separate sources
       or splits); position is impression-weighted.
    2. Brand: queries matching --brand (a regex run against the normalized query)
       are reported on their own and never clustered.
    3. Intent: each query gets one label from the visible cue table MODIFIERS below
       (local, transactional, commercial, navigational, informational, else
       "unclear"). Cues match whole words or phrases. Override with --modifiers.
    4. Core tokens: remove stopwords, years (19xx, 20xx), and the cue words from
       MODIFIERS (except those in CORE_KEEP, such as "template", which name the page
       type), then apply a light plural stem. "best running shoes" and "running shoe"
       share the core {running, shoe}.
    5. Cluster: queries are sorted by demand (volume, then impressions, then clicks,
       then shorter query). Each query joins the existing cluster whose seed query has
       the highest Jaccard overlap of core tokens, when that overlap reaches
       --similarity (default 0.8); otherwise it starts a new cluster. At 0.8 a cluster
       holds near-duplicates: reorderings, plurals, and wordings that differ only by a
       stopword, year, or modifier. Seeds never change, so clusters do not chain, and
       the result is deterministic. Lower the value to merge looser variants.
       Broader and narrower topics are not merged; see step 7.
    6. Per cluster: primary query (the seed: highest volume, else impressions), summed
       demand, intent mix, ranking URLs, and a conflict flag.
    7. Broader topic: when another cluster's core tokens are a strict subset of this
       cluster's core tokens, that cluster is reported as `broader` (a pillar or
       parent candidate), for example "hiking boots" above "waterproof hiking boots".
    8. Conflict: two or more URLs rank for one cluster. A URL counts only when its
       position is at or better than --conflict-max-position and, if the data has
       impressions, it has at least --conflict-min-impressions.

Limits
    Clusters are lexical, not semantic. The script cannot see synonyms ("email tools"
    vs "email software"), cannot tell that two different wordings return the same
    results, and keeps "running shoes" and "trail running shoes" apart even when one
    page could serve both. Intent labels come from cue
    words only; a bare head term stays "unclear". The broader-topic hint is a token
    subset test, not a topic model. Treat every cluster as a draft and
    confirm it against the live results page before mapping a query to a URL.
    Demand numbers are the user's data, never estimates made here. Keyword Planner
    ranges such as "1K - 10K" load as their lower bound and are reported as a warning.
    Number parsing assumes "." decimal and "," thousands. Python 3.9+, stdlib only.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

# --- Tunable constants (each overridable by a flag) ---------------------------------
DEFAULT_MIN_CLUSTER_SIZE = 2        # clusters below this size are listed as unclustered
DEFAULT_SIMILARITY = 0.8            # Jaccard overlap of core tokens needed to join a seed (near-duplicates only)
DEFAULT_CONFLICT_MIN_IMPRESSIONS = 10   # below this a URL is noise, not a competitor
DEFAULT_CONFLICT_MAX_POSITION = 30.0    # beyond this a URL is not realistically competing
DEFAULT_TOP = 40                    # clusters printed in text mode (JSON always has all)
MIXED_INTENT_MIN_SHARE = 0.25       # second intent label must cover this share to flag a mix
HEADER_SCAN_LINES = 15              # lines searched for the header row (tool preambles)

# --- Visible intent cue table. Cues match whole words or phrases on the normalized query.
# Order of checking: local, transactional, commercial, navigational, informational.
INTENT_ORDER = ("local", "transactional", "commercial", "navigational", "informational")
MODIFIERS = {
    "local": [
        "near me", "nearby", "near by", "open now", "closest", "in my area",
    ],
    "transactional": [
        "buy", "order", "purchase", "coupon", "coupons", "discount", "deal", "deals",
        "cheap", "cheapest", "for sale", "download", "free trial", "demo", "quote",
        "hire", "book", "subscribe", "sign up",
    ],
    "commercial": [
        "best", "top", "review", "reviews", "compare", "comparison", "vs", "versus",
        "alternative", "alternatives", "better than", "pricing", "price", "cost",
        "free", "rated", "recommended", "worth it",
    ],
    "navigational": [
        "login", "log in", "sign in", "signin", "official site", "official website",
        "customer service", "phone number",
    ],
    "informational": [
        "what", "what is", "why", "how", "how to", "who", "when", "where", "guide",
        "tutorial", "tips", "learn", "explained", "definition", "meaning",
        "step by step", "pros and cons",
        "template", "templates", "example", "examples", "checklist", "ideas", "statistics",
    ],
}
# Cue words that label intent but also name the page type, so they stay in the core tokens.
CORE_KEEP = frozenset({
    "template", "templates", "example", "examples", "checklist", "ideas", "statistics",
    "demo", "quote", "deal", "deals", "coupon", "coupons",
})
STOPWORDS = frozenset(
    "a an the of for to in on at by with and or from into is are was be do does did "
    "can i my me your you we our it its this that as".split()
)
# A leading "how to / how do / why" is informational even when a commercial cue follows.
LEAD_INFORMATIONAL = re.compile(r"^(how (to|do|does|can|did)|why)\b")

# --- Column detection (lowercase header text, in order of preference) ---------------
COLUMN_ALIASES = {
    "query": ("query", "top queries", "queries", "keyword", "keywords", "search term",
              "search query", "search terms", "phrase", "term"),
    "volume": ("volume", "search volume", "avg. monthly searches", "avg monthly searches",
               "average monthly searches", "monthly searches", "monthly volume", "sv", "msv"),
    "difficulty": ("difficulty", "keyword difficulty", "kd", "kd %", "kd%", "seo difficulty"),
    "impressions": ("impressions", "impr.", "impr"),
    "clicks": ("clicks",),
    "position": ("position", "average position", "avg. position", "avg position",
                 "avg. impression position", "average impression position",
                 "avg. click position", "average click position", "current position",
                 "rank", "ranking"),
    "url": ("url", "page", "top pages", "landing page", "current url", "ranking url",
            "page url", "target url", "pages"),
}
ROLES = tuple(COLUMN_ALIASES)
TRACKING_PARAMS = re.compile(r"^(utm_|gclid$|fbclid$|msclkid$|mc_)", re.I)

# --- Built-in demo data: synthetic, for showing the script only ---------------------
DEMO_BRAND = "acme"
DEMO_SEARCH_CONSOLE = """Query,Page,Clicks,Impressions,CTR,Position
acme mail login,https://example.com/login,120,400,30%,1.1
acme mail pricing,https://example.com/pricing,40,260,15%,1.8
email marketing software,https://example.com/blog/email-marketing-software-guide,30,1800,1.7%,9.4
email marketing software,https://example.com/features/email-marketing,12,900,1.3%,14.2
best email marketing software,https://example.com/blog/email-marketing-software-guide,18,1100,1.6%,11.0
best email marketing software for small business,https://example.com/blog/email-marketing-software-guide,6,400,1.5%,12.5
free email marketing software,https://example.com/pricing,4,600,0.7%,22.0
email marketing tools,https://example.com/features/email-marketing,9,700,1.3%,16.0
email marketing platform,https://example.com/features/email-marketing,3,250,1.2%,18.0
how to start email marketing,https://example.com/blog/start-email-marketing,25,900,2.8%,6.1
how to start an email marketing campaign,https://example.com/blog/start-email-marketing,14,500,2.8%,7.0
email marketing for beginners,https://example.com/blog/start-email-marketing,11,420,2.6%,8.2
email marketing strategy,https://example.com/blog/email-marketing-strategy,16,640,2.5%,9.0
email marketing strategy 2026,https://example.com/blog/email-marketing-strategy,5,210,2.4%,10.3
cold email templates,https://example.com/blog/cold-email-templates,44,1500,2.9%,5.2
cold email template,https://example.com/blog/cold-email-templates,19,620,3.1%,5.9
cold email examples,https://example.com/blog/cold-email-templates,8,330,2.4%,8.8
how to write a cold email,https://example.com/blog/how-to-write-cold-email,21,780,2.7%,7.4
how to write cold emails that get replies,https://example.com/blog/how-to-write-cold-email,9,350,2.6%,8.1
cold email software,https://example.com/features/cold-outreach,7,300,2.3%,13.0
cold email subject lines,https://example.com/blog/cold-email-subject-lines,15,540,2.8%,7.7
email automation,https://example.com/features/automation,10,520,1.9%,12.0
email automation,https://example.com/blog/email-automation-guide,2,8,25%,41.0
what is email automation,https://example.com/blog/email-automation-guide,13,610,2.1%,9.5
email automation workflows,https://example.com/blog/email-automation-guide,4,190,2.1%,13.4
mailchimp alternatives,https://example.com/compare/mailchimp-alternative,17,480,3.5%,6.6
acme mail vs mailchimp,https://example.com/compare/mailchimp-alternative,22,150,14.7%,1.4
newsletter software,https://example.com/features/newsletters,6,350,1.7%,15.5
email newsletter software,https://example.com/features/newsletters,3,180,1.7%,17.0
average email open rate,https://example.com/blog/email-open-rates,12,460,2.6%,8.9
spf record check,https://example.com/blog/spf-record-guide,5,240,2.1%,14.0
"""
DEMO_KEYWORD_TOOL = """Keyword,Volume,KD
email marketing software,5400,52
best email marketing software,3600,55
email marketing tools,1900,48
email list building,1300,30
email drip campaign,880,24
newsletter templates,720,18
cold email templates,2900,26
how to write a cold email,1600,22
email deliverability checker,590,21
"""


# --- Parsing ------------------------------------------------------------------------
def decode(data: bytes) -> str:
    if data[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return data.decode("utf-16")
    if data[:3] == b"\xef\xbb\xbf":
        return data.decode("utf-8-sig")
    try:
        return data.decode("utf-8")
    except UnicodeDecodeError:
        return data.decode("latin-1")


def header_key(cell: str) -> str:
    return re.sub(r"\s+", " ", cell.replace("\ufeff", "").strip().lower())


def split_cells(line: str, delim: str) -> list[str]:
    return next(csv.reader([line], delimiter=delim))


def find_header(lines: list[str], query_names: tuple[str, ...]):
    """Return (index, delimiter) of the first line whose cells include a query column."""
    for i, line in enumerate(lines[:HEADER_SCAN_LINES]):
        best = None
        for delim in (",", "\t", ";"):
            cells = [header_key(c) for c in split_cells(line, delim)]
            if any(c in query_names for c in cells) and (best is None or len(cells) > best[0]):
                best = (len(cells), delim)
        if best:
            return i, best[1]
    return None


def map_columns(header: list[str], overrides: dict[str, str]) -> dict[str, int]:
    keys = [header_key(h) for h in header]
    found: dict[str, int] = {}
    for role in ROLES:
        names = ([header_key(overrides[role])] if overrides.get(role) else []) + list(COLUMN_ALIASES[role])
        for name in names:
            if name in keys:
                found[role] = keys.index(name)
                break
    return found


_NUM = re.compile(r"^\s*([0-9][0-9,]*\.?[0-9]*|\.[0-9]+)\s*([kKmM]?)\s*%?\s*$")


def parse_number(text: str):
    """Return (value, was_range). Ranges such as '1K - 10K' return the lower bound."""
    s = (text or "").strip()
    if s in ("", "-", "--", "\u2014", "n/a", "N/A", "~", "nan", "None"):
        return None, False
    parts = re.split(r"\s*(?:[-\u2013\u2014]| to )\s*", s, maxsplit=1)
    was_range = len(parts) == 2 and bool(parts[1].strip())
    m = _NUM.match(parts[0])
    if not m:
        return None, False
    value = float(m.group(1).replace(",", ""))
    value *= {"k": 1e3, "m": 1e6}.get(m.group(2).lower(), 1)
    return value, was_range


def normalize_query(text: str) -> str:
    s = unicodedata.normalize("NFKC", text).casefold()
    s = s.replace("\u2019", "").replace("'", "")
    s = re.sub(r"[^\w]+|_", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def normalize_url(text: str) -> str:
    s = (text or "").strip()
    if not s:
        return ""
    parts = urlsplit(s)
    query = urlencode([(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True)
                       if not TRACKING_PARAMS.match(k)])
    path = parts.path.rstrip("/") or ("/" if parts.netloc else "")
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), path, query, ""))


class Pair:
    """Accumulated numbers for one (query, url) pair across rows and files."""
    __slots__ = ("volume", "difficulty", "impressions", "clicks", "pos_sum", "pos_wt")

    def __init__(self):
        self.volume = self.difficulty = self.impressions = self.clicks = None
        self.pos_sum = self.pos_wt = 0.0

    def add(self, volume, difficulty, impressions, clicks, position):
        if volume is not None:
            self.volume = volume if self.volume is None else max(self.volume, volume)
        if difficulty is not None:
            self.difficulty = difficulty if self.difficulty is None else max(self.difficulty, difficulty)
        if impressions is not None:
            self.impressions = (self.impressions or 0) + impressions
        if clicks is not None:
            self.clicks = (self.clicks or 0) + clicks
        if position is not None:
            weight = impressions if impressions else 1.0
            self.pos_sum += position * weight
            self.pos_wt += weight

    @property
    def position(self):
        return self.pos_sum / self.pos_wt if self.pos_wt else None


def load_files(sources, overrides, warnings):
    """sources: list of (label, text). Returns (pairs, file_meta, present_roles)."""
    pairs: dict[tuple[str, str], Pair] = {}
    file_meta, present = [], set()
    range_rows = 0
    for label, text in sources:
        lines = text.splitlines()
        query_names = tuple(([header_key(overrides["query"])] if overrides.get("query") else [])
                            + list(COLUMN_ALIASES["query"]))
        hit = find_header(lines, query_names)
        if not hit:
            sys.exit(f"error: {label}: no query column found in the first {HEADER_SCAN_LINES} lines "
                     f"(looked for: {', '.join(COLUMN_ALIASES['query'])}). Add a header row or pass --col-query.")
        idx, delim = hit
        rows = list(csv.reader(lines[idx:], delimiter=delim))
        cols = map_columns(rows[0], overrides)
        used = skipped = 0
        for row in rows[1:]:
            if not any(c.strip() for c in row):
                continue

            def cell(role):
                i = cols.get(role)
                return row[i] if i is not None and i < len(row) else ""

            nq = normalize_query(cell("query"))
            if not nq:
                skipped += 1
                continue
            nums = {}
            for role in ("volume", "difficulty", "impressions", "clicks", "position"):
                value, was_range = parse_number(cell(role))
                nums[role] = value
                range_rows += was_range
            pair = pairs.setdefault((nq, normalize_url(cell("url"))), Pair())
            pair.add(nums["volume"], nums["difficulty"], nums["impressions"], nums["clicks"], nums["position"])
            used += 1
        present.update(cols)
        file_meta.append({"file": label, "rows_used": used, "rows_skipped": skipped,
                          "columns": {r: rows[0][i].strip() for r, i in cols.items()}})
    if range_rows:
        warnings.append(f"{range_rows} volume/number cells were ranges (for example 1K - 10K); "
                        "the lower bound is used. Treat those volumes as coarse.")
    return pairs, file_meta, present


# --- Intent, core tokens, clustering -------------------------------------------------
def phrase_regex(cues) -> "re.Pattern[str] | None":
    cues = sorted({normalize_query(c) for c in cues if normalize_query(c)}, key=lambda c: (-len(c), c))
    if not cues:
        return None
    return re.compile(r"(?<!\S)(?:" + "|".join(re.escape(c) for c in cues) + r")(?!\S)")


class Lexicon:
    def __init__(self, modifiers, core_keep, stopwords):
        self.intent_re = {k: phrase_regex(modifiers.get(k, [])) for k in INTENT_ORDER}
        keep = {normalize_query(c) for c in core_keep}
        strip = [c for cues in modifiers.values() for c in cues if normalize_query(c) not in keep]
        self.strip_re = phrase_regex(strip)
        self.stopwords = {normalize_query(w) for w in stopwords}

    def intent(self, nq: str) -> str:
        if LEAD_INFORMATIONAL.match(nq):
            return "informational"
        for name in INTENT_ORDER:
            rx = self.intent_re[name]
            if rx and rx.search(nq):
                return name
        return "unclear"

    def core(self, nq: str) -> frozenset:
        stripped = self.strip_re.sub(" ", nq) if self.strip_re else nq
        for text in (stripped, nq):
            tokens = [t for t in text.split() if t not in self.stopwords and not re.fullmatch(r"(19|20)\d\d", t)]
            if tokens:
                return frozenset(stem(t) for t in tokens)
        return frozenset(nq.split())


def stem(token: str) -> str:
    if len(token) > 4 and token.endswith("ies"):
        return token[:-3] + "y"
    if len(token) > 4 and token.endswith("sses"):
        return token[:-2]
    if len(token) > 3 and token.endswith("s") and not token.endswith(("ss", "us", "is")):
        return token[:-1]
    return token


def jaccard(a: frozenset, b: frozenset) -> float:
    return len(a & b) / len(a | b)


def build_queries(pairs):
    queries: dict[str, dict] = {}
    for (nq, url), p in pairs.items():
        q = queries.setdefault(nq, {"query": nq, "volume": None, "difficulty": None,
                                    "impressions": None, "clicks": None, "urls": {}})
        if p.volume is not None:
            q["volume"] = p.volume if q["volume"] is None else max(q["volume"], p.volume)
        if p.difficulty is not None:
            q["difficulty"] = p.difficulty if q["difficulty"] is None else max(q["difficulty"], p.difficulty)
        for field in ("impressions", "clicks"):
            value = getattr(p, field)
            if value is not None:
                q[field] = (q[field] or 0) + value
        if url:
            q["urls"][url] = p
    return queries


def demand_key(q):
    return (-(q["volume"] or 0), -(q["impressions"] or 0), -(q["clicks"] or 0), len(q["query"]), q["query"])


def cluster_queries(queries, lex, similarity):
    ordered = sorted(queries, key=demand_key)
    cores = {q["query"]: lex.core(q["query"]) for q in ordered}
    clusters: list[dict] = []
    index: dict[str, list[int]] = defaultdict(list)
    for q in ordered:
        core = cores[q["query"]]
        scores: dict[int, float] = {}
        for token in core:
            for ci in index[token]:
                if ci not in scores:
                    scores[ci] = jaccard(core, clusters[ci]["core"])
        best = max(scores.items(), key=lambda kv: (kv[1], -kv[0]), default=None)
        if best and best[1] >= similarity:
            clusters[best[0]]["members"].append(q)
        else:
            clusters.append({"core": core, "members": [q]})
            for token in core:
                index[token].append(len(clusters) - 1)
    return clusters


def summarize(members, core, lex, args, has_impressions):
    members = sorted(members, key=demand_key)
    labels = {q["query"]: lex.intent(q["query"]) for q in members}
    mix = Counter(labels.values())
    named = {k: v for k, v in mix.items() if k != "unclear"}
    pool = named or mix
    dominant = max(pool, key=lambda k: (pool[k], -(INTENT_ORDER.index(k) if k in INTENT_ORDER else 99)))
    mixed = len(named) > 1 and sorted(named.values(), reverse=True)[1] / sum(named.values()) >= MIXED_INTENT_MIN_SHARE

    url_stats: dict[str, dict] = {}
    for q in members:
        for url, p in q["urls"].items():
            s = url_stats.setdefault(url, {"url": url, "impressions": None, "clicks": None,
                                           "pos_sum": 0.0, "pos_wt": 0.0, "queries": 0})
            s["queries"] += 1
            for field in ("impressions", "clicks"):
                value = getattr(p, field)
                if value is not None:
                    s[field] = (s[field] or 0) + value
            s["pos_sum"] += p.pos_sum
            s["pos_wt"] += p.pos_wt
    urls = []
    for s in url_stats.values():
        pos = s["pos_sum"] / s["pos_wt"] if s["pos_wt"] else None
        counts = ((pos is None or pos <= args.conflict_max_position)
                  and (not has_impressions or (s["impressions"] or 0) >= args.conflict_min_impressions))
        urls.append({"url": s["url"], "impressions": s["impressions"], "clicks": s["clicks"],
                     "avg_position": None if pos is None else round(pos, 1),
                     "queries": s["queries"], "counts_toward_conflict": counts})
    urls.sort(key=lambda u: (-(u["impressions"] or 0), -(u["clicks"] or 0),
                             u["avg_position"] if u["avg_position"] is not None else 999, u["url"]))
    eligible = [u for u in urls if u["counts_toward_conflict"]]

    def total(field):
        vals = [q[field] for q in members if q[field] is not None]
        return sum(vals) if vals else None

    diffs = [q["difficulty"] for q in members if q["difficulty"] is not None]
    return {
        "primary": members[0]["query"],
        "core_tokens": sorted(core),
        "broader": None,
        "size": len(members),
        "volume_sum": total("volume"),
        "impressions_sum": total("impressions"),
        "clicks_sum": total("clicks"),
        "difficulty_range": [min(diffs), max(diffs)] if diffs else None,
        "dominant_intent": dominant,
        "intent_mix": dict(sorted(mix.items(), key=lambda kv: (-kv[1], kv[0]))),
        "mixed_intent": mixed,
        "queries": [{"query": q["query"], "intent": labels[q["query"]], "volume": q["volume"],
                     "difficulty": q["difficulty"], "impressions": q["impressions"],
                     "clicks": q["clicks"], "urls": sorted(q["urls"])} for q in members],
        "urls": urls,
        "conflict": len(eligible) >= 2,
        "leading_url": (eligible or urls)[0]["url"] if urls else None,
    }


def mark_broader(summaries):
    """Set `broader` to the primary query of the largest cluster whose core is a strict subset."""
    index: dict[str, list[int]] = defaultdict(list)
    for i, c in enumerate(summaries):
        for token in c["core_tokens"]:
            index[token].append(i)
    for i, c in enumerate(summaries):
        core = set(c["core_tokens"])
        hits = Counter(j for token in core for j in index[token])
        parents = [j for j, h in hits.items()
                   if j != i and h == len(summaries[j]["core_tokens"]) < len(core)]
        if parents:
            best = min(parents, key=lambda j: (-len(summaries[j]["core_tokens"]),
                                               -(summaries[j]["volume_sum"] or 0),
                                               -(summaries[j]["impressions_sum"] or 0),
                                               summaries[j]["primary"]))
            c["broader"] = summaries[best]["primary"]


def load_modifiers(path):
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError) as e:
        sys.exit(f"error: cannot read --modifiers {path}: {e}")
    allowed = set(INTENT_ORDER) | {"keep_in_core", "stopwords"}
    if not isinstance(data, dict) or set(data) - allowed or not all(
            isinstance(v, list) and all(isinstance(c, str) for c in v) for v in data.values()):
        sys.exit(f"error: --modifiers must be a JSON object of string lists with keys from: {', '.join(sorted(allowed))}")
    return data


def run(sources, args):
    warnings: list[str] = []
    overrides = {r: getattr(args, f"col_{r}") for r in ROLES}
    pairs, file_meta, present = load_files(sources, overrides, warnings)
    queries = build_queries(pairs)
    if not queries:
        sys.exit("error: no usable query rows found")

    modifiers = {k: list(v) for k, v in MODIFIERS.items()}
    keep, stopwords = set(CORE_KEEP), set(STOPWORDS)
    if args.modifiers:
        custom = load_modifiers(args.modifiers)
        for key, cues in custom.items():
            if key == "keep_in_core":
                keep = set(cues)
            elif key == "stopwords":
                stopwords |= set(cues)
            else:
                modifiers[key] = cues
    lex = Lexicon(modifiers, keep, stopwords)

    brand_rx = None
    if args.brand:
        try:
            brand_rx = re.compile(args.brand, re.I)
        except re.error as e:
            sys.exit(f"error: invalid --brand regex: {e}")
    brand, rest = [], []
    for q in queries.values():
        (brand if brand_rx and brand_rx.search(q["query"]) else rest).append(q)
    if not rest:
        sys.exit("error: every query matched --brand; nothing left to cluster")

    has_impressions = "impressions" in present
    raw = cluster_queries(rest, lex, args.similarity)
    summaries = [summarize(c["members"], c["core"], lex, args, has_impressions) for c in raw]
    mark_broader(summaries)
    key = lambda c: (-(c["volume_sum"] or 0), -(c["impressions_sum"] or 0), -c["size"], c["primary"])
    clustered = sorted((c for c in summaries if c["size"] >= args.min_cluster_size), key=key)
    loose = sorted((c for c in summaries if c["size"] < args.min_cluster_size), key=key)
    for n, c in enumerate(clustered, 1):
        c["id"] = n
    for c in loose:
        c["id"] = None

    if "volume" not in present:
        warnings.append("no volume column in any file: clusters are ordered by impressions, not search volume "
                        "(pass --col-volume if the header is unusual)")
    if not present & {"volume", "impressions", "clicks"}:
        warnings.append("no demand columns at all: clusters are ordered by size")
    if "url" not in present:
        warnings.append("no URL column in any file: ranking-URL and conflict checks are unavailable "
                        "(pass --col-url if the header is unusual)")

    brand_rows = [{"query": q["query"], "impressions": q["impressions"], "clicks": q["clicks"],
                   "volume": q["volume"], "urls": sorted(q["urls"])} for q in sorted(brand, key=demand_key)]
    return {
        "meta": {
            "files": file_meta,
            "queries_after_dedupe": len(queries),
            "brand_queries": len(brand),
            "clusters": len(clustered),
            "unclustered_queries": sum(c["size"] for c in loose),
            "conflicts": sum(c["conflict"] for c in clustered + loose),
            "columns_present": sorted(present - {"query"}),
            "thresholds": {"min_cluster_size": args.min_cluster_size, "similarity": args.similarity,
                           "conflict_min_impressions": args.conflict_min_impressions,
                           "conflict_max_position": args.conflict_max_position},
            "warnings": warnings,
            "note": "Lexical clusters are a draft; confirm each against the live results page before mapping.",
        },
        "clusters": clustered,
        "unclustered": loose,
        "brand": brand_rows,
    }


# --- Output --------------------------------------------------------------------------
def n(value) -> str:
    return "-" if value is None else f"{value:,.0f}"


def intent_text(c) -> str:
    return ", ".join(f"{k} {v}" for k, v in c["intent_mix"].items())


def render(report, top, demo) -> str:
    m, out = report["meta"], []
    if demo:
        out.append("DEMO: synthetic sample data for the fictional site example.com. Numbers are not real.\n")
    out.append("Keyword clusters (draft: confirm each against the live results page before mapping)")
    out.append(f"Queries after dedupe: {m['queries_after_dedupe']}   Brand queries separated: {m['brand_queries']}   "
               f"Clusters: {m['clusters']}   Unclustered queries: {m['unclustered_queries']}   "
               f"URL conflicts: {m['conflicts']}")
    out.append("Files: " + "; ".join(f"{f['file']} ({f['rows_used']} rows)" for f in m["files"]))
    for w in m["warnings"]:
        out.append(f"Warning: {w}")
    out.append("")

    for c in report["clusters"][:top]:
        flags = (["CONFLICT"] if c["conflict"] else []) + (["MIXED INTENT"] if c["mixed_intent"] else [])
        out.append(f"#{c['id']}  \"{c['primary']}\"  [{c['dominant_intent']}]  " + "  ".join(flags))
        demand = [f"queries {c['size']}"]
        if c["volume_sum"] is not None:
            demand.append(f"volume {n(c['volume_sum'])}")
        if c["impressions_sum"] is not None:
            demand.append(f"impressions {n(c['impressions_sum'])}")
        if c["clicks_sum"] is not None:
            demand.append(f"clicks {n(c['clicks_sum'])}")
        if c["difficulty_range"]:
            lo, hi = c["difficulty_range"]
            demand.append(f"difficulty {n(lo)}" + (f"-{n(hi)}" if hi != lo else ""))
        out.append("    " + "   ".join(demand))
        out.append(f"    intent mix: {intent_text(c)}")
        if c["broader"]:
            out.append(f"    narrower than: \"{c['broader']}\" (pillar candidate)")
        out.append("    queries: " + "; ".join(q["query"] for q in c["queries"][:8])
                   + (f"; +{c['size'] - 8} more" if c["size"] > 8 else ""))
        if c["urls"]:
            for u in c["urls"][:5]:
                note = "" if u["counts_toward_conflict"] else "  (minor, not counted)"
                pos = "-" if u["avg_position"] is None else f"{u['avg_position']}"
                out.append(f"    url: {u['url']}  impressions {n(u['impressions'])}  avg position {pos}  "
                           f"queries {u['queries']}{note}")
            if c["conflict"]:
                out.append("    -> two or more URLs rank for this cluster: choose one owner, "
                           "then merge, differentiate, or redirect the other")
        elif "url" in m["columns_present"]:
            out.append("    no URL ranks for this cluster in the data: gap candidate")
        out.append("")
    if len(report["clusters"]) > top:
        out.append(f"... {len(report['clusters']) - top} more clusters (raise --top or use --json)\n")

    if report["unclustered"]:
        out.append(f"UNCLUSTERED ({m['unclustered_queries']} queries below --min-cluster-size "
                   f"{m['thresholds']['min_cluster_size']}; they may still deserve their own page)")
        for c in report["unclustered"][:top]:
            q = c["queries"][0]
            bits = [q["intent"]] + ([f"volume {n(q['volume'])}"] if q["volume"] is not None else []) \
                + ([f"impressions {n(q['impressions'])}"] if q["impressions"] is not None else []) \
                + ([f"{len(c['urls'])} URL(s)"] if c["urls"] else [])
            out.append(f"    {q['query']}  [{', '.join(bits)}]" + ("  CONFLICT" if c["conflict"] else "")
                       + (f"  narrower than \"{c['broader']}\"" if c["broader"] else ""))
        if len(report["unclustered"]) > top:
            out.append(f"    ... {len(report['unclustered']) - top} more (use --json)")
        out.append("")

    if report["brand"]:
        out.append(f"BRAND QUERIES ({len(report['brand'])}, not clustered)")
        for b in report["brand"][:top]:
            bits = ([f"volume {n(b['volume'])}"] if b["volume"] is not None else []) \
                + ([f"impressions {n(b['impressions'])}"] if b["impressions"] is not None else []) \
                + ([f"clicks {n(b['clicks'])}"] if b["clicks"] is not None else [])
            out.append(f"    {b['query']}  [{', '.join(bits)}]  " + ", ".join(b["urls"]))
        out.append("")
    return "\n".join(out).rstrip() + "\n"


def parse_args(argv=None):
    p = argparse.ArgumentParser(
        description="Cluster keyword CSV exports into draft topics with intent labels and URL conflict flags.")
    p.add_argument("files", nargs="*", help="keyword CSV files (Search Console, Bing, Keyword Planner, Ahrefs, Semrush, ...)")
    p.add_argument("--demo", action="store_true", help="run on built-in synthetic sample data")
    p.add_argument("--json", action="store_true", help="print JSON instead of text")
    p.add_argument("--brand", metavar="REGEX", help="regex for brand queries, matched against the normalized query; "
                   "matches are reported separately and not clustered")
    p.add_argument("--min-cluster-size", type=int, default=DEFAULT_MIN_CLUSTER_SIZE, metavar="N",
                   help=f"clusters smaller than N are listed as unclustered (default {DEFAULT_MIN_CLUSTER_SIZE}; 1 keeps every query)")
    p.add_argument("--similarity", type=float, default=DEFAULT_SIMILARITY, metavar="J",
                   help=f"Jaccard overlap of core tokens needed to join a cluster, 0-1 (default {DEFAULT_SIMILARITY}); "
                        "lower merges looser variants, 1 merges only identical cores")
    p.add_argument("--conflict-min-impressions", type=int, default=DEFAULT_CONFLICT_MIN_IMPRESSIONS, metavar="N",
                   help=f"URLs below N impressions do not count toward a conflict (default {DEFAULT_CONFLICT_MIN_IMPRESSIONS}; "
                        "ignored when the data has no impressions)")
    p.add_argument("--conflict-max-position", type=float, default=DEFAULT_CONFLICT_MAX_POSITION, metavar="P",
                   help=f"URLs ranking worse than P do not count toward a conflict (default {DEFAULT_CONFLICT_MAX_POSITION:g})")
    p.add_argument("--modifiers", metavar="FILE",
                   help="JSON file replacing cue lists: keys local, transactional, commercial, navigational, informational, "
                        "keep_in_core (replace) and stopwords (extend)")
    p.add_argument("--top", type=int, default=DEFAULT_TOP, metavar="N",
                   help=f"clusters printed in text mode (default {DEFAULT_TOP}); JSON always lists all")
    for role in ROLES:
        p.add_argument(f"--col-{role}", metavar="HEADER", help=f"header name of the {role} column")
    args = p.parse_args(argv)
    if args.demo == bool(args.files):
        p.error("give one or more CSV files, or --demo (not both)")
    if not 0 < args.similarity <= 1:
        p.error("--similarity must be above 0 and at most 1")
    if args.min_cluster_size < 1:
        p.error("--min-cluster-size must be at least 1")
    return args


def main(argv=None) -> int:
    args = parse_args(argv)
    if args.demo:
        sources = [("demo-search-console", DEMO_SEARCH_CONSOLE), ("demo-keyword-tool", DEMO_KEYWORD_TOOL)]
        args.brand = args.brand or DEMO_BRAND
    else:
        sources = []
        for path in args.files:
            try:
                with open(path, "rb") as f:
                    sources.append((path, decode(f.read())))
            except OSError as e:
                sys.exit(f"error: cannot read {path}: {e.strerror}")
    report = run(sources, args)
    if args.json:
        json.dump(report, sys.stdout, indent=2, ensure_ascii=False)
        sys.stdout.write("\n")
    else:
        sys.stdout.write(render(report, args.top, args.demo))
    return 0


if __name__ == "__main__":
    sys.exit(main())
