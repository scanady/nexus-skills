#!/usr/bin/env python3
"""Check which AI crawlers a robots.txt allows or blocks, and which rule decides.

Usage:
    python3 ai_crawler_check.py robots.txt
    python3 ai_crawler_check.py https://example.com/robots.txt --path /blog/ --path /pricing
    python3 ai_crawler_check.py robots.txt --path /,/blog/post --json
    python3 ai_crawler_check.py --demo

Input: a robots.txt file, a URL (a bare host such as https://example.com gets
/robots.txt appended), or "-" for stdin. Paths default to "/".

Matching follows RFC 9309: product tokens match case-insensitively; groups for
the same token merge; a named group beats "*"; with no named group the "*"
group applies; within a group the rule with the most octets wins and Allow
wins a tie; "*" and a final "$" work in paths; an empty Disallow allows
everything. Fetch results follow RFC 9309 too: 4xx means no robots.txt (all
allowed), 5xx means unreachable (treated as all disallowed).

Two documented vendor behaviours are applied on top: Applebot follows the
Googlebot group when Applebot is not named (Apple support page). The draft
"__usage_ai-training" policy token is reported separately and "*" never
matches it (draft-kelley-aipref-training-preference-signal).

The matrix below is a snapshot. Operators rename and add crawlers; re-check
each vendor page before acting on a row. Stdlib only, Python 3.9+.
"""
from __future__ import annotations

import argparse
import json
import re
import string
import sys
import urllib.error
import urllib.request
from collections import namedtuple
from urllib.parse import urlsplit

# ---------------------------------------------------------------------------
# Crawler matrix. One table. Verified against each vendor page on MATRIX_DATE.
# Keep in step with references/ai-crawlers.md.
#
# purpose: search     = builds or queries an index used for AI answers and citations
#          training   = collects content for model training or open datasets
#          user-fetch = fetches a page because a user asked an assistant to
#          other      = no product is tied to the token
# robots:  yes     = the operator documents that the token is governed by robots.txt
#          no      = the operator documents that robots.txt may not apply
#          unclear = the operator documents no robots.txt behaviour for the token
# fallback: a documented token whose group applies when the token is not named
# ---------------------------------------------------------------------------
MATRIX_DATE = "2026-12-05"

Bot = namedtuple("Bot", "token operator purpose robots url note fallback")

U_OPENAI = "https://developers.openai.com/api/docs/bots"
U_ANTHROPIC = "https://support.claude.com/en/articles/8896518"
U_ANTHROPIC_BROWSER = "https://support.claude.com/en/articles/18234133"
U_GOOGLE = "https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers"
U_GOOGLE_EXT = "https://developers.google.com/crawling/docs/google-extended"
U_GOOGLE_USER = "https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers"
U_PERPLEXITY = "https://docs.perplexity.ai/docs/resources/perplexity-crawlers"
U_BING = "https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0"
U_APPLE = "https://support.apple.com/en-us/119829"
U_META = "https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers"
U_AMAZON = "https://developer.amazon.com/docs/amazonbot/amazonbot"
U_CCBOT = "https://commoncrawl.org/ccbot"

