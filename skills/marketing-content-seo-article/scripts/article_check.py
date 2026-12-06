#!/usr/bin/env python3
"""Check one article (Markdown or HTML) against its target query and an optional brief.

Usage:
    python3 article_check.py draft.md --keyword "descale a kettle"
    python3 article_check.py page.html --keyword "descale a kettle" --slug descale-a-kettle
    python3 article_check.py draft.md --keyword "..." --title "..." --meta-description "..." --brief brief.json
    cat draft.md | python3 article_check.py - --keyword "..."
    python3 article_check.py --demo [--json]

Every check returns pass, warn, fail, or skip (input not supplied) with the evidence behind it.
There is no keyword-density figure and no overall "SEO score": a clean run says the page has
no mechanical faults, not that it deserves to rank. Exit code 1 when any check fails, 2 on
bad input. Stdlib only, no network. English plural matching only; terms match on word stems,
so synonyms are not detected: judge a failed term match by hand.
"""
from __future__ import annotations

import argparse
import html as htmllib
import json
import re
import sys
import unicodedata
from dataclasses import dataclass, field
from typing import NoReturn
from html.parser import HTMLParser
from urllib.parse import urlparse

# --- Thresholds. Each is a heuristic with a stated reason; override by flag. ---------------
# Google sets no length limit for titles or snippets and truncates by display width, so these
# are rules of thumb for the usual desktop width, not Google limits.
TITLE_MIN = 30   # below this a title rarely says what the page is about
TITLE_MAX = 60   # above this a title is often cut off in results
META_MIN = 70    # below this a description rarely summarizes the page
META_MAX = 160   # above this a description is often cut off in results
INTRO_WORDS = 100            # where the query terms should already appear
PARA_MAX_WORDS = 120         # a paragraph this long is a wall of text on a phone
SENTENCE_MAX_WORDS = 40      # a sentence this long is hard to parse on one read
ANSWER_SENTENCE_MAX_WORDS = 30  # a direct answer is shorter than the general sentence limit
INTERNAL_LINKS_MIN = 1       # Google names no ideal count; zero means no contextual internal link
MATCH_RATIO = 0.6            # share of a required heading's terms a real heading must contain
BODY_MATCH_RATIO = 0.8       # stricter share when the match is body text, not a heading
MAX_EVIDENCE_LINES = 8       # text output cap per check; --json keeps everything

STOPWORDS = frozenset(
    "a an the to for of in on and or with is are do does how what why when vs at by from my your i".split()
)

# Visible lists: edit them to fit the house style. Matching ignores case and curly quotes.
FILLER_PHRASES = (
    "in today's fast-paced world", "in today's digital age", "in today's world",
    "it goes without saying", "needless to say", "at the end of the day",
    "when it comes to", "it is important to note", "it's important to note",
    "it is worth noting", "it's worth noting", "in this article, we will", "in this article we will",
    "in this blog post", "in this guide, we will", "without further ado", "let's dive in",
    "let's dive into", "dive deep", "delve into", "ever-evolving", "ever-changing landscape",
    "in the world of", "unlock the power", "take it to the next level", "look no further",
    "whether you're a beginner or", "in conclusion", "as we all know", "last but not least",
)
UNSUPPORTED_SUPERLATIVES = (
    "best", "#1", "number one", "top-rated", "leading", "world-class", "unmatched", "unrivaled",
    "unbeatable", "revolutionary", "cutting-edge", "state-of-the-art", "game-changing",
    "game-changer", "industry-leading", "second to none", "guaranteed", "the only", "perfect",
    "ultimate",
)
OPENERS = (
    "in this section", "in this article", "before we", "let's", "let us", "when it comes to",
    "it is important to", "it's important to", "as you may know", "have you ever",
    "you might be wondering", "first of all", "to begin with", "there are many", "there are several",
)
GENERIC_ANCHORS = frozenset(
    "here click here read more learn more more this this link this article this post this page "
    "link website check it out".split()
) | {"click here", "read more", "learn more", "this link", "this article", "this post", "this page", "check it out"}
GENERIC_ALT = frozenset("image photo picture img screenshot graphic untitled".split())
QUESTION_STARTERS = frozenset(
    "what why when where which who how can could do does did is are should will would".split()
)

CLAIM_PATTERNS = (
    (re.compile(r"\b\d+(?:\.\d+)?\s?(?:%|percent\b)", re.I), "percentage"),
    (re.compile(
        r"\b(?:studies|research|surveys?|reports?|data|experts?|analysts?|scientists?)\s+"
        r"(?:show|shows|showed|suggest|suggests|found|find|indicates?|says?|confirm\w*)\b", re.I),
     "attributed finding"),
    (re.compile(r"\baccording to\b", re.I), "attribution"),
)
PLACEHOLDER_PATTERNS = (
    re.compile(r"\[(?:SOURCE NEEDED|AUTHOR TO ADD|VERIFY|INSERT|CITATION NEEDED)\b[^\]]*\]", re.I),
    re.compile(r"\b(?:TODO|TBD)\b"),
    re.compile(r"\blorem ipsum\b", re.I),
    re.compile(r"\bXX+\s?%"),
)
AUTHOR_RE = re.compile(r"\b(?:[Bb]y|[Ww]ritten by|[Rr]eviewed by|[Aa]uthor:?)\s+[A-Z][a-z]+")
DATE_RE = re.compile(r"\b(?:updated|published|posted|last modified|reviewed)\b", re.I)
ABBREV_RE = re.compile(r"\b(?:e\.g|i\.e|vs|etc|approx|fig|dr|mr|mrs|ms|st|inc|ltd|u\.s|u\.k)\.", re.I)
WORD_RE = re.compile(r"[^\W_]+(?:['\u2019-][^\W_]+)*")


def die(message: str) -> NoReturn:
    print(f"error: {message}", file=sys.stderr)
    sys.exit(2)


def plural(n: int, noun: str) -> str:
    return f"{n} {noun}" + ("" if n == 1 else "s")


