#!/usr/bin/env python3
"""AdSense readiness scanner: ads.txt validation, project scan, live technical URL check.

Usage:
  adsense_scan.py ads-txt <file|url> [--json]
  adsense_scan.py project <dir> [--json]
  adsense_scan.py site <url> [--json]
  adsense_scan.py --demo [--json]

Python 3.9+, stdlib only. Only `ads-txt <url>` and `site <url>` use the network, and only
for the URL you pass. The script reports; it does not score or give a verdict.
"""
import argparse
import json
import re
import sys
import tempfile
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

GOOGLE_CERT_ID = "f08c47fec0942fa0"  # Google's TAG ID in AdSense ads.txt lines
SKIP_DIRS = {".git", "node_modules", "dist", "build", ".next", ".venv", "vendor", "__pycache__"}
TEXT_EXT = {".html", ".htm", ".php", ".erb", ".ejs", ".hbs", ".njk", ".liquid", ".vue", ".svelte",
            ".jsx", ".tsx", ".js", ".ts", ".md", ".mdx", ".txt", ".astro", ".twig", ".jinja", ".j2"}
AD_CODE = re.compile(r"googlesyndication|adsbygoogle|google_ad", re.I)
PLACEHOLDER = re.compile(r"lorem ipsum|coming soon|under construction|placeholder text", re.I)
# Names that mark pages Google does not allow ads on (inventory value policy).
NO_AD_NAMES = re.compile(r"(^|[^a-z])(404|500|error|thank-?you|thanks|confirmation|confirm|maintenance)([^a-z]|$)", re.I)
PRIVACY_NAME = re.compile(r"privacy|cookie-policy", re.I)
ADS_TXT_VARIABLES = {"contact", "subdomain", "inventorypartnerdomain", "ownerdomain", "managerdomain"}
TIMEOUT = 15  # seconds per request
SITE_PATHS = [  # (path, label, requirement note)
    ("/ads.txt", "ads.txt", "recommended by Google, not mandatory"),
    ("/privacy-policy", "privacy policy", "required disclosure; /privacy also accepted"),
    ("/privacy", "privacy policy (alt)", "required disclosure; /privacy-policy also accepted"),
    ("/terms", "terms", "trust signal, not a documented Google requirement"),
    ("/terms-of-service", "terms (alt)", "trust signal, not a documented Google requirement"),
    ("/sitemap.xml", "sitemap", "supporting signal, not an AdSense criterion"),
    ("/robots.txt", "robots.txt", "supporting signal; must not block content"),
]


def validate_ads_txt(text):
    """Return (records, findings) for ads.txt text."""
    findings, records, google = [], 0, []
    if "<html" in text[:2000].lower() or "<!doctype" in text[:2000].lower():
        findings.append(("error", "Content looks like HTML, not plain text; serve it as text/plain with no wrapper."))
    for n, raw in enumerate(text.splitlines(), 1):
        line = raw.split("#", 1)[0].strip()
        if not line:
            continue
        if "=" in line and "," not in line:
            key = line.split("=", 1)[0].strip().lower()
            if key not in ADS_TXT_VARIABLES:
                findings.append(("warn", f"line {n}: unknown variable '{key}'"))
            continue
        parts = [p.strip() for p in line.split(",")]
        if len(parts) < 3:
            findings.append(("error", f"line {n}: needs at least domain, account id, relationship"))
            continue
        records += 1
        domain, acct, rel = parts[0].lower(), parts[1], parts[2].upper()
        if rel not in ("DIRECT", "RESELLER"):
            findings.append(("error", f"line {n}: relationship must be DIRECT or RESELLER, got '{parts[2]}'"))
        if not acct:
            findings.append(("error", f"line {n}: empty account id"))
        if len(parts) > 4:
            findings.append(("warn", f"line {n}: more than four fields"))
        if domain == "google.com":
            google.append((n, acct, rel, parts[3] if len(parts) > 3 else ""))
    if not google:
        findings.append(("warn", "No google.com line; AdSense will report the site as unauthorized."))
    for n, acct, rel, cert in google:
        if not re.fullmatch(r"pub-\d{16}", acct):
            findings.append(("error", f"line {n}: AdSense account id should look like pub-0000000000000000"))
        if rel != "DIRECT":
            findings.append(("warn", f"line {n}: AdSense lines are normally DIRECT"))
        if not cert:
            findings.append(("info", f"line {n}: optional certification authority id is absent; Google's suggested line ends with {GOOGLE_CERT_ID}"))
        elif cert.lower() != GOOGLE_CERT_ID:
            findings.append(("warn", f"line {n}: certification authority id for google.com should be {GOOGLE_CERT_ID}, got '{cert}'"))
    if records == 0:
        findings.append(("error", "No records found."))
    return records, findings