MATRIX = [
    Bot("OAI-SearchBot", "OpenAI", "search", "yes", U_OPENAI,
        "Opted-out sites are not shown in ChatGPT search answers; may still appear as plain links", None),
    Bot("GPTBot", "OpenAI", "training", "yes", U_OPENAI,
        "Disallowing signals content must not train OpenAI foundation models", None),
    Bot("ChatGPT-User", "OpenAI", "user-fetch", "no", U_OPENAI,
        "User-initiated; OpenAI says robots.txt rules may not apply", None),
    Bot("Claude-SearchBot", "Anthropic", "search", "yes", U_ANTHROPIC,
        "Blocking may reduce visibility and accuracy in Claude search results", None),
    Bot("ClaudeBot", "Anthropic", "training", "yes", U_ANTHROPIC,
        "Blocking excludes future material from training datasets", None),
    Bot("Claude-User", "Anthropic", "user-fetch", "yes", U_ANTHROPIC,
        "Blocking stops retrieval for user queries; Anthropic documents robots.txt control", None),
    Bot("Claude-Agent", "Anthropic", "user-fetch", "unclear", U_ANTHROPIC_BROWSER,
        "Hosted browser; Anthropic documents UA token and published IPs, not robots.txt", None),
    Bot("Googlebot", "Google", "search", "yes", U_GOOGLE,
        "Feeds Search, including AI Overviews and AI Mode; blocking removes the page from all of it", None),
    Bot("Google-Extended", "Google", "training", "yes", U_GOOGLE_EXT,
        "Control token only (no separate crawl): training and non-Search grounding; not a Search signal. "
        "Google does not say whether '*' applies to it; name it explicitly", None),
    Bot("GoogleOther", "Google", "other", "yes", U_GOOGLE,
        "Generic crawler for one-off research crawls; no specific product", None),
    Bot("Google-Agent", "Google", "user-fetch", "no", U_GOOGLE_USER,
        "Agents on Google infrastructure acting for a user; user-triggered fetchers generally ignore robots.txt", None),
    Bot("PerplexityBot", "Perplexity", "search", "yes", U_PERPLEXITY,
        "Surfaces and links sites in Perplexity search; Perplexity says not used for foundation-model crawling", None),
    Bot("Perplexity-User", "Perplexity", "user-fetch", "no", U_PERPLEXITY,
        "User-initiated; Perplexity says it generally ignores robots.txt", None),
    Bot("bingbot", "Microsoft", "search", "yes", U_BING,
        "Bing index; Microsoft says Copilot and partners draw on it. No separate Copilot crawler found on the page", None),
    Bot("Applebot", "Apple", "search", "yes", U_APPLE,
        "Search for Siri, Spotlight, Safari; data may also train Apple models unless Applebot-Extended is disallowed", "Googlebot"),
    Bot("Applebot-Extended", "Apple", "training", "yes", U_APPLE,
        "Control token only (does not crawl): opt out of training Apple foundation models", None),
    Bot("Meta-WebIndexer", "Meta", "search", "yes", U_META,
        "Improves Meta AI search; Meta says allowing it helps cite and link your content", None),
    Bot("Meta-ExternalAgent", "Meta", "training", "yes", U_META,
        "Training foundation models or indexing content directly", None),
    Bot("Meta-ExternalFetcher", "Meta", "user-fetch", "no", U_META,
        "Fetches links at a user's request; Meta says it may bypass robots.txt", None),
    Bot("Amzn-SearchBot", "Amazon", "search", "yes", U_AMAZON,
        "Search experiences such as Alexa; Amazon says it follows other search bots' rules if not named", None),
    Bot("Amazonbot", "Amazon", "training", "yes", U_AMAZON,
        "Improves Amazon products; may train Amazon AI models", None),
    Bot("Amzn-User", "Amazon", "user-fetch", "no", U_AMAZON,
        "User actions such as Alexa queries; Amazon says it may not follow all robots.txt directives", None),
    Bot("CCBot", "Common Crawl", "training", "yes", U_CCBOT,
        "Open crawl dataset reused by third parties, including for model training", None),
]

POLICY_TOKEN = "__usage_ai-training"
PURPOSE_ORDER = ["search", "user-fetch", "training", "other"]
PURPOSE_TITLE = {
    "search": "SEARCH INDEX (answers and citations)",
    "user-fetch": "USER-TRIGGERED FETCH (a person asked an assistant)",
    "training": "TRAINING AND DATASETS",
    "other": "OTHER",
}
ROBOTS_LABEL = {"yes": "robots.txt documented", "no": "robots.txt may be ignored", "unclear": "robots.txt not documented"}