# --- Text helpers ------------------------------------------------------------------------
def fold(text: str) -> str:
    norm = unicodedata.normalize("NFKD", text)
    return "".join(c for c in norm if not unicodedata.combining(c)).lower()


def stem(word: str) -> str:
    if len(word) > 4 and word.endswith("ies"):
        return word[:-3] + "y"
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    return word


def stems(text: str) -> list[str]:
    return [stem(t) for t in re.findall(r"[^\W_]+", fold(text))]


def query_terms(text: str) -> list[str]:
    raw = re.findall(r"[^\W_]+", fold(text))
    kept = [stem(t) for t in raw if t not in STOPWORDS] or [stem(t) for t in raw]
    return list(dict.fromkeys(kept))


def terms_in(text: str, terms: list[str]) -> tuple[list[str], list[str]]:
    have = set(stems(text))
    return [t for t in terms if t in have], [t for t in terms if t not in have]


def collapse(text: str) -> str:
    return re.sub(r"\s+", " ", htmllib.unescape(text)).strip()


def snip(text: str, n: int = 70) -> str:
    text = collapse(text)
    return text if len(text) <= n else text[: n - 1].rstrip() + "\u2026"


def words(text: str) -> list[str]:
    return WORD_RE.findall(text)


def straight(text: str) -> str:
    return text.replace("\u2019", "'").replace("\u2018", "'").replace("\u201c", '"').replace("\u201d", '"')


def sentences(text: str) -> list[str]:
    protected = ABBREV_RE.sub(lambda m: m.group(0).replace(".", "\u2024"), text)
    parts = re.split(r"(?<=[.!?])[\"')\]]*\s+(?=[\"'(\[]?[A-Z0-9])", protected)
    return [p.replace("\u2024", ".").strip() for p in parts if p.strip()]


def is_question(text: str) -> bool:
    t = text.strip()
    first = fold(t.split()[0]) if t.split() else ""
    return t.endswith("?") or (first in QUESTION_STARTERS and len(t.split()) >= 3)


# --- Document model ----------------------------------------------------------------------
@dataclass
class Block:
    kind: str  # h, p, li, table, quote
    text: str
    level: int = 0
    links: int = 0


@dataclass
class Image:
    src: str
    alt: "str | None"  # None = attribute absent


@dataclass
class Doc:
    fmt: str
    blocks: list = field(default_factory=list)
    images: list = field(default_factory=list)
    links: list = field(default_factory=list)  # (href, anchor text)
    title: "str | None" = None
    meta: "str | None" = None
    slug: "str | None" = None
    canonical: "str | None" = None
    has_author: bool = False
    has_date: bool = False
    has_front_matter: bool = False

    def prose(self) -> list:
        return [b for b in self.blocks if b.kind in ("p", "li", "quote")]


# --- Markdown reader ---------------------------------------------------------------------
IMG_MD = r"!\[([^\]]*)\]\(\s*<?([^)\s>]*)>?(?:\s+(?:\"[^\"]*\"|'[^']*'))?\s*\)"
LINK_MD = r"\[([^\]]*)\]\(\s*<?([^)\s>]*)>?(?:\s+(?:\"[^\"]*\"|'[^']*'))?\s*\)"
LINKED_IMG_MD = re.compile(r"\[\s*" + IMG_MD + r"\s*\]\(\s*<?([^)\s>]*)>?[^)]*\)")
IMG_MD_RE = re.compile(IMG_MD)
LINK_MD_RE = re.compile(LINK_MD)
REF_LINK_RE = re.compile(r"\[([^\]]+)\]\[([^\]]*)\]")
AUTOLINK_RE = re.compile(r"<(https?://[^>\s]+)>")
IMG_HTML_RE = re.compile(r"<img\b[^>]*>", re.I)
A_HTML_RE = re.compile(r"<a\b([^>]*)>(.*?)</a\s*>", re.I | re.S)
ATTR_RE = re.compile(r"([a-zA-Z_:][-\w:.]*)\s*(?:=\s*(?:\"([^\"]*)\"|'([^']*)'|([^\s>]+)))?")


def html_attrs(fragment: str) -> dict:
    out = {}
    for m in ATTR_RE.finditer(fragment):
        out[m.group(1).lower()] = next((g for g in m.groups()[1:] if g is not None), "")
    return out


def md_inline(text: str, doc: Doc, refs: dict) -> tuple[str, int]:
    """Return plain text and the number of links found; record images and links on doc."""
    count = 0

    def linked_img(m):
        nonlocal count
        doc.images.append(Image(m.group(2), m.group(1)))
        doc.links.append((m.group(3), m.group(1)))
        count += 1
        return " "

    def img(m):
        doc.images.append(Image(m.group(2), m.group(1)))
        return " "

    def img_html(m):
        a = html_attrs(m.group(0)[4:])
        doc.images.append(Image(a.get("src", ""), a.get("alt")))
        return " "

    def a_html(m):
        nonlocal count
        doc.links.append((html_attrs(m.group(1)).get("href", ""), collapse(re.sub(r"<[^>]+>", " ", m.group(2)))))
        count += 1
        return m.group(2)

    def link(m):
        nonlocal count
        doc.links.append((m.group(2), m.group(1)))
        count += 1
        return m.group(1)

    def autolink(m):
        nonlocal count
        doc.links.append((m.group(1), m.group(1)))
        count += 1
        return m.group(1)

    def ref(m):
        nonlocal count
        key = (m.group(2) or m.group(1)).lower()
        if key not in refs:
            return m.group(0)
        doc.links.append((refs[key], m.group(1)))
        count += 1
        return m.group(1)

    text = LINKED_IMG_MD.sub(linked_img, text)
    text = IMG_MD_RE.sub(img, text)
    text = IMG_HTML_RE.sub(img_html, text)
    text = A_HTML_RE.sub(a_html, text)
    text = LINK_MD_RE.sub(link, text)
    text = REF_LINK_RE.sub(ref, text)
    text = AUTOLINK_RE.sub(autolink, text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\[\^[^\]]+\]", "", text)
    text = re.sub(r"[*`~]+|(?<!\w)_+|_+(?!\w)", "", text)
    return collapse(text), count


