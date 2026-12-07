#!/usr/bin/env python3
"""RFM scoring and segment profile table (stdlib only).

Usage: rfm_segments.py transactions.csv [--as-of YYYY-MM-DD] [--bins 5]
Input CSV columns: customer_id,date,amount  (one row per transaction, ISO dates)
Output: per-segment table (customers, % of customers, % of revenue, mean R/F/M)
use --customers FILE to also save per-customer scores.
Scores use rank-based quantile bins; ties share the lower bin. Recency is scored
inversely (more recent = higher score). Segments follow references/segmentation-methods.md.
"""
import argparse, csv, sys
from datetime import date
from collections import defaultdict


def score(values, bins, higher_better=True):
    """Rank-based quantile score 1..bins; equal values get the same score."""
    order = sorted(set(values))
    n = len(order)
    out = {}
    for i, v in enumerate(order):
        s = 1 + int(i * bins / n) if n > 1 else bins
        out[v] = s if higher_better else bins + 1 - s
    return out


def segment(r, f, m):
    if r >= 4 and f >= 4 and m >= 4: return "Champions"
    if r <= 2 and f >= 4 and m >= 4: return "Cant lose them"
    if r <= 2 and f >= 3: return "At risk"
    if r >= 3 and f >= 3: return "Loyal"
    if r >= 4 and f <= 2: return "Recent / promising"
    if r <= 2 and f <= 2: return "Hibernating"
    return "Needs attention"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("csv")
    ap.add_argument("--as-of", help="reference date, default: latest transaction date")
    ap.add_argument("--bins", type=int, default=5)
    ap.add_argument("--customers", help="write per-customer scores to this CSV")
    a = ap.parse_args()
    tx = defaultdict(list)
    with open(a.csv, newline="") as fh:
        for row in csv.DictReader(fh):
            tx[row["customer_id"]].append((date.fromisoformat(row["date"]), float(row["amount"])))
    if not tx:
        sys.exit("no transactions")
    asof = date.fromisoformat(a.as_of) if a.as_of else max(d for v in tx.values() for d, _ in v)
    cust = {c: ((asof - max(d for d, _ in v)).days, len(v), sum(x for _, x in v)) for c, v in tx.items()}
    sr = score([x[0] for x in cust.values()], a.bins, higher_better=False)
    sf = score([x[1] for x in cust.values()], a.bins)
    sm = score([x[2] for x in cust.values()], a.bins)
    rows = []
    for c, (rec, fr, mo) in sorted(cust.items()):
        r, f, m = sr[rec], sf[fr], sm[mo]
        rows.append((c, rec, fr, mo, r, f, m, segment(r, f, m)))
    if a.customers:
        with open(a.customers, "w", newline="") as fh:
            w = csv.writer(fh)
            w.writerow(["customer_id", "recency_days", "frequency", "monetary", "R", "F", "M", "segment"])
            w.writerows(rows)
    total_rev = sum(r[3] for r in rows)
    groups = defaultdict(list)
    for r in rows:
        groups[r[7]].append(r)
    print(f"as of {asof}, {len(rows)} customers, revenue {total_rev:.0f}")
    print("| Segment | Customers | % customers | % revenue | mean recency days | mean orders | mean spend |")
    print("|---|---|---|---|---|---|---|")
    for seg, g in sorted(groups.items(), key=lambda kv: -sum(x[3] for x in kv[1])):
        n = len(g)
        print(f"| {seg} | {n} | {100*n/len(rows):.0f}% | {100*sum(x[3] for x in g)/total_rev:.0f}% | "
              f"{sum(x[1] for x in g)/n:.0f} | {sum(x[2] for x in g)/n:.1f} | {sum(x[3] for x in g)/n:.0f} |")
    small = [s for s, g in groups.items() if len(g) < 30]
    if small:
        print(f"\nNote: segments with fewer than 30 customers are low-confidence: {', '.join(sorted(small))}")


if __name__ == "__main__":
    main()