DEMO_ROBOTS = """\
# Demo robots.txt
User-agent: *
Disallow: /
Allow: /blog/

User-agent: GPTBot
Disallow: /

User-agent: OAI-SearchBot
User-agent: ChatGPT-User
Disallow:

User-agent: ClaudeBot
Disallow: /*.pdf$
Disallow: /private/

User-agent: Googlebot
Disallow: /private/
Allow: /private/press/

User-agent: Bingbot
Disallow: /checkout

User-agent: __usage_ai-training
Disallow: /
Allow: /press-kit/

Sitemap: https://example.com/sitemap.xml
"""
DEMO_PATHS = ["/", "/blog/post", "/pricing", "/guides/intro.pdf", "/private/press/kit.pdf"]

MAX_BYTES = 500 * 1024  # RFC 9309 section 2.5: parsers handle at least 500 KiB

Rule = namedtuple("Rule", "kind pattern line regex size")

_UNRESERVED = set(string.ascii_letters + string.digits + "-._~")


# --- parsing ----------------------------------------------------------------

def normalize(s: str) -> str:
    """Percent-encode non-ASCII, decode unreserved escapes, upper-case the rest (RFC 9309 2.2.2)."""
    s = "".join(c if ord(c) < 128 else "".join("%%%02X" % b for b in c.encode("utf-8")) for c in s)

    def fix(m: "re.Match[str]") -> str:
        ch = chr(int(m.group(1), 16))
        return ch if ch in _UNRESERVED else "%" + m.group(1).upper()

    return re.sub(r"%([0-9A-Fa-f]{2})", fix, s)


def compile_rule(kind: str, pattern: str, line: int) -> Rule:
    pattern = normalize(pattern)
    anchored = pattern.endswith("$")
    core = pattern[:-1] if anchored else pattern
    rx = ".*".join(re.escape(part) for part in core.split("*")) + ("$" if anchored else "")
    # Trailing '*' adds no specificity (Google documents '/fish*' as '/fish').
    size = len(pattern) if anchored else len(core.rstrip("*"))
    return Rule(kind, pattern, line, re.compile(rx, re.S), size)


def parse_robots(text: str):
    """Return (groups, merged). groups: list of {agents, rules, empty_disallow}.
    merged: token(lower) -> {"rules": [...], "line": first line, "empty_disallow": bool}."""
    groups = []
    current = None
    last_was_agent = False
    for lineno, raw in enumerate(text.lstrip("\ufeff").splitlines(), 1):
        line = raw.split("#", 1)[0].strip()
        if ":" not in line:
            continue
        field, _, value = line.partition(":")
        field, value = field.strip().lower(), value.strip()
        if field == "user-agent":
            token = "*" if value == "*" else (re.match(r"[A-Za-z_-]*", value).group(0).lower())
            if not token:
                continue
            if not last_was_agent:
                current = {"agents": [], "rules": [], "empty_disallow": False, "line": lineno}
                groups.append(current)
            current["agents"].append(token)
            last_was_agent = True
        elif field in ("allow", "disallow"):
            last_was_agent = False
            if current is None:
                continue  # rules before the first user-agent line are ignored
            if value == "":
                if field == "disallow":
                    current["empty_disallow"] = True
                continue
            current["rules"].append(compile_rule(field.capitalize(), value, lineno))
        # other records (Sitemap, Crawl-delay) neither start nor end a group

    merged = {}
    for g in groups:
        for tok in g["agents"]:
            m = merged.setdefault(tok, {"rules": [], "line": g["line"], "empty_disallow": False})
            m["rules"].extend(g["rules"])
            m["empty_disallow"] = m["empty_disallow"] or g["empty_disallow"]
    return groups, merged


# --- matching ---------------------------------------------------------------