def parse_front_matter(lines: list) -> dict:
    out = {}
    for line in lines:
        m = re.match(r"^([A-Za-z_][\w-]*)\s*:\s*(.*)$", line)
        if m:
            out[m.group(1).lower()] = m.group(2).strip().strip("\"'")
    return out


def parse_markdown(raw: str) -> Doc:
    doc = Doc("markdown")
    lines = raw.splitlines()
    i = 0
    if lines and lines[0].strip() == "---":
        for j in range(1, len(lines)):
            if lines[j].strip() in ("---", "..."):
                front = parse_front_matter(lines[1:j])
                doc.has_front_matter = True
                doc.title = front.get("title")
                doc.meta = front.get("description")
                doc.slug = front.get("slug")
                doc.has_author = bool(front.get("author"))
                doc.has_date = any(k in front for k in ("date", "updated", "lastmod", "modified", "published", "datemodified"))
                i = j + 1
                break
    refs = {}
    for line in lines[i:]:
        m = re.match(r"^\s{0,3}\[([^\]^]+)\]:\s*<?(\S+?)>?(?:\s+.*)?$", line)
        if m:
            refs[m.group(1).lower()] = m.group(2)

    para: list = []
    in_code = False

    def add(kind, text, level=0, merge=False):
        plain, n = md_inline(text, doc, refs)
        if merge and doc.blocks and doc.blocks[-1].kind == kind:
            last = doc.blocks[-1]
            last.text = collapse(last.text + " " + plain)
            last.links += n
        elif plain or kind == "h":
            doc.blocks.append(Block(kind, plain, level, n))

    def flush():
        nonlocal para
        if para:
            add("p", " ".join(para))
            para = []

    prev_kind = ""
    for line in lines[i:]:
        s = line.strip()
        if re.match(r"^\s{0,3}(```|~~~)", line):
            flush()
            in_code = not in_code
            continue
        if in_code:
            continue
        if not s:
            flush()
            prev_kind = ""
            continue
        if re.match(r"^\s{0,3}\[[^\]^]+\]:\s*\S+", line):
            continue
        m = re.match(r"^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$", line)
        if m:
            flush()
            add("h", m.group(2), len(m.group(1)))
            prev_kind = "h"
            continue
        if para and re.match(r"^\s{0,3}=+\s*$", line):
            add("h", " ".join(para), 1)
            para = []
            continue
        if para and re.match(r"^\s{0,3}-{2,}\s*$", line):
            add("h", " ".join(para), 2)
            para = []
            continue
        if re.match(r"^\s{0,3}([-*_])(\s*\1){2,}\s*$", line):
            flush()
            continue
        m = re.match(r"^\s{0,3}(?:[-*+]|\d+[.)])\s+(.*)$", line)
        if m:
            flush()
            add("li", m.group(1))
            prev_kind = "li"
            continue
        if line[:1] in (" ", "\t") and prev_kind == "li" and not para:
            add("li", s, merge=True)
            continue
        if s.startswith("|"):
            flush()
            if prev_kind != "table":
                doc.blocks.append(Block("table", ""))
            prev_kind = "table"
            md_inline(s, doc, refs)
            continue
        if s.startswith(">"):
            flush()
            add("quote", s.lstrip("> ").strip(), merge=prev_kind == "quote")
            prev_kind = "quote"
            continue
        prev_kind = "p"
        para.append(s)
    flush()
    return doc


# --- HTML reader -------------------------------------------------------------------------
class HtmlReader(HTMLParser):
    SKIP = frozenset({"nav", "footer", "aside", "script", "style", "noscript", "template", "pre", "svg", "form"})
    TEXT_BLOCKS = frozenset({"p", "li", "blockquote", "figcaption", "dt", "dd"})
    HEADINGS = frozenset({"h1", "h2", "h3", "h4", "h5", "h6"})

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.doc = Doc("html")
        self.skip = 0
        self.table = 0
        self.in_title = False
        self.title_parts: list = []
        self.cur: "dict | None" = None
        self.link: "list | None" = None

    def flush(self) -> None:
        cur, self.cur = self.cur, None
        if not cur:
            return
        text = collapse(" ".join(cur["parts"]))
        if text or cur["kind"] == "h":
            self.doc.blocks.append(Block(cur["kind"], text, cur["level"], cur["links"]))

    def start(self, tag: str, kind: str, level: int = 0) -> None:
        self.flush()
        self.cur = {"tag": tag, "kind": kind, "level": level, "parts": [], "links": 0}

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v if v is not None else "") for k, v in attrs}
        d = self.doc
        if tag == "title":
            self.in_title = True
            return
        if tag == "meta":
            name = a.get("name", "").lower()
            if name == "description":
                d.meta = a.get("content", "")
            elif name == "author" and a.get("content"):
                d.has_author = True
            return
        if tag == "link":
            if "canonical" in a.get("rel", "").lower().split():
                d.canonical = a.get("href", "")
            return
        if tag in self.SKIP:
            self.skip += 1
            return
        if self.skip:
            return
        cls = (a.get("class", "") + " " + a.get("rel", "") + " " + a.get("itemprop", "")).lower()
        if "author" in cls or "byline" in cls:
            d.has_author = True
        if tag == "time":
            d.has_date = True
        elif tag in self.HEADINGS:
            self.start(tag, "h", int(tag[1]))
        elif tag in self.TEXT_BLOCKS and not self.table:
            if tag == "p" and self.cur and self.cur["kind"] in ("li", "quote"):
                return
            self.start(tag, "quote" if tag == "blockquote" else "li" if tag in ("li", "dt", "dd") else "p")
        elif tag == "table":
            self.flush()
            self.table += 1
            if self.table == 1:
                d.blocks.append(Block("table", ""))
        elif tag == "a" and "href" in a:
            self.link = [a["href"], []]
        elif tag == "img":
            alt = a["alt"] if "alt" in a else None
            d.images.append(Image(a.get("src", ""), alt))
            if self.link is not None:
                self.link[1].append(alt or "")
        elif tag == "br" and self.cur:
            self.cur["parts"].append(" ")

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
            self.doc.title = collapse("".join(self.title_parts))
            return
        if tag in self.SKIP:
            self.skip = max(0, self.skip - 1)
            return
        if self.skip:
            return
        if tag == "table":
            self.table = max(0, self.table - 1)
        elif tag == "a" and self.link is not None:
            href, parts = self.link
            self.doc.links.append((href, collapse(" ".join(parts))))
            if self.cur:
                self.cur["links"] += 1
            self.link = None
        if self.cur and tag == self.cur["tag"]:
            self.flush()

    def handle_data(self, data):
        if self.in_title:
            self.title_parts.append(data)
            return
        if self.skip:
            return
        if self.link is not None:
            self.link[1].append(data)
        if self.cur and not self.table:
            self.cur["parts"].append(data)