def fetch(url):
    """Return (status, content_type, body_text, final_url) or (None, '', '', url) on network error."""
    req = urllib.request.Request(url, headers={"User-Agent": "adsense-scan/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            body = r.read(200_000).decode("utf-8", "replace")
            return r.status, r.headers.get("Content-Type", ""), body, r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, e.headers.get("Content-Type", "") if e.headers else "", "", url
    except (urllib.error.URLError, TimeoutError, ValueError) as e:
        return None, str(e), "", url


def scan_ads_txt(source, fetcher=fetch):
    if re.match(r"https?://", source):
        status, ctype, body, _ = fetcher(source)
        if status != 200:
            return {"source": source, "http_status": status, "records": 0,
                    "findings": [("error", f"Could not fetch ads.txt (status {status}, {ctype})")]}
        records, findings = validate_ads_txt(body)
        if "text/plain" not in ctype.lower():
            findings.append(("warn", f"Content-Type is '{ctype}', expected text/plain"))
        return {"source": source, "http_status": status, "records": records, "findings": findings}
    path = Path(source)
    if not path.is_file():
        raise SystemExit(f"error: file not found: {source}")
    records, findings = validate_ads_txt(path.read_text(encoding="utf-8", errors="replace"))
    return {"source": source, "records": records, "findings": findings}


def scan_project(root):
    root = Path(root)
    if not root.is_dir():
        raise SystemExit(f"error: not a directory: {root}")
    out = {"root": str(root), "ad_code_files": [], "placeholder_hits": [], "ad_code_on_no_ad_pages": [],
           "privacy_candidates": [], "ads_txt": [], "files_scanned": 0}
    for p in sorted(root.rglob("*")):
        if not p.is_file() or any(part in SKIP_DIRS for part in p.relative_to(root).parts):
            continue
        rel = str(p.relative_to(root))
        if p.name == "ads.txt":
            out["ads_txt"].append(rel)
        if PRIVACY_NAME.search(p.stem):
            out["privacy_candidates"].append(rel)
        if p.suffix.lower() not in TEXT_EXT:
            continue
        try:
            text = p.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        out["files_scanned"] += 1
        has_ads = bool(AD_CODE.search(text))
        if has_ads:
            out["ad_code_files"].append(rel)
            if NO_AD_NAMES.search(rel):
                out["ad_code_on_no_ad_pages"].append(rel)
        for n, line in enumerate(text.splitlines(), 1):
            if PLACEHOLDER.search(line):
                out["placeholder_hits"].append(f"{rel}:{n}: {line.strip()[:100]}")
    return out


def scan_site(url, fetcher=fetch):
    parsed = urlparse(url if "//" in url else "https://" + url)
    base = f"{parsed.scheme}://{parsed.netloc}"
    rows = []
    for path, label, note in SITE_PATHS:
        status, ctype, body, final = fetcher(base + path)
        rows.append({"url": base + path, "check": label, "status": status,
                     "content_type": ctype if status else "", "final_url": final, "note": note})
    ads_row = rows[0]
    ads_findings = []
    if ads_row["status"] == 200:
        status, ctype, body, _ = fetcher(ads_row["url"])
        ads_findings = validate_ads_txt(body)[1]
    return {"base": base, "https": parsed.scheme == "https", "checks": rows, "ads_txt_findings": ads_findings}


DEMO_ADS_TXT = "# demo\ngoogle.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\nexample-ssp.com, 123, RESELLER\nbad line\n"


def run_demo():
    with tempfile.TemporaryDirectory() as d:
        root = Path(d)
        (root / "index.html").write_text("<h1>Home</h1><script src='x/adsbygoogle.js'></script>")
        (root / "404.html").write_text("<h1>Not found</h1><ins class='adsbygoogle'></ins>")
        (root / "about.html").write_text("<p>Lorem ipsum dolor sit amet</p>")
        (root / "privacy.html").write_text("<p>Privacy</p>")
        project = scan_project(root)
        project["root"] = "<demo project>"

    def fake(url):
        if url.endswith("/ads.txt"):
            return 200, "text/plain", DEMO_ADS_TXT, url
        if url.endswith("/privacy"):
            return 200, "text/html", "", url
        return 404, "text/html", "", url

    records, findings = validate_ads_txt(DEMO_ADS_TXT)
    return {"ads_txt": {"source": "<demo>", "records": records, "findings": findings},
            "project": project, "site": scan_site("https://demo.example", fake)}


def print_ads(r):
    print(f"ads.txt: {r['source']}  records: {r['records']}")
    for sev, msg in r["findings"]:
        print(f"  [{sev}] {msg}")
    if not r["findings"]:
        print("  no findings")


def print_project(r):
    print(f"Project: {r['root']}  files scanned: {r['files_scanned']}")
    for key, title in [("ad_code_files", "Files with ad code"),
                       ("ad_code_on_no_ad_pages", "CRITICAL: ad code on error, thank-you, or maintenance pages"),
                       ("placeholder_hits", "Placeholder or under-construction text"),
                       ("privacy_candidates", "Privacy policy candidates"), ("ads_txt", "ads.txt files")]:
        print(f"{title}: {len(r[key])}")
        for item in r[key]:
            print(f"  {item}")
    if not r["privacy_candidates"]:
        print("  [warn] no privacy policy file found in source (may be generated or hosted elsewhere)")
    if not r["ads_txt"]:
        print("  [info] no ads.txt in source (recommended, not mandatory)")


def print_site(r):
    print(f"Site: {r['base']}  https: {'yes' if r['https'] else 'NO'}")
    for c in r["checks"]:
        print(f"  {c['status'] if c['status'] else 'ERR'}  {c['check']:<22} {c['url']}  ({c['note']})")
    for sev, msg in r["ads_txt_findings"]:
        print(f"  [{sev}] ads.txt: {msg}")


def main(argv=None):
    ap = argparse.ArgumentParser(description="AdSense readiness scanner (stdlib only).")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    ap.add_argument("--demo", action="store_true", help="run all checks on built-in sample data")
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument("--json", action="store_true", default=argparse.SUPPRESS, help="machine-readable output")
    sub = ap.add_subparsers(dest="cmd")
    sub.add_parser("ads-txt", parents=[common], help="validate an ads.txt file or URL").add_argument("source")
    sub.add_parser("project", parents=[common], help="scan project source for ad code and placeholders").add_argument("path")
    sub.add_parser("site", parents=[common], help="check technical URLs of a live site").add_argument("url")
    args = ap.parse_args(argv)

    if args.demo:
        data = run_demo()
        if args.json:
            print(json.dumps(data, indent=2))
        else:
            print_ads(data["ads_txt"]); print(); print_project(data["project"]); print(); print_site(data["site"])
        return 0
    if not args.cmd:
        ap.print_help(sys.stderr)
        return 2
    if args.cmd == "ads-txt":
        data = scan_ads_txt(args.source)
        printer = print_ads
        bad = any(s == "error" for s, _ in data["findings"])
    elif args.cmd == "project":
        data, printer, bad = scan_project(args.path), print_project, False
    else:
        data = scan_site(args.url)
        printer, bad = print_site, all(c["status"] is None for c in data["checks"])
        if bad:
            print("error: could not reach the site", file=sys.stderr)
    if args.json:
        print(json.dumps(data, indent=2))
    else:
        printer(data)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