def select_group(merged, token: str, fallback):
    """Return (kind, token_used, group) with kind in named|fallback|wildcard|none."""
    t = token.lower()
    if t in merged:
        return "named", t, merged[t]
    if fallback and fallback.lower() in merged:
        return "fallback", fallback.lower(), merged[fallback.lower()]
    if "*" in merged and t != POLICY_TOKEN:
        return "wildcard", "*", merged["*"]
    return "none", None, None


def decide(group, path: str) -> dict:
    """Longest match wins; Allow wins a tie; no match means allowed (RFC 9309 2.2.2)."""
    if path == "/robots.txt":
        return {"allowed": True, "rule": None, "reason": "/robots.txt is always allowed"}
    if group is None:
        return {"allowed": True, "rule": None, "reason": "no robots.txt group applies; default allow"}
    hits = [r for r in group["rules"] if r.regex.match(path)]
    if not hits:
        why = "empty Disallow allows everything" if group["empty_disallow"] else "no rule matches; default allow"
        return {"allowed": True, "rule": None, "reason": why}
    best = max(hits, key=lambda r: (r.size, r.kind == "Allow"))
    others = [r for r in hits if r.kind != best.kind]
    reason = "%s: %s (line %d)" % (best.kind, best.pattern, best.line)
    if others:
        lose = max(others, key=lambda r: r.size)
        how = "is longer" if best.size > lose.size else "ties on length and Allow wins"
        reason += " beats %s: %s (line %d): it %s" % (lose.kind, lose.pattern, lose.line, how)
    return {"allowed": best.kind == "Allow", "rule": "%s: %s" % (best.kind, best.pattern), "reason": reason}


def clean_path(p: str) -> str:
    p = p.strip()
    if re.match(r"https?://", p, re.I):
        parts = urlsplit(p)
        p = (parts.path or "/") + ("?" + parts.query if parts.query else "")
    if not p.startswith("/"):
        p = "/" + p
    return normalize(p)


def run_check(text: str, paths, source: str, fetch_note=None) -> dict:
    groups, merged = parse_robots(text)
    bots = []
    for b in MATRIX:
        kind, used, group = select_group(merged, b.token, b.fallback)
        shown = {"named": b.token, "fallback": b.fallback, "wildcard": "*"}.get(kind)
        results = []
        for p in paths:
            d = decide(group, p)
            d["path"] = p
            results.append(d)
        bots.append({
            "token": b.token, "operator": b.operator, "purpose": b.purpose,
            "robots_documented": b.robots, "vendor_url": b.url, "note": b.note,
            "group": {"match": kind, "token": shown, "line": group["line"] if group else None},
            "results": results,
        })

    return {
        "source": source,
        "matrix_date": MATRIX_DATE,
        "fetch_note": fetch_note,
        "paths": paths,
        "group_count": len(groups),
        "bots": bots,
        "training_signal": training_signal(merged, paths),
        "flags": find_flags(bots, paths),
    }


def training_signal(merged, paths) -> dict:
    group = merged.get(POLICY_TOKEN)
    if group is None:
        return {"present": False, "paths": []}
    out = []
    for p in paths:
        d = decide(group, p)
        out.append({"path": p, "preference": "in favor of training" if d["allowed"] else "against training",
                    "reason": d["reason"]})
    return {"present": True, "paths": out}


def _list(paths) -> str:
    return ", ".join(paths)