def parse_html(raw: str) -> Doc:
    reader = HtmlReader()
    reader.feed(raw)
    reader.close()
    reader.flush()
    return reader.doc


def detect_format(raw: str, name: str, forced: str) -> str:
    if forced != "auto":
        return forced
    if name.lower().endswith((".html", ".htm")):
        return "html"
    head = raw.lstrip()[:200].lower()
    return "html" if re.match(r"<(!doctype html|html|head|body|article|main|h[1-6]\b|p\b)", head) else "markdown"


# --- Checks ------------------------------------------------------------------------------
def result(cid: str, label: str, status: str, evidence: "list | None" = None) -> dict:
    return {"id": cid, "label": label, "status": status, "evidence": evidence or []}


def sections(doc: Doc):
    """Yield (nearest heading text, block) for every block."""
    heading = "(before the first heading)"
    for b in doc.blocks:
        if b.kind == "h":
            heading = b.text
        yield heading, b


def check_h1(doc: Doc) -> dict:
    h1 = [b.text for b in doc.blocks if b.kind == "h" and b.level == 1]
    if len(h1) == 1:
        return result("h1_count", "One H1", "pass", [f'H1: "{snip(h1[0], 90)}"'])
    if not h1:
        if doc.fmt == "markdown" and doc.title:
            return result("h1_count", "One H1", "warn", [
                f'no H1 in the body; front matter title is "{snip(doc.title, 90)}"',
                "confirm the template renders the title as the single H1"])
        return result("h1_count", "One H1", "fail", ["no H1 found"])
    return result("h1_count", "One H1", "fail", [f"{len(h1)} H1 headings, expected 1"] + [f'H1: "{snip(t, 90)}"' for t in h1])


def check_heading_order(doc: Doc) -> dict:
    heads = [b for b in doc.blocks if b.kind == "h"]
    if not heads:
        return result("heading_order", "Heading order without skips", "warn", ["no headings found"])
    prev, faults = 1, []
    for b in heads:
        if not b.text:
            faults.append(f"empty H{b.level} heading")
        if b.level > prev + 1:
            faults.append(f'H{prev} -> H{b.level} skips a level at "{snip(b.text, 60)}"')
        prev = b.level
    outline = " > ".join(f"H{b.level}" for b in heads[:20])
    if faults:
        return result("heading_order", "Heading order without skips", "fail", faults + [f"outline: {outline}"])
    return result("heading_order", "Heading order without skips", "pass", [f"{len(heads)} headings, outline: {outline}"])


def kw_check(cid: str, label: str, text: "str | None", terms: list, where: str, miss_status: str) -> dict:
    if not text:
        return result(cid, label, "skip", [f"no {where} available; supply it with the matching flag or include it in the file"])
    found, missing = terms_in(text, terms)
    evidence = [f'{where}: "{snip(text, 110)}"',
                f"query terms found: {', '.join(found) or 'none'}; missing: {', '.join(missing) or 'none'} (word-stem match)"]
    if not missing:
        return result(cid, label, "pass", evidence)
    return result(cid, label, miss_status if not found else "warn", evidence)


def check_title_terms(title, terms, keyword) -> dict:
    res = kw_check("kw_title", "Query terms in title", title, terms, "title", "fail")
    if res["status"] in ("pass", "warn") and title:
        counts = {}
        for s in stems(title):
            counts[s] = counts.get(s, 0) + 1
        repeated = [t for t in terms if counts.get(t, 0) >= 3]
        if repeated:
            res["status"] = "warn"
            res["evidence"].append(f"term repeated 3+ times in the title: {', '.join(repeated)}; Google advises against repeating phrases")
        phrase = fold(keyword).strip() in fold(title)
        res["evidence"].append(f"exact phrase in title: {'yes' if phrase else 'no'} (not required)")
    return res


def check_intro(doc: Doc, terms: list, n: int) -> dict:
    ws: list = []
    for b in doc.prose():
        ws.extend(b.text.split())
        if len(ws) >= n:
            break
    intro = " ".join(ws[:n])
    res = kw_check("kw_intro", f"Query terms in first {n} words", intro, terms, f"first {n} words", "warn")
    if not intro:
        res = result("kw_intro", f"Query terms in first {n} words", "warn", ["no body text found"])
    return res


def check_slug(slug: "str | None", terms: list) -> dict:
    if not slug:
        return result("kw_slug", "Query terms in slug", "skip", ["no slug supplied; pass --slug, front matter slug, or a canonical link"])
    seg = [p for p in urlparse(slug).path.split("/") if p]
    last = re.sub(r"\.\w+$", "", seg[-1]) if seg else slug
    found, missing = terms_in(last.replace("-", " ").replace("_", " "), terms)
    evidence = [f'slug: "{last}"', f"query terms found: {', '.join(found) or 'none'}; missing: {', '.join(missing) or 'none'}"]
    if missing:
        evidence.append("on a live URL, change a slug only with a 301 and updated internal links")
    return result("kw_slug", "Query terms in slug", "warn" if missing else "pass", evidence)


def length_check(cid: str, label: str, text: "str | None", lo: int, hi: int, what: str, missing: str) -> dict:
    if text is None:
        return result(cid, label, "skip", [f"no {what} supplied"])
    n = len(text.strip())
    if n == 0:
        return result(cid, label, "warn", [f"{what} is empty; {missing}"])
    ev = [f"{n} characters (range {lo}-{hi}; a rule of thumb for display width, not a Google limit)"]
    return result(cid, label, "pass" if lo <= n <= hi else "warn", ev)


