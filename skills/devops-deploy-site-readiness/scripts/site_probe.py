#!/usr/bin/env python3
"""Live production-readiness probe for a public website.

Checks what a crawler, a browser and a mail server actually see:
host/redirect matrix, canonical-host agreement, robots.txt, sitemap.xml,
llms.txt, real 404s, head tags (canonical, OG, icons, theme-color, lang),
favicon and OG image files, security headers, and DNS (web, CAA, mail auth).

Python 3.9+ standard library only. Uses `dig` when present, otherwise
DNS-over-HTTPS (dns.google). Read-only: GET/HEAD requests and DNS queries.

Usage:
  site_probe.py example.com
  site_probe.py example.com --canonical https://www.example.com --json
  site_probe.py example.com --pages /about,/contact --sample 25
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import socket
import struct
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
import signal
import uuid
from html.parser import HTMLParser

UA = "Mozilla/5.0 (compatible; site-readiness-probe/1.0; +https://example.invalid)"
TIMEOUT = 15
FINDINGS: list[dict] = []
FACTS: dict = {}
EXPECTED_HOST: str | None = None  # host absolute URLs must use; differs from fetch host in --origin mode

SEV_ORDER = {"fail": 0, "warn": 1, "info": 2, "pass": 3}

TRAINING_BOTS = {"gptbot", "claudebot", "google-extended", "applebot-extended", "ccbot",
                 "meta-externalagent", "bytespider", "anthropic-ai", "cohere-ai"}
ANSWER_BOTS = {"oai-searchbot", "chatgpt-user", "claude-searchbot", "claude-user",
               "perplexitybot", "perplexity-user", "duckassistbot"}
DKIM_SELECTORS = ["resend", "google", "selector1", "selector2", "k1", "k2", "s1", "s2",
                  "default", "mail", "dkim", "sig1", "smtp", "mandrill", "pm", "zoho"]
PUBLISHED_ADDRESSES: set[str] = set()  # addresses on this domain shown on crawled pages


def harvest_addresses(html: str, host: str) -> None:
    base = re.escape(host.removeprefix("www."))
    for m in re.findall(rf"[A-Za-z0-9._%+-]+@(?:www\.)?{base}\b", html):
        PUBLISHED_ADDRESSES.add(m.lower())


def add(area: str, sev: str, check: str, msg: str, evidence: str = "") -> None:
    FINDINGS.append({"area": area, "severity": sev, "check": check, "message": msg,
                     "evidence": evidence[:400]})


def ok(area: str, check: str, msg: str) -> None:
    """Record a check that ran and passed (so reports can show PASS, not just absence of failure)."""
    add(area, "pass", check, msg)


# ---------------------------------------------------------------- HTTP
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):  # noqa: D401
        return None


_opener = urllib.request.build_opener(NoRedirect)


def fetch(url: str, method: str = "GET", limit: int = 2_000_000):
    """Single request, no redirect following. Returns dict or None on network error."""
    req = urllib.request.Request(url, method=method, headers={"User-Agent": UA, "Accept": "*/*"})
    try:
        resp = _opener.open(req, timeout=TIMEOUT)
        body = resp.read(limit) if method == "GET" else b""
        return {"url": url, "status": resp.status, "headers": {k.lower(): v for k, v in resp.headers.items()},
                "multi": resp.headers, "body": body}
    except urllib.error.HTTPError as e:
        body = e.read(limit) if method == "GET" else b""
        return {"url": url, "status": e.code, "headers": {k.lower(): v for k, v in e.headers.items()},
                "multi": e.headers, "body": body}
    except Exception as e:  # DNS failure, TLS error, timeout
        return {"url": url, "status": None, "error": f"{type(e).__name__}: {e}", "headers": {}, "body": b""}


def follow(url: str, max_hops: int = 6):
    """Follow redirects manually. Returns (chain, final_response)."""
    chain = []
    cur = url
    for _ in range(max_hops):
        r = fetch(cur)
        chain.append((cur, r.get("status"), r["headers"].get("location")))
        if r.get("status") in (301, 302, 303, 307, 308) and r["headers"].get("location"):
            cur = urllib.parse.urljoin(cur, r["headers"]["location"])
            continue
        return chain, r
    return chain, r


def host_of(url: str) -> str:
    return urllib.parse.urlsplit(url).hostname or ""


# ---------------------------------------------------------------- HTML
class HeadParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.meta: list[dict] = []
        self.links: list[dict] = []
        self.scripts_jsonld: list[str] = []
        self.title = ""
        self.lang = None
        self._in_title = False
        self._in_jsonld = False
        self._buf = []

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "html":
            self.lang = a.get("lang")
        elif tag == "meta":
            self.meta.append(a)
        elif tag == "link":
            self.links.append(a)
        elif tag == "title":
            self._in_title = True
        elif tag == "script" and a.get("type", "").lower() == "application/ld+json":
            self._in_jsonld = True
            self._buf = []

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag == "script" and self._in_jsonld:
            self.scripts_jsonld.append("".join(self._buf))
            self._in_jsonld = False

    def handle_data(self, data):
        if self._in_title and not self.title:
            self.title = data.strip()
        if self._in_jsonld:
            self._buf.append(data)

    def meta_content(self, key: str):
        for m in self.meta:
            if m.get("name", "").lower() == key or m.get("property", "").lower() == key:
                return m.get("content")
        return None

    def links_rel(self, rel: str):
        return [l for l in self.links if rel in l.get("rel", "").lower().split()]


def jsonld_values(blocks: list[str]):
    """Return (@types, urls) found in JSON-LD blocks."""
    types, urls = set(), set()

    def walk(node):
        if isinstance(node, dict):
            t = node.get("@type")
            if isinstance(t, str):
                types.add(t)
            elif isinstance(t, list):
                types.update(x for x in t if isinstance(x, str))
            for k, v in node.items():
                if k in ("url", "@id", "item") and isinstance(v, str) and v.startswith("http"):
                    urls.add(v)
                walk(v)
        elif isinstance(node, list):
            for x in node:
                walk(x)

    bad = 0
    for b in blocks:
        try:
            walk(json.loads(b))
        except Exception:
            bad += 1
    return types, urls, bad


# ---------------------------------------------------------------- images
def image_size(data: bytes):
    """(width, height, kind) for PNG/JPEG/GIF/WEBP; None if unknown."""
    if data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) >= 24:
        w, h = struct.unpack(">II", data[16:24])
        return w, h, "png"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        w, h = struct.unpack("<HH", data[6:10])
        return w, h, "gif"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        chunk = data[12:16]
        if chunk == b"VP8X":
            w = 1 + int.from_bytes(data[24:27], "little")
            h = 1 + int.from_bytes(data[27:30], "little")
            return w, h, "webp"
        if chunk == b"VP8 ":
            w, h = struct.unpack("<HH", data[26:30])
            return w & 0x3FFF, h & 0x3FFF, "webp"
        if chunk == b"VP8L":
            b = data[21:25]
            w = 1 + (((b[1] & 0x3F) << 8) | b[0])
            h = 1 + (((b[3] & 0xF) << 10) | (b[2] << 2) | ((b[1] & 0xC0) >> 6))
            return w, h, "webp"
    if data[:2] == b"\xff\xd8":
        i = 2
        while i < len(data) - 9:
            if data[i] != 0xFF:
                i += 1
                continue
            marker = data[i + 1]
            if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                h, w = struct.unpack(">HH", data[i + 5:i + 9])
                return w, h, "jpeg"
            seg = struct.unpack(">H", data[i + 2:i + 4])[0]
            i += 2 + seg
    return None


def ico_sizes(data: bytes):
    if len(data) < 6 or data[:4] != b"\x00\x00\x01\x00":
        return None
    n = struct.unpack("<H", data[4:6])[0]
    out = []
    for i in range(n):
        off = 6 + 16 * i
        if off + 2 > len(data):
            break
        w, h = data[off] or 256, data[off + 1] or 256
        out.append((w, h))
    return out


# ---------------------------------------------------------------- DNS
HAVE_DIG = shutil.which("dig") is not None


def dns(name: str, rtype: str) -> list[str]:
    if HAVE_DIG:
        try:
            # Public resolver, not the local stub: a local cache serves deleted records and
            # negative answers for records added minutes ago (seen right after DNS edits).
            out = subprocess.run(["dig", "@1.1.1.1", "+short", "+time=4", "+tries=2", rtype, name],
                                 capture_output=True, text=True, timeout=15).stdout
            lines = [l.strip() for l in out.splitlines() if l.strip() and not l.startswith(";")]
            if rtype == "TXT":
                lines = ["".join(re.findall(r'"((?:[^"\\]|\\.)*)"', l)) or l for l in lines]
            return lines
        except Exception:
            pass
    try:
        q = urllib.parse.urlencode({"name": name, "type": rtype})
        with urllib.request.urlopen(f"https://dns.google/resolve?{q}", timeout=TIMEOUT) as r:
            data = json.load(r)
        ans = []
        for a in data.get("Answer", []) or []:
            d = a.get("data", "")
            if rtype == "TXT":
                d = "".join(re.findall(r'"((?:[^"\\]|\\.)*)"', d)) or d.strip('"')
            ans.append(d)
        return ans
    except Exception:
        return []


def spf_lookups(record: str, depth: int = 0, seen=None) -> int:
    """Approximate count of DNS-querying mechanisms (RFC 7208 limit = 10)."""
    seen = seen or set()
    count = 0
    for term in record.split()[1:]:
        t = term.lstrip("+-~?").lower()
        if t.startswith(("include:", "redirect=")):
            count += 1
            target = t.split(":", 1)[1] if t.startswith("include:") else t.split("=", 1)[1]
            if depth < 5 and target not in seen:
                seen.add(target)
                for txt in dns(target, "TXT"):
                    if txt.lower().startswith("v=spf1"):
                        count += spf_lookups(txt, depth + 1, seen)
        elif t in ("a", "mx", "ptr") or t.startswith(("a:", "mx:", "ptr:", "exists:", "a/", "mx/")):
            count += 1
    return count


# ---------------------------------------------------------------- checks
def check_hosts(domain: str, canonical: str | None):
    variants = [f"https://{domain}/", f"https://www.{domain}/", f"http://{domain}/", f"http://www.{domain}/"]
    matrix = {}
    finals = {}
    for v in variants:
        chain, final = follow(v)
        matrix[v] = chain
        finals[v] = final.get("url") if final.get("status") == 200 else None
        hops = len(chain) - 1
        codes = [c[1] for c in chain[:-1]]
        if final.get("status") is None:
            add("domains", "warn" if "www" in v else "fail", "host-resolves",
                f"{v} does not respond", final.get("error", ""))
            continue
        if any(c in (302, 307) for c in codes):
            add("domains", "warn", "redirect-permanent",
                f"{v} uses a temporary redirect ({codes}); use 301/308", str(chain))
        if hops > 1:
            # http -> https -> canonical host is common on Vercel/Netlify and harmless after HSTS;
            # any longer chain, or a chain on an https entry point, should be collapsed.
            upgrade_first = v.startswith("http://") and chain[0][2] and chain[0][2].startswith("https://")
            sev = "info" if (upgrade_first and hops == 2) else "warn"
            add("domains", sev, "redirect-single-hop",
                f"{v} takes {hops} hops to resolve; collapse to one", str(chain))
    FACTS["host_matrix"] = {k: [(u, s) for u, s, _ in c] for k, c in matrix.items()}

    serving = {host_of(u) for u in finals.values() if u}
    if len(serving) > 1:
        add("domains", "fail", "single-serving-host",
            f"Multiple hosts serve 200 without redirecting: {sorted(serving)}", "")
    elif len(serving) == 1:
        ok("domains", "single-serving-host", f"Only {next(iter(serving))} serves 200; other variants redirect")
    observed = finals.get(f"https://{domain}/") or finals.get(f"https://www.{domain}/")
    obs_origin = None
    if observed:
        p = urllib.parse.urlsplit(observed)
        obs_origin = f"{p.scheme}://{p.hostname}"
    if canonical:
        canonical = canonical.rstrip("/")
        if obs_origin and obs_origin != canonical:
            add("domains", "fail", "canonical-host-served",
                f"Hosting serves {obs_origin} but intended canonical is {canonical}", "")
    canonical = canonical or obs_origin
    FACTS["canonical_origin"] = canonical
    for v, f in finals.items():
        if v.startswith("http://") and f and f.startswith("http://"):
            add("domains", "fail", "https-enforced", f"{v} serves content over HTTP", "")
    return canonical


def check_home(canonical: str, extra_pages: list[str]):
    chost = EXPECTED_HOST or host_of(canonical)
    r = fetch(canonical + "/")
    FACTS["home_status"] = r.get("status")
    if r.get("status") != 200:
        add("crawl", "fail", "home-200", f"Home page returned {r.get('status')}", r.get("error", ""))
        return r, None
    html = r["body"].decode("utf-8", "replace")
    harvest_addresses(html, chost)
    p = HeadParser()
    p.feed(html)
    ok("crawl", "home-200", "Home page returns 200")

    # language, title, description
    if not p.lang:
        add("a11y", "warn", "html-lang", "<html> has no lang attribute")
    else:
        ok("a11y", "html-lang", f"<html lang={p.lang}>")
    t = p.title
    if not t:
        add("metadata", "fail", "title", "Home page has no <title>")
    elif len(t) > 65:
        add("metadata", "info", "title-length", f"Home title is {len(t)} chars (often truncated ~60)", t)
    desc = p.meta_content("description")
    if not desc:
        add("metadata", "warn", "meta-description", "Home page has no meta description")
    elif not (70 <= len(desc) <= 170):
        add("metadata", "info", "meta-description-length", f"Description is {len(desc)} chars", desc)

    robots_meta = (p.meta_content("robots") or "").lower()
    xrt = r["headers"].get("x-robots-tag", "").lower()
    if "noindex" in robots_meta or "noindex" in xrt:
        add("crawl", "fail", "home-indexable", "Production home page is noindex", robots_meta or xrt)
    else:
        ok("crawl", "home-indexable", "Home page is indexable (no noindex meta/header)")

    # canonical + og:url
    canon = [l.get("href") for l in p.links_rel("canonical")]
    if not canon:
        add("metadata", "warn", "canonical-tag", "Home page has no <link rel=canonical>")
    for c in canon:
        if host_of(c) and host_of(c) != chost:
            add("domains", "fail", "canonical-tag-host", f"Canonical points at {host_of(c)}, site serves {chost}", c)
        if c and not c.startswith("http"):
            add("metadata", "warn", "canonical-absolute", "Canonical href is relative; make it absolute", c)
    og_url = p.meta_content("og:url")
    if og_url and host_of(og_url) != chost:
        add("domains", "fail", "og-url-host", f"og:url uses {host_of(og_url)}, site serves {chost}", og_url)
    if canon and all(host_of(c) == chost for c in canon) and (not og_url or host_of(og_url) == chost):
        ok("domains", "canonical-tag-host", "Home canonical and og:url use the canonical host")

    # social
    for key, sev in (("og:title", "warn"), ("og:description", "info"), ("og:image", "warn"),
                     ("og:site_name", "info"), ("twitter:card", "info")):
        if not p.meta_content(key):
            add("social", sev, key.replace(":", "-"), f"Home page missing {key}")
    og_img = p.meta_content("og:image")
    if og_img:
        check_og_image(urllib.parse.urljoin(canonical + "/", og_img), chost,
                       p.meta_content("og:image:width"), p.meta_content("og:image:height"))
        if not p.meta_content("og:image:alt"):
            add("social", "info", "og-image-alt", "og:image has no og:image:alt")

    # icons, manifest, theme-color, verification
    check_icons(canonical, p)
    if not p.meta_content("theme-color"):
        add("icons", "info", "theme-color", "No theme-color meta")
    if not p.links_rel("manifest"):
        add("icons", "info", "manifest", "No web app manifest linked")
    else:
        m = fetch(urllib.parse.urljoin(canonical + "/", p.links_rel("manifest")[0].get("href", "")))
        if m.get("status") != 200:
            add("icons", "warn", "manifest-200", f"Manifest returns {m.get('status')}")
    FACTS["verification_meta"] = {k: bool(p.meta_content(k)) for k in
                                  ("google-site-verification", "msvalidate.01", "google-adsense-account")}

    # JSON-LD
    types, urls, bad = jsonld_values(p.scripts_jsonld)
    FACTS["jsonld_types"] = sorted(types)
    if not p.scripts_jsonld:
        add("structured-data", "warn", "jsonld-present", "No JSON-LD on home page (WebSite/Organization or Person)")
    if bad:
        add("structured-data", "fail", "jsonld-parse", f"{bad} JSON-LD block(s) fail to parse")
    if p.scripts_jsonld and "WebSite" not in types:
        add("structured-data", "warn", "website-node", "No WebSite node (drives Google site name)")
    elif "WebSite" in types:
        ok("structured-data", "website-node", "WebSite JSON-LD present")
    wrong = sorted({host_of(u) for u in urls if host_of(u) and host_of(u) != chost and chost.split(".", 1)[-1] in host_of(u)})
    if wrong:
        add("domains", "fail", "jsonld-host", f"JSON-LD url/@id use {wrong}, site serves {chost}")
    elif urls:
        ok("domains", "jsonld-host", "JSON-LD URLs use the canonical host")

    check_security_headers(r["headers"], r["multi"])
    cc = r["headers"].get("cache-control", "")
    FACTS["home_cache_control"] = cc
    if "x-powered-by" in r["headers"]:
        add("security", "info", "x-powered-by", f"X-Powered-By: {r['headers']['x-powered-by']} exposed")

    home_og_title = p.meta_content("og:title")
    for path in extra_pages:
        rr = fetch(canonical + path)
        if rr.get("status") != 200:
            add("crawl", "warn", "page-200", f"{path} returned {rr.get('status')}")
            continue
        page_html = rr["body"].decode("utf-8", "replace")
        harvest_addresses(page_html, chost)
        pp = HeadParser()
        pp.feed(page_html)
        cs = [l.get("href") for l in pp.links_rel("canonical")]
        if not cs:
            add("metadata", "warn", "page-canonical", f"{path} has no canonical tag")
        elif cs[0].rstrip("/") == canonical:
            add("metadata", "fail", "page-canonical-self", f"{path} canonicalises to the home page", cs[0])
        else:
            ok("metadata", "page-canonical", f"{path} has its own canonical")
        og_url = pp.meta_content("og:url")
        og_path = urllib.parse.urlsplit(og_url).path.rstrip("/") if og_url else None
        if og_url and og_path != path.rstrip("/"):
            add("social", "warn", "page-og-url", f"{path} og:url is {og_url} (per-page Open Graph not set)", og_url)
        if home_og_title and pp.meta_content("og:title") == home_og_title:
            add("social", "warn", "page-og-title", f"{path} reuses the home og:title (shared links preview as home)")
        if pp.title and pp.title == t:
            add("metadata", "warn", "page-title-unique", f"{path} has the same <title> as home")
    return r, p


def check_og_image(url: str, chost: str, declared_w: str | None = None, declared_h: str | None = None):
    if host_of(url) != chost and chost.split(".", 1)[-1] in host_of(url):
        add("domains", "fail", "og-image-host", f"og:image on {host_of(url)}, site serves {chost}", url)
    chain, r = follow(url)
    if r.get("status") != 200:
        add("social", "fail", "og-image-200", f"og:image returns {r.get('status')}", url)
        return
    data = r["body"]
    length = int(r["headers"].get("content-length") or len(data))  # body read is capped; trust the header
    FACTS["og_image"] = {"url": url, "bytes": length, "type": r["headers"].get("content-type")}
    size = image_size(data)
    if size:
        w, h, kind = size
        FACTS["og_image"].update(width=w, height=h)
        ratio = w / h if h else 0
        if w < 1200 or not (1.85 <= ratio <= 1.95):
            add("social", "warn", "og-image-size", f"og:image is {w}x{h}; use 1200x630 (1.91:1)", url)
        if kind == "webp":
            add("social", "info", "og-image-format", "og:image is WebP; some scrapers want PNG/JPEG", url)
    if declared_w and declared_h and size and (str(size[0]), str(size[1])) != (declared_w, declared_h):
        add("social", "warn", "og-image-declared", f"og:image:width/height say {declared_w}x{declared_h}, "
            f"file is {size[0]}x{size[1]}", url)
    if length > 5_000_000:
        add("social", "warn", "og-image-weight", f"og:image is {length//1024} KB (keep < 5 MB, ideally < 1 MB)")
    elif length > 1_000_000:
        add("social", "info", "og-image-weight", f"og:image is {length//1024} KB (ideally < 1 MB)")
    elif size and size[0] >= 1200 and 1.85 <= size[0] / size[1] <= 1.95:
        ok("social", "og-image", f"og:image {size[0]}x{size[1]}, {length//1024} KB")


def check_icons(canonical: str, p: HeadParser):
    icons = p.links_rel("icon") + p.links_rel("shortcut")
    apple = p.links_rel("apple-touch-icon")
    FACTS["icon_links"] = [{k: l.get(k) for k in ("rel", "href", "sizes", "type")} for l in icons + apple]
    google_ok = False
    if not icons:
        add("icons", "fail", "icon-link", "No <link rel=icon> on the home page")
    for l in icons:
        href = urllib.parse.urljoin(canonical + "/", l.get("href", ""))
        typ = (l.get("type") or "").lower()
        if "svg" in typ or href.split("?")[0].endswith(".svg"):
            continue  # Google Search does not use SVG favicons
        r = fetch(href)
        if r.get("status") != 200:
            add("icons", "fail", "icon-200", f"Icon {href} returns {r.get('status')}")
            continue
        data = r["body"]
        sizes = ico_sizes(data)
        if sizes:
            if any(w == h and w >= 48 and w % 48 == 0 for w, h in sizes):
                google_ok = True
        else:
            s = image_size(data)
            if s and s[0] == s[1] and s[0] >= 48 and s[0] % 48 == 0:
                google_ok = True
    fav = fetch(canonical + "/favicon.ico")
    if fav.get("status") != 200:
        add("icons", "warn", "favicon-ico", f"/favicon.ico returns {fav.get('status')}")
    else:
        sz = ico_sizes(fav["body"])
        FACTS["favicon_ico_sizes"] = sz
        if sz and any(w == h and w >= 48 and w % 48 == 0 for w, h in sz):
            google_ok = google_ok or bool(icons)
    if not google_ok:
        add("icons", "fail", "google-favicon",
            "No declared raster/ICO icon that is square and a multiple of 48px (Google Search ignores SVG)")
    else:
        ok("icons", "google-favicon", "Google-usable square ICO/PNG icon (>=48px) is declared")
    if not apple:
        add("icons", "warn", "apple-touch-icon", "No apple-touch-icon (180x180 PNG)")
    # Google's favicon cache (informational: lags real changes by days/weeks)
    gs = fetch("https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL"
               f"&url={urllib.parse.quote(canonical, safe='')}&size=64")
    FACTS["google_favicon_cache"] = gs.get("status")
    if gs.get("status") != 200:
        add("icons", "info", "google-favicon-cache",
            "Google has no favicon cached for this host yet (expected after fixes until recrawl)")


def check_security_headers(h: dict, multi):
    hsts = h.get("strict-transport-security")
    if not hsts:
        add("security", "fail", "hsts", "No Strict-Transport-Security header")
    else:
        m = re.search(r"max-age=(\d+)", hsts)
        if not m or int(m.group(1)) < 31536000:
            add("security", "warn", "hsts-max-age", "HSTS max-age below 1 year", hsts)
        if "includesubdomains" not in hsts.lower():
            add("security", "info", "hsts-subdomains", "HSTS lacks includeSubDomains (decide deliberately)", hsts)
    csp = h.get("content-security-policy", "")
    xfo = h.get("x-frame-options")
    if not csp:
        add("security", "warn", "csp", "No Content-Security-Policy (minimum: frame-ancestors, object-src, base-uri)")
    if "frame-ancestors" not in csp and not xfo:
        add("security", "warn", "clickjacking", "No frame-ancestors or X-Frame-Options")
    if h.get("x-content-type-options", "").lower() != "nosniff":
        add("security", "warn", "nosniff", "X-Content-Type-Options: nosniff missing")
    if not h.get("referrer-policy"):
        add("security", "warn", "referrer-policy", "Referrer-Policy missing (use strict-origin-when-cross-origin)")
    if not h.get("permissions-policy"):
        add("security", "info", "permissions-policy", "Permissions-Policy missing")
    FACTS["security_headers"] = {k: h.get(k) for k in (
        "strict-transport-security", "content-security-policy", "x-frame-options",
        "x-content-type-options", "referrer-policy", "permissions-policy")}


def check_robots_sitemap(canonical: str, sample: int):
    chost = EXPECTED_HOST or host_of(canonical)
    r = fetch(canonical + "/robots.txt")
    sitemaps = []
    if r.get("status") == 200:
        ok("crawl", "robots-200", "robots.txt returns 200")
    if r.get("status") != 200:
        add("crawl", "fail", "robots-200", f"robots.txt returns {r.get('status')}")
    else:
        txt = r["body"].decode("utf-8", "replace")
        FACTS["robots_txt"] = txt[:2000]
        groups: dict[str, list[str]] = {}
        agents: list[str] = []
        for line in txt.splitlines():
            line = line.split("#", 1)[0].strip()
            if not line or ":" not in line:
                continue
            k, v = [x.strip() for x in line.split(":", 1)]
            kl = k.lower()
            if kl == "user-agent":
                agents.append(v.lower())
                groups.setdefault(v.lower(), [])
            elif kl in ("disallow", "allow") and agents:
                for a in agents[-1:]:
                    groups[a].append(f"{kl}:{v}")
            elif kl == "sitemap":
                sitemaps.append(v)
            elif kl == "host":
                add("crawl", "info", "robots-host", "Non-standard Host: directive (only Yandex reads it); remove", v)
        star = groups.get("*", [])
        if "disallow:/" in [x.replace(" ", "") for x in star]:
            add("crawl", "fail", "robots-blocks-all", "robots.txt disallows everything for *")
        blocked_answer = [a for a in ANSWER_BOTS if "disallow:/" in [x.replace(" ", "") for x in groups.get(a, [])]]
        if blocked_answer:
            add("geo", "warn", "answer-bots-blocked",
                f"Answer/citation bots blocked: {blocked_answer} (site cannot be cited in AI search)")
        FACTS["ai_bot_policy"] = {
            "training_rules": sorted(a for a in groups if a in TRAINING_BOTS),
            "answer_rules": sorted(a for a in groups if a in ANSWER_BOTS)}
        if not sitemaps:
            add("crawl", "warn", "robots-sitemap", "robots.txt has no Sitemap: line")
        for s in sitemaps:
            if host_of(s) != chost:
                add("domains", "fail", "robots-sitemap-host", f"robots Sitemap: uses {host_of(s)}, site serves {chost}", s)
        if sitemaps and all(host_of(s) == chost for s in sitemaps):
            ok("domains", "robots-sitemap-host", "robots Sitemap: on the canonical host")
    # Fetch the sitemap from the origin being probed, whatever host robots.txt names.
    sm_url = sitemaps[0] if sitemaps else canonical + "/sitemap.xml"
    sm_url = urllib.parse.urljoin(canonical + "/", urllib.parse.urlsplit(sm_url).path or "/sitemap.xml")
    chain, s = follow(sm_url)
    if s.get("status") != 200:
        assumed = "" if sitemaps else " (path assumed: robots.txt names no sitemap; check the framework's actual path)"
        add("crawl", "fail", "sitemap-200", f"Sitemap {sm_url} returns {s.get('status')}{assumed}")
        return
    if "xml" not in s["headers"].get("content-type", ""):
        add("crawl", "warn", "sitemap-content-type", f"Sitemap content-type is {s['headers'].get('content-type')}")
    body = s["body"].decode("utf-8", "replace")
    locs = re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", body)
    if "<sitemapindex" in body:
        child = []
        for c in locs[:10]:
            cr = fetch(c)
            child += re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", cr["body"].decode("utf-8", "replace"))
        locs = child
    lastmods = re.findall(r"<lastmod>\s*([^<\s]+)\s*</lastmod>", body)
    FACTS["sitemap"] = {"url": sm_url, "count": len(locs), "lastmod_count": len(lastmods)}
    if not locs:
        add("crawl", "fail", "sitemap-urls", "Sitemap has no <loc> entries")
        return
    hosts = {host_of(u) for u in locs}
    if hosts != {chost}:
        add("domains", "fail", "sitemap-host", f"Sitemap URLs use {sorted(hosts)}, site serves {chost}")
    else:
        ok("domains", "sitemap-host", f"All {len(locs)} sitemap URLs use {chost}")
    if lastmods and len(set(d[:10] for d in lastmods)) == 1 and len(lastmods) > 3:
        add("crawl", "info", "sitemap-lastmod", "Every lastmod is identical (likely build time); use real content dates")
    bad = []
    for u in locs[:sample]:
        rr = fetch(u, method="HEAD")
        st = rr.get("status")
        if st in (405, 501):
            st = fetch(u).get("status")
        if st != 200:
            bad.append(f"{st} {u}")
    if bad:
        add("crawl", "fail", "sitemap-urls-200",
            f"{len(bad)}/{min(sample, len(locs))} sampled sitemap URLs are not 200 (redirect/404)", "; ".join(bad[:6]))
    else:
        ok("crawl", "sitemap-urls-200", f"{min(sample, len(locs))} sampled sitemap URLs return 200")


def check_misc(canonical: str):
    nf = fetch(f"{canonical}/__readiness-probe-{uuid.uuid4().hex[:8]}")
    FACTS["random_path_status"] = nf.get("status")
    if nf.get("status") != 404:
        add("crawl", "fail", "real-404", f"Unknown path returns {nf.get('status')} instead of 404 (soft 404)")
    else:
        ok("crawl", "real-404", "Unknown paths return 404")
    for path in ("/llms.txt", "/llms-full.txt"):
        r = fetch(canonical + path)
        FACTS[path] = r.get("status")
        if path == "/llms.txt" and r.get("status") != 200:
            add("geo", "info", "llms-txt", "No /llms.txt (optional, low-cost AI discoverability)")
        if r.get("status") == 200 and "text/" not in r["headers"].get("content-type", ""):
            add("geo", "warn", "llms-content-type", f"{path} served as {r['headers'].get('content-type')}")


def check_dns(domain: str, canonical: str):
    d = {}
    for name in (domain, f"www.{domain}"):
        d[name] = {t: dns(name, t) for t in ("A", "AAAA", "CNAME")}
    d["NS"] = dns(domain, "NS")
    d["CAA"] = dns(domain, "CAA")
    d["MX"] = dns(domain, "MX")
    txt = dns(domain, "TXT")
    d["TXT_names"] = [t.split("=")[0][:40] for t in txt]
    spf = [t for t in txt if t.lower().startswith("v=spf1")]
    dmarc = [t for t in dns(f"_dmarc.{domain}", "TXT") if t.lower().startswith("v=dmarc1")]
    d["SPF"] = spf
    d["DMARC"] = dmarc
    d["google_site_verification_txt"] = any(t.startswith("google-site-verification=") for t in txt)
    d["ms_verification_txt"] = any(t.lower().startswith("ms=") for t in txt)
    dkim = {}
    for sel in DKIM_SELECTORS:
        rec = dns(f"{sel}._domainkey.{domain}", "TXT") or dns(f"{sel}._domainkey.{domain}", "CNAME")
        if rec:
            dkim[sel] = True
    d["DKIM_selectors_found"] = sorted(dkim)
    send_spf = [t for t in dns(f"send.{domain}", "TXT") if t.lower().startswith("v=spf1")]
    d["send_subdomain_spf"] = send_spf
    FACTS["dns"] = d

    if len(spf) > 1:
        add("email", "fail", "spf-single", "More than one SPF record (permerror)", " | ".join(spf))
    if spf:
        n = spf_lookups(spf[0])
        d["SPF_lookups"] = n
        if n > 10:
            add("email", "fail", "spf-lookups", f"SPF needs ~{n} DNS lookups (limit 10)", spf[0])
        if spf[0].rstrip().endswith("+all"):
            add("email", "fail", "spf-plus-all", "SPF ends in +all (anyone may send)")
    sends = bool(dkim or send_spf or (spf and spf[0].strip().lower() not in ("v=spf1 -all",)))
    receives = bool(d["MX"]) and d["MX"] != ["0 ."]
    if not dmarc:
        add("email", "fail", "dmarc", "No DMARC record at _dmarc (spoofing protection + Gmail/Yahoo/Microsoft requirement)")
    else:
        ok("email", "dmarc", f"DMARC published: {dmarc[0][:60]}")
        pol = re.search(r"\bp=(\w+)", dmarc[0])
        pol = pol.group(1).lower() if pol else "none"
        if pol == "none":
            add("email", "warn", "dmarc-policy", "DMARC p=none (monitor only); move to quarantine/reject after reports are clean", dmarc[0])
        if "rua=" not in dmarc[0]:
            add("email", "info", "dmarc-rua", "DMARC has no rua= reporting address", dmarc[0])
    if not sends and not spf:
        add("email", "warn", "spf-nonsending", "Domain has no SPF; if it never sends mail publish 'v=spf1 -all'")
    FACTS["published_addresses"] = sorted(PUBLISHED_ADDRESSES)
    receivable = [mx for mx in d["MX"] if mx.strip() not in ("0 .", "0 . ")]
    if not receivable and PUBLISHED_ADDRESSES:
        add("email", "fail", "published-address-no-mx",
            f"Site publishes {sorted(PUBLISHED_ADDRESSES)} but the domain has no MX — mail to it bounces. "
            "Add a receiving MX (mailbox or forwarder) or remove the address. Do NOT publish null MX.")
    elif not d["MX"]:
        add("email", "info", "mx", "No MX and no address found on crawled pages. If the domain never receives mail, "
            "publish null MX '0 .'; if any address is used elsewhere (Stripe, invoices, profiles), add MX instead. "
            "Crawl covers only home + --pages.")
    else:
        ok("email", "mx", f"MX present: {d['MX'][:2]}")
    if sends and not dkim:
        add("email", "info", "dkim", "No DKIM found at common selectors (check your provider's selector)")
    if not d["CAA"]:
        add("domains", "info", "caa", "No CAA record (optional; restricts which CAs may issue certificates)")
    for name in (domain, f"www.{domain}"):
        if d[name]["AAAA"] and not d[name]["A"]:
            add("domains", "warn", "aaaa-only", f"{name} has AAAA but no A")
    return d


# ---------------------------------------------------------------- report
def report(domain: str, as_json: bool):
    FINDINGS.sort(key=lambda f: (SEV_ORDER[f["severity"]], f["area"]))
    if as_json:
        print(json.dumps({"domain": domain, "facts": FACTS, "findings": FINDINGS}, indent=2, default=str))
        return
    print(f"# Site probe: {domain}\n")
    print(f"Canonical origin: {FACTS.get('canonical_origin')}")
    for k, chain in FACTS.get("host_matrix", {}).items():
        print(f"  {k:32} " + " -> ".join(f"{s}" for _, s in chain) + f"  ({chain[-1][0]})")
    print()
    counts = {s: sum(1 for f in FINDINGS if f["severity"] == s) for s in SEV_ORDER}
    print(f"fail={counts['fail']} warn={counts['warn']} info={counts['info']} pass={counts['pass']}\n")
    for f in FINDINGS:
        if f["severity"] == "pass":
            continue
        line = f"[{f['severity'].upper():4}] {f['area']:16} {f['check']:24} {f['message']}"
        print(line)
        if f["evidence"]:
            print(f"{'':48}↳ {f['evidence'][:160]}")
    passed = [f["check"] for f in FINDINGS if f["severity"] == "pass"]
    if passed:
        print(f"\n[PASS] {', '.join(passed)}")
    print("\nKey facts:")
    for k in ("jsonld_types", "icon_links", "favicon_ico_sizes", "og_image", "sitemap", "ai_bot_policy",
              "security_headers", "verification_meta", "google_favicon_cache", "published_addresses"):
        if k in FACTS:
            print(f"  {k}: {json.dumps(FACTS[k], default=str)[:300]}")
    dnsf = FACTS.get("dns", {})
    if dnsf:
        print(f"  dns: NS={dnsf.get('NS')} MX={dnsf.get('MX')} SPF={dnsf.get('SPF')} DMARC={dnsf.get('DMARC')} "
              f"DKIM={dnsf.get('DKIM_selectors_found')} CAA={len(dnsf.get('CAA') or [])} "
              f"GSC-TXT={dnsf.get('google_site_verification_txt')}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("domain", nargs="?", help="registrable domain, e.g. example.com (no scheme, no www)")
    ap.add_argument("--origin", help="probe exactly this origin (preview/staging/localhost); "
                                     "skips the host matrix and DNS, e.g. https://my-app-git-main.vercel.app")
    ap.add_argument("--canonical", help="intended canonical origin, e.g. https://www.example.com")
    ap.add_argument("--pages", default="", help="comma-separated extra paths to check, e.g. /about,/contact")
    ap.add_argument("--sample", type=int, default=20, help="sitemap URLs to status-check (default 20)")
    ap.add_argument("--skip-dns", action="store_true")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    a = ap.parse_args()
    if not a.domain and not a.origin:
        ap.error("give a domain or --origin")
    domain = (a.domain or host_of(a.origin)).lower().removeprefix("https://").removeprefix("http://").split("/")[0].removeprefix("www.")
    socket.setdefaulttimeout(TIMEOUT)
    if hasattr(signal, "SIGPIPE"):
        signal.signal(signal.SIGPIPE, signal.SIG_DFL)  # quiet when piped to head

    if a.origin:
        global EXPECTED_HOST
        canonical = a.origin.rstrip("/")
        EXPECTED_HOST = host_of(a.canonical) if a.canonical else host_of(canonical)
        FACTS["canonical_origin"] = canonical
        FACTS["mode"] = "origin-only (host matrix and DNS skipped)"
        r = fetch(canonical + "/")
        xrt = r["headers"].get("x-robots-tag", "")
        FACTS["x_robots_tag"] = xrt or None
        if "noindex" in xrt.lower():
            add("crawl", "info", "preview-noindex",
                "Origin sends X-Robots-Tag: noindex (correct for previews; the home-indexable check will flag it)", xrt)
        a.skip_dns = True
    else:
        canonical = check_hosts(domain, a.canonical)
    if canonical:
        pages = [p if p.startswith("/") else "/" + p for p in a.pages.split(",") if p.strip()]
        check_home(canonical, pages)
        check_robots_sitemap(canonical, a.sample)
        check_misc(canonical)
    if not a.skip_dns:
        check_dns(domain, canonical or "")
    report(domain, a.json)
    sys.exit(1 if any(f["severity"] == "fail" for f in FINDINGS) else 0)


if __name__ == "__main__":
    main()