def find_flags(bots, paths) -> list:
    """One flag per bot or operator, listing every path it applies to."""
    flags = []
    by_op = {}
    for b in bots:
        by_op.setdefault(b["operator"], []).append(b)
    idx = range(len(paths))

    for op, members in by_op.items():
        for s in (m for m in members if m["purpose"] == "search"):
            hit, open_tokens = [], []
            for i in idx:
                open_here = [m["token"] for m in members if m["purpose"] == "training" and m["results"][i]["allowed"]]
                if not s["results"][i]["allowed"] and open_here:
                    hit.append(paths[i])
                    open_tokens += [t for t in open_here if t not in open_tokens]
            if hit:
                via = " It is not named, so '*' blocks it." if s["group"]["match"] == "wildcard" else ""
                flags.append({"kind": "contradiction", "paths": hit,
                              "message": "%s: %s is blocked on %s while %s is allowed there. Search visibility is lost "
                                         "but training access stays open.%s" % (
                                             op, s["token"], _list(hit), ", ".join(open_tokens), via)})

    for b in bots:
        match = b["group"]["match"]
        if match in ("wildcard", "none") and b["purpose"] in ("search", "training"):
            blocked = [paths[i] for i in idx if not b["results"][i]["allowed"]]
            allowed = [paths[i] for i in idx if b["results"][i]["allowed"]]
            rule = "'*' decides" if match == "wildcard" else "no '*' group, so no rules apply"
            parts = (["blocked on " + _list(blocked)] if blocked else []) + (["allowed on " + _list(allowed)] if allowed else [])
            flags.append({"kind": "not-named", "paths": list(paths),
                          "message": "%s is not named; %s: %s." % (b["token"], rule, "; ".join(parts))})
        if match == "fallback":
            blocked = [paths[i] for i in idx if not b["results"][i]["allowed"]]
            flags.append({"kind": "fallback", "paths": blocked,
                          "message": "%s is not named; its operator documents following the %s group. %s." % (
                              b["token"], b["group"]["token"],
                              "Blocked on " + _list(blocked) if blocked else "Allowed on every tested path")})
        if b["purpose"] == "user-fetch" and b["robots_documented"] != "yes" and any(not r["allowed"] for r in b["results"]):
            flags.append({"kind": "weak-control", "paths": [r["path"] for r in b["results"] if not r["allowed"]],
                          "message": "%s is blocked here, but its operator does not document robots.txt as the control "
                                     "for it (%s). Use the operator's IP list or WAF rules to block it." % (
                                         b["token"], ROBOTS_LABEL[b["robots_documented"]])})

    google = next(b for b in bots if b["token"] == "Googlebot")
    hit = [r["path"] for r in google["results"] if not r["allowed"]]
    if hit:
        flags.append({"kind": "search-blocked", "paths": hit,
                      "message": "Googlebot is blocked on %s: Google cannot crawl these pages, and AI Overviews and "
                                 "AI Mode draw on the Search index." % _list(hit)})
    return flags


# --- input ------------------------------------------------------------------