def check_answer_first(doc: Doc, opts) -> dict:
    label = "Answer-first opening under question headings"
    qs, faults, ok = 0, [], 0
    for i, b in enumerate(doc.blocks):
        if not (b.kind == "h" and b.level >= 2 and is_question(b.text)):
            continue
        qs += 1
        nxt = doc.blocks[i + 1] if i + 1 < len(doc.blocks) else None
        if nxt is None or nxt.kind == "h":
            faults.append(f'"{snip(b.text, 60)}": no text before the next heading')
            continue
        if nxt.kind in ("li", "table"):
            ok += 1
            continue
        first = sentences(nxt.text)[0] if nxt.text else ""
        opener = next((o for o in OPENERS if straight(first.lower()).startswith(o)), None)
        n = len(words(first))
        if opener:
            faults.append(f'"{snip(b.text, 60)}": opens with "{opener}" instead of the answer')
        elif n > opts.answer_sentence_max:
            faults.append(f'"{snip(b.text, 60)}": first sentence has {n} words (limit {opts.answer_sentence_max}): "{snip(first, 70)}"')
        else:
            ok += 1
    if not qs:
        return result("answer_first", label, "skip", ["no question headings (H2 or lower) found"])
    status = "warn" if faults else "pass"
    return result("answer_first", label, status, faults + [f"{ok} of {qs} question headings open with a direct answer"])


def check_paragraphs(doc: Doc, limit: int) -> dict:
    label = "Paragraph length outliers"
    paras = [(h, b) for h, b in sections(doc) if b.kind == "p"]
    long = [(h, b, len(words(b.text))) for h, b in paras if len(words(b.text)) > limit]
    if not paras:
        return result("paragraph_length", label, "skip", ["no paragraphs found"])
    ev = [f'under "{snip(h, 40)}": {n} words, "{snip(b.text, 50)}"' for h, b, n in long]
    ev.append(f"{len(paras)} paragraphs, limit {limit} words")
    return result("paragraph_length", label, "warn" if long else "pass", ev)


def check_sentences(doc: Doc, limit: int) -> dict:
    label = "Sentence length outliers"
    long, total = [], 0
    for h, b in sections(doc):
        if b.kind not in ("p", "li", "quote"):
            continue
        for s in sentences(b.text):
            total += 1
            n = len(words(s))
            if n > limit:
                long.append(f'under "{snip(h, 40)}": {n} words, "{snip(s, 60)}"')
    if not total:
        return result("sentence_length", label, "skip", ["no sentences found"])
    return result("sentence_length", label, "warn" if long else "pass", long + [f"{total} sentences, limit {limit} words"])


def link_kind(href: str, host: str) -> "str | None":
    h = href.strip()
    if not h or h.startswith(("#", "mailto:", "tel:", "javascript:", "data:")):
        return None
    p = urlparse(h)
    if p.scheme in ("http", "https") or h.startswith("//"):
        return "internal" if host and p.netloc.lower().removeprefix("www.") == host else "external"
    return "internal"


def check_links(doc: Doc, host: str, min_internal: int) -> list:
    internal = [(h, t) for h, t in doc.links if link_kind(h, host) == "internal"]
    external = [(h, t) for h, t in doc.links if link_kind(h, host) == "external"]
    note = "" if host else " (no --site-host or canonical: absolute links count as external)"
    out = []
    ev = [f'{h} "{snip(t, 40)}"' for h, t in internal[:6]]
    out.append(result("internal_links", "Internal links", "pass" if len(internal) >= min_internal else "warn",
                      [f"{plural(len(internal), 'internal link')} (minimum {min_internal}; Google names no ideal count){note}"] + ev))
    ev = [f'{h} "{snip(t, 40)}"' for h, t in external[:6]]
    if external:
        out.append(result("external_links", "External links", "pass", [plural(len(external), "external link")] + ev))
    else:
        out.append(result("external_links", "External links", "warn", [
            "0 external links; link the primary source for every statistic, rule, or quote the article uses"]))
    bad = [f'{h} "{t}"' for h, t in doc.links
           if link_kind(h, host) and (not t.strip() or fold(t).strip(" .,:;!") in GENERIC_ANCHORS)]
    out.append(result("anchor_text", "Descriptive anchor text", "warn" if bad else "pass",
                      [f"{plural(len(bad), 'empty or generic anchor')} (describe the target instead)"] + bad[:6] if bad
                      else [f"{plural(len(doc.links), 'link')}, no empty or generic anchors"]))
    return out


def check_images(doc: Doc) -> dict:
    label = "Images have alt text"
    if not doc.images:
        return result("images_alt", label, "pass", ["no images in the article body"])
    fail, warn = [], []
    for n, im in enumerate(doc.images, 1):
        name = im.src.rsplit("/", 1)[-1] or "(no src)"
        alt = im.alt
        if alt is None or (not alt.strip() and doc.fmt == "markdown"):
            fail.append(f"image {n} ({name}): no alt text")
        elif not alt.strip():
            warn.append(f'image {n} ({name}): alt="" marks it decorative; confirm it carries no information')
        elif fold(alt).strip() in GENERIC_ALT or re.search(r"\.(png|jpe?g|gif|webp|avif|svg)$", alt, re.I) or re.match(r"^(img|dsc|image)[-_ ]?\d+$", fold(alt).strip()):
            warn.append(f'image {n} ({name}): alt "{alt}" describes nothing')
    ev = fail + warn + [plural(len(doc.images), "image")]
    return result("images_alt", label, "fail" if fail else "warn" if warn else "pass", ev)


def check_unsourced(doc: Doc) -> dict:
    label = "Claims with no linked source"
    flagged = []
    for h, b in sections(doc):
        if b.kind not in ("p", "li", "quote") or b.links:
            continue
        for pat, kind in CLAIM_PATTERNS:
            m = pat.search(b.text)
            if m:
                lo = max(0, m.start() - 30)
                flagged.append(f'under "{snip(h, 40)}": {kind} "{snip(b.text[lo:m.end() + 40], 80)}"')
                break
    ev = flagged + (["link the source, or say the figure is your own data and how you gathered it"] if flagged else [])
    return result("unsourced_claims", label, "warn" if flagged else "pass",
                  ev or ["no percentage, attribution, or 'studies show' claim without a link in its paragraph"])


def check_placeholders(doc: Doc, extra: list) -> dict:
    label = "No unresolved placeholders"
    texts = [(h, b.text) for h, b in sections(doc)] + [("metadata", t) for t in extra if t]
    found = []
    for h, t in texts:
        for pat in PLACEHOLDER_PATTERNS:
            for m in pat.finditer(t):
                found.append(f'under "{snip(h, 40)}": {snip(m.group(0), 80)}')
    return result("placeholders", label, "fail" if found else "pass",
                  found or ["no [SOURCE NEEDED], [AUTHOR TO ADD], [VERIFY], TODO, or TBD marker left"])


def phrase_regex(phrases) -> re.Pattern:
    parts = [re.escape(p) for p in sorted(phrases, key=len, reverse=True)]
    return re.compile(r"(?<![\w#])(?:" + "|".join(parts) + r")(?!\w)", re.I)


def check_filler(doc: Doc) -> dict:
    label = "Filler phrases"
    rx = phrase_regex(FILLER_PHRASES)
    hits = []
    for h, b in sections(doc):
        if b.kind == "table":
            continue
        for m in rx.finditer(straight(b.text)):
            hits.append(f'under "{snip(h, 40)}": "{m.group(0).lower()}"')
    return result("filler", label, "warn" if hits else "pass",
                  hits + ["cut the phrase or replace it with the specific point it stood in for"] if hits
                  else [f"none of the {len(FILLER_PHRASES)} listed phrases found"])


def check_superlatives(doc: Doc, keyword: str) -> dict:
    label = "Unsupported superlatives"
    own = set(stems(keyword))
    rx = phrase_regex(t for t in UNSUPPORTED_SUPERLATIVES if stem(t) not in own)
    hits = []
    for h, b in sections(doc):
        if b.kind not in ("p", "li", "quote", "h") or b.links:
            continue
        for s in sentences(b.text):
            if re.search(r"\d", s):
                continue
            for m in rx.finditer(straight(s)):
                if m.group(0).lower() == "best" and re.match(r"\s+practice", s[m.end():], re.I):
                    continue
                hits.append(f'under "{snip(h, 40)}": "{m.group(0).lower()}" in "{snip(s, 70)}"')
    return result("superlatives", label, "warn" if hits else "pass",
                  hits + ["back the claim with a number, a test, or a source, or state it as opinion"] if hits
                  else ["no listed superlative in a sentence without a number or link"])


def check_byline(doc: Doc) -> dict:
    label = "Visible author and dates"
    text = " ".join(b.text for b in doc.blocks)
    author = doc.has_author or bool(AUTHOR_RE.search(text))
    date = doc.has_date or bool(DATE_RE.search(text))
    if author and date:
        return result("byline_dates", label, "pass", ["author and a published or updated date found"])
    miss = [n for n, ok in (("author", author), ("published or updated date", date)) if not ok]
    return result("byline_dates", label, "warn", [f"not found in the file: {', '.join(miss)}",
                                                  "if the page template adds them, confirm they render visibly"])


def target_key(url: str) -> tuple:
    p = urlparse(url.strip())
    return p.netloc.lower().removeprefix("www."), (p.path.rstrip("/") or "/").lower()


def coverage(item: str, have: set) -> float:
    ts = query_terms(item)
    return sum(1 for t in ts if t in have) / len(ts) if ts else 0.0


def check_brief(doc: Doc, brief: dict, host: str) -> list:
    out = []
    heads = [set(stems(b.text)) for b in doc.blocks if b.kind == "h"]
    body = [set(stems(b.text)) for b in doc.prose()]

    def where(item):
        if any(coverage(item, h) >= MATCH_RATIO for h in heads):
            return "heading"
        if any(coverage(item, b) >= BODY_MATCH_RATIO for b in body):
            return "body"
        return "missing"

    for key, cid, label, miss_status in (
        ("required_questions", "brief_questions", "Brief: must-answer questions covered", "fail"),
        ("required_headings", "brief_headings", "Brief: expected headings present", "warn"),
    ):
        items = brief.get(key) or []
        if not items:
            continue
        rows = [(it, where(it)) for it in items]
        missing = [it for it, w in rows if w == "missing"]
        body_only = [it for it, w in rows if w == "body"]
        ev = [f'missing: "{it}"' for it in missing] + [f'in body text only, no matching heading: "{it}"' for it in body_only]
        ev.append(f"{sum(1 for _, w in rows if w == 'heading')} of {len(rows)} covered by a heading")
        status = miss_status if missing else "warn" if body_only else "pass"
        out.append(result(cid, label, status, ev))

    targets = brief.get("required_link_targets") or []
    if targets:
        have = {(h, p) for h, p in (target_key(u) for u, _ in doc.links if link_kind(u, host))}
        have = {(h or host, p) for h, p in have}
        missing = [t for t in targets if (target_key(t)[0] or host, target_key(t)[1]) not in have]
        ev = [f"missing link to {t}" for t in missing] + [f"{len(targets) - len(missing)} of {len(targets)} required link targets present"]
        out.append(result("brief_links", "Brief: required internal links present", "warn" if missing else "pass", ev))

    length = brief.get("length_words")
    if length:
        lo, hi = (length.get("min"), length.get("max")) if isinstance(length, dict) else length
        n = sum(len(words(b.text)) for b in doc.blocks if b.kind in ("h", "p", "li", "quote"))
        ok = (lo is None or n >= lo) and (hi is None or n <= hi)
        ev = [f"{n} words vs brief range {lo}-{hi}; the range is a sanity check, not a target: judge by whether the must-answer questions are answered"]
        out.append(result("brief_length", "Brief: length within range", "pass" if ok else "warn", ev))
    return out