def load(source: str):
    """Return (text, display name, fetch note)."""
    if source == "-":
        return sys.stdin.read(), "stdin", None
    if re.match(r"https?://", source, re.I):
        parts = urlsplit(source)
        url = source if parts.path not in ("", "/") else "%s://%s/robots.txt" % (parts.scheme, parts.netloc)
        req = urllib.request.Request(url, headers={"User-Agent": "ai-crawler-check/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                body = resp.read(MAX_BYTES + 1)
        except urllib.error.HTTPError as e:
            if 400 <= e.code < 500:
                return "", url, "HTTP %d: RFC 9309 treats a 4xx robots.txt as absent, so every crawler is allowed." % e.code
            return ("User-agent: *\nDisallow: /\n", url,
                    "HTTP %d: RFC 9309 treats an unreachable robots.txt as complete disallow; "
                    "results below assume that." % e.code)
        except (urllib.error.URLError, OSError) as e:
            sys.exit("[error] could not fetch %s: %s" % (url, e))
        note = "Parsed the first %d KiB only." % (MAX_BYTES // 1024) if len(body) > MAX_BYTES else None
        return body[:MAX_BYTES].decode("utf-8", errors="replace"), url, note
    try:
        with open(source, "rb") as f:
            return f.read(MAX_BYTES).decode("utf-8", errors="replace"), source, None
    except OSError as e:
        sys.exit("[error] cannot read %s: %s" % (source, e))


# --- output -----------------------------------------------------------------

def render(report: dict) -> str:
    out = ["AI crawler check: %s" % report["source"],
           "Matrix dated %s. Re-check vendor pages before acting; operators rename and add crawlers." % report["matrix_date"],
           "Groups parsed: %d. Paths: %s" % (report["group_count"], ", ".join(report["paths"]))]
    if report["fetch_note"]:
        out.append("Note: " + report["fetch_note"])
    for purpose in PURPOSE_ORDER:
        members = [b for b in report["bots"] if b["purpose"] == purpose]
        if not members:
            continue
        out += ["", PURPOSE_TITLE[purpose], "-" * len(PURPOSE_TITLE[purpose])]
        for b in members:
            g = b["group"]
            if g["match"] == "named":
                where = "group '%s' (line %d)" % (g["token"], g["line"])
            elif g["match"] == "fallback":
                where = "not named; documented fallback to '%s' group (line %d)" % (g["token"], g["line"])
            elif g["match"] == "wildcard":
                where = "NOT NAMED; '*' group applies (line %d)" % g["line"]
            else:
                where = "NOT NAMED; no '*' group, so no rules"
            out.append("%s [%s] - %s; %s" % (b["token"], b["operator"], where, ROBOTS_LABEL[b["robots_documented"]]))
            for r in b["results"]:
                out.append("    %-28s %-8s %s" % (r["path"], "ALLOWED" if r["allowed"] else "BLOCKED", r["reason"]))
    sig = report["training_signal"]
    title = "TRAINING PREFERENCE SIGNAL (draft token: %s)" % POLICY_TOKEN
    out += ["", title, "-" * len(title)]
    if sig["present"]:
        for r in sig["paths"]:
            out.append("    %-28s %-22s %s" % (r["path"], r["preference"], r["reason"]))
        out.append("    Anthropic says it honors this signal; Google plans support in early 2027. "
                   "Check each vendor page; '*' never matches this token.")
    else:
        out.append("    Not present: no preference expressed through the shared token.")

    order = ["contradiction", "search-blocked", "weak-control", "fallback", "not-named"]
    titles = {"contradiction": "CONTRADICTIONS", "search-blocked": "SEARCH BLOCKED", "weak-control": "WEAK CONTROLS",
              "fallback": "DOCUMENTED FALLBACKS", "not-named": "BOTS NOT NAMED (fall to '*' or default)"}
    seen = False
    for kind in order:
        items = [f for f in report["flags"] if f["kind"] == kind]
        if items:
            seen = True
            out += ["", titles[kind], "-" * len(titles[kind])] + ["  - " + f["message"] for f in items]
    if not seen:
        out += ["", "FLAGS", "-----", "  None."]
    out += ["", "Rule decisions are verified against the supplied file. Vendor behaviour comes from the pages in the matrix."]
    return "\n".join(out)


def main() -> None:
    ap = argparse.ArgumentParser(description="Report which AI crawlers a robots.txt allows or blocks, and which rule decides.")
    ap.add_argument("source", nargs="?", help="robots.txt file, URL, or '-' for stdin")
    ap.add_argument("--path", action="append", default=[], metavar="PATH",
                    help="path or URL to test; repeat or comma-separate (default: /)")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    ap.add_argument("--demo", action="store_true", help="run on a built-in sample robots.txt")
    args = ap.parse_args()

    if args.demo:
        text, source, note = DEMO_ROBOTS, "built-in demo", None
        raw_paths = args.path or DEMO_PATHS
    elif args.source:
        text, source, note = load(args.source)
        raw_paths = args.path or ["/"]
    else:
        ap.error("give a robots.txt file or URL, or use --demo")

    paths = []
    for item in raw_paths:
        paths += [clean_path(x) for x in item.split(",") if x.strip()]
    if not paths:
        ap.error("--path needs at least one non-empty path")

    report = run_check(text, paths, source, note)
    print(json.dumps(report, indent=2) if args.json else render(report))


if __name__ == "__main__":
    main()