def load_brief(path: str) -> dict:
    try:
        with open(path, encoding="utf-8") as fh:
            brief = json.load(fh)
    except (OSError, json.JSONDecodeError) as exc:
        die(f"cannot read brief {path}: {exc}")
    return validate_brief(brief)


def validate_brief(brief) -> dict:
    if not isinstance(brief, dict):
        die("brief must be a JSON object")
    for key in ("required_questions", "required_headings", "required_link_targets"):
        v = brief.get(key, [])
        if not isinstance(v, list) or not all(isinstance(x, str) for x in v):
            die(f"brief.{key} must be a list of strings")
    length = brief.get("length_words")
    if length is not None:
        ok = (isinstance(length, dict) and set(length) <= {"min", "max"}) or (isinstance(length, list) and len(length) == 2)
        if not ok:
            die('brief.length_words must be {"min": n, "max": n} or [min, max]')
    return brief


def run_checks(doc: Doc, keyword: str, opts, brief: "dict | None") -> dict:
    terms = query_terms(keyword)
    title = opts.title if opts.title is not None else doc.title
    meta = opts.meta_description if opts.meta_description is not None else doc.meta
    slug = opts.slug or doc.slug or doc.canonical
    host = (opts.site_host or (urlparse(doc.canonical).netloc if doc.canonical else "")).lower().removeprefix("www.")
    h1 = next((b.text for b in doc.blocks if b.kind == "h" and b.level == 1), None)

    checks = [
        check_h1(doc),
        check_heading_order(doc),
        check_title_terms(title, terms, keyword),
        kw_check("kw_h1", "Query terms in H1", h1, terms, "H1", "fail"),
        check_intro(doc, terms, INTRO_WORDS),
        check_slug(slug, terms),
        length_check("title_length", "Title length", title, opts.title_min, opts.title_max, "title", "write a title"),
        length_check("meta_length", "Meta description length", meta, opts.meta_min, opts.meta_max, "meta description",
                     "Google will build a snippet from page text"),
        check_answer_first(doc, opts),
        check_paragraphs(doc, opts.max_paragraph_words),
        check_sentences(doc, opts.max_sentence_words),
        *check_links(doc, host, opts.min_internal_links),
        check_images(doc),
        check_unsourced(doc),
        check_placeholders(doc, [title, meta]),
        check_filler(doc),
        check_superlatives(doc, keyword),
        check_byline(doc),
    ]
    if brief:
        checks.extend(check_brief(doc, brief, host))
    totals = {s: sum(1 for c in checks if c["status"] == s) for s in ("pass", "warn", "fail", "skip")}
    prose_words = sum(len(words(b.text)) for b in doc.blocks if b.kind in ("h", "p", "li", "quote"))
    summary = {
        "words": prose_words,
        "headings": sum(1 for b in doc.blocks if b.kind == "h"),
        "images": len(doc.images),
        "internal_links": sum(1 for h, _ in doc.links if link_kind(h, host) == "internal"),
        "external_links": sum(1 for h, _ in doc.links if link_kind(h, host) == "external"),
    }
    return {"keyword": keyword, "format": doc.fmt, "query_terms": terms, "summary": summary, "totals": totals, "checks": checks}


# --- Output ------------------------------------------------------------------------------
def render(report: dict, name: str) -> str:
    s = report["summary"]
    lines = [
        f'article_check: {name} ({report["format"]}), query "{report["keyword"]}" -> terms: {", ".join(report["query_terms"])}',
        f'{s["words"]} words | {plural(s["headings"], "heading")} | {plural(s["images"], "image")} | '
        f'{s["internal_links"]} internal, {s["external_links"]} external links',
        "",
    ]
    for c in report["checks"]:
        lines.append(f'[{c["status"].upper():4}] {c["label"]}')
        ev = c["evidence"]
        for e in ev[:MAX_EVIDENCE_LINES]:
            lines.append(f"       - {e}")
        if len(ev) > MAX_EVIDENCE_LINES:
            lines.append(f"       - (+{len(ev) - MAX_EVIDENCE_LINES} more; use --json for all)")
    t = report["totals"]
    lines += ["", f'Result: {t["fail"]} fail, {t["warn"]} warn, {t["pass"]} pass, {t["skip"]} skip.',
              "Fix fails first and read each warn; a clean run means no mechanical faults, not that the page will rank."]
    return "\n".join(lines)


# --- Demo data ---------------------------------------------------------------------------
DEMO_WEAK = """<!doctype html><html lang="en"><head><title>Kitchen Tips and Tricks | Example Home</title>
<meta name="description" content="Tips.">
<link rel="canonical" href="https://example.com/blog/post-17"></head><body>
<h1>Kitchen Tips</h1>
<h1>The Ultimate Guide to Keeping Your Appliances Perfect</h1>
<p>In today's fast-paced world, it goes without saying that a clean kettle matters. Studies show that kettles collect scale quickly. [SOURCE NEEDED: scale rate]</p>
<h2>How often should you clean it?</h2>
<p>When it comes to scale, there are many things to think about before we begin, and the answer depends on a long list of factors that vary from home to home, from water supply to water supply, and from kettle to kettle, so it is hard to say.</p>
<h4>Vinegar</h4>
<p>Our vinegar method is the best on the market.</p>
<img src="kettle-1.jpg">
<p>Read the <a href="/guides/hard-water">click here</a> page for more.</p>
</body></html>"""

DEMO_WEAK_BRIEF = {
    "keyword": "descale a kettle",
    "required_questions": ["How often should you descale a kettle?", "Can you descale a kettle with vinegar?"],
    "required_headings": ["Descale a kettle with citric acid"],
    "required_link_targets": ["/guides/hard-water", "/reviews/kettles"],
    "length_words": {"min": 600, "max": 1500},
}

DEMO_CLEAN = """---
title: How to Descale a Kettle With Citric Acid or Vinegar
description: Descale an electric kettle with citric acid or white vinegar, plus how often to do it and what to try when the taste lingers.
slug: how-to-descale-a-kettle
author: Sam Rivera
date: 2026-11-18
updated: 2026-12-01
---

# How to descale a kettle with citric acid or vinegar

By Sam Rivera. Updated 1 December 2026.

To descale a kettle, fill it with water and a spoonful of citric acid, or equal parts water and white vinegar, boil it, let it stand, then rinse until the water tastes clean. The steps below are the ones I use on my own kettle. The notes on hard water come from the [manufacturer care guide](https://www.example.org/kettle-care).

## How often should you descale a kettle?

Descale when you see scale on the heating element or the water tastes flat. Hard water builds scale faster, so check more often if you live in a hard-water area. Our [hard water guide](/guides/hard-water) explains how to find out which you have.

## Can you descale a kettle with vinegar?

Yes. Fill the kettle halfway with equal parts white vinegar and water, boil it, and leave it for an hour before rinsing. Rinse twice, then boil clean water once to clear the smell.

## Descale a kettle with citric acid

Citric acid leaves less smell than vinegar. Follow these steps:

1. Fill the kettle with water to the max line and stir in one tablespoon of citric acid.
2. Boil it and let it stand until the water cools.
3. Pour it out and rinse the kettle twice.

![Scale on a kettle heating element before descaling](kettle-element.jpg)

If scale remains, repeat once. A kettle that stays scaled after two rounds may be worth replacing; see our [kettle reviews](/reviews/kettles) for what to look for.
"""

DEMO_CLEAN_BRIEF = {
    "keyword": "descale a kettle",
    "required_questions": ["How often should you descale a kettle?", "Can you descale a kettle with vinegar?"],
    "required_headings": ["Descale a kettle with citric acid"],
    "required_link_targets": ["/guides/hard-water", "/reviews/kettles"],
    "length_words": {"min": 150, "max": 700},
}


def build_parser() -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(
        description="Check one Markdown or HTML article against its target query and an optional brief. "
                    "Reports pass/warn/fail/skip with evidence; exit 1 on any fail, 2 on bad input. No SEO score.")
    ap.add_argument("file", nargs="?", help="Markdown or HTML file, or - for stdin")
    ap.add_argument("--keyword", help="target query (required unless --demo or the brief has a keyword)")
    ap.add_argument("--title", help="the <title> text; defaults to the HTML title or front matter title")
    ap.add_argument("--meta-description", dest="meta_description", help="meta description; defaults to the HTML tag or front matter description")
    ap.add_argument("--slug", help="URL slug or full URL; defaults to front matter slug or the canonical link")
    ap.add_argument("--brief", help="brief JSON: required_questions, required_headings, required_link_targets, length_words")
    ap.add_argument("--site-host", dest="site_host", default="", help="your domain, to tell internal from external absolute links")
    ap.add_argument("--format", choices=("auto", "markdown", "html"), default="auto", help="input format (default: detect)")
    ap.add_argument("--title-min", type=int, default=TITLE_MIN, help=f"title minimum characters (default {TITLE_MIN})")
    ap.add_argument("--title-max", type=int, default=TITLE_MAX, help=f"title maximum characters (default {TITLE_MAX})")
    ap.add_argument("--meta-min", type=int, default=META_MIN, help=f"meta description minimum characters (default {META_MIN})")
    ap.add_argument("--meta-max", type=int, default=META_MAX, help=f"meta description maximum characters (default {META_MAX})")
    ap.add_argument("--max-paragraph-words", type=int, default=PARA_MAX_WORDS, help=f"paragraph outlier limit (default {PARA_MAX_WORDS})")
    ap.add_argument("--max-sentence-words", type=int, default=SENTENCE_MAX_WORDS, help=f"sentence outlier limit (default {SENTENCE_MAX_WORDS})")
    ap.add_argument("--answer-sentence-max", type=int, default=ANSWER_SENTENCE_MAX_WORDS, help=f"first-sentence limit under question headings (default {ANSWER_SENTENCE_MAX_WORDS})")
    ap.add_argument("--min-internal-links", type=int, default=INTERNAL_LINKS_MIN, help=f"internal link minimum (default {INTERNAL_LINKS_MIN})")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    ap.add_argument("--demo", action="store_true", help="run on a built-in weak and a built-in clean sample (exit 0)")
    return ap


def main(argv: "list | None" = None) -> int:
    args = build_parser().parse_args(argv)

    if args.demo:
        reports = {}
        for label, raw, fmt, brief in (("weak", DEMO_WEAK, "html", DEMO_WEAK_BRIEF), ("clean", DEMO_CLEAN, "markdown", DEMO_CLEAN_BRIEF)):
            args.site_host = "example.com"
            doc = parse_html(raw) if fmt == "html" else parse_markdown(raw)
            args.title = args.meta_description = args.slug = None
            reports[label] = run_checks(doc, brief["keyword"], args, validate_brief(brief))
        if args.json:
            print(json.dumps(reports, indent=2))
        else:
            for label, rep in reports.items():
                print(f"=== demo sample: {label} ===")
                print(render(rep, f"built-in {label} sample"))
                print()
        return 0

    if not args.file:
        die("give a file (or - for stdin), or use --demo")
    try:
        raw = sys.stdin.read() if args.file == "-" else open(args.file, encoding="utf-8", errors="replace").read()
    except OSError as exc:
        die(f"cannot read {args.file}: {exc.strerror or exc}")
    brief = load_brief(args.brief) if args.brief else None
    keyword = args.keyword or (brief or {}).get("keyword")
    if not keyword or not query_terms(keyword):
        die("--keyword is required (or set keyword in the brief); without a target query there is nothing to check")
    fmt = detect_format(raw, args.file, args.format)
    doc = parse_html(raw) if fmt == "html" else parse_markdown(raw)
    if not doc.blocks:
        die("no readable content found; check the file and --format")

    report = run_checks(doc, keyword, args, brief)
    name = "stdin" if args.file == "-" else args.file
    if args.json:
        print(json.dumps({"input": name, **report}, indent=2))
    else:
        print(render(report, name))
    return 1 if report["totals"]["fail"] else 0


if __name__ == "__main__":
    sys.exit(main())
