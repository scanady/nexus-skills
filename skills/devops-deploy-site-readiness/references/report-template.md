# Report Template

Deliver in chat (primary). Offer to save a copy as `docs/launch-readiness.md` in the repo only if the user wants it; never write it elsewhere by default.

```markdown
# Site readiness: <domain> — <date> [— review only, nothing changed]

**Canonical origin:** https://www.example.com   **Host:** Vercel   **DNS:** Vercel DNS   **Mail:** Resend (send) + Workspace (receive)
**Verdict:** <Ready | Ready after N fixes | Not ready> — <one sentence on the biggest risk>

**Assumptions** (only when intake was skipped or answers were inferred): canonical = www (what production serves); domain sends no mail; receives mail (hello@ is shown on 4 pages); no EEA focus; answer bots allowed.

## Scorecard
| Area | Status | Notes |
|---|---|---|
| Domains & redirects | ✅ / ⚠️ / ❌ / — | … |
| Crawl & index | | |
| Metadata & social | | |
| Icons | | |
| Structured data | | |
| AI search (GEO) | | |
| Analytics & consent | | |
| Performance | — not measured | (light pass only / no field data) |
| Accessibility basics | | |
| Security headers | | |
| Email | | |
| Consoles & accounts | | |

## Findings (problems only; passes live in the scorecard)
| ID | Sev | Finding | Evidence | Fix | Owner |
|---|---|---|---|---|---|
| DOM-2 | P0 | Sitemap, canonicals, JSON-LD use the apex; site serves www | probe: `sitemap-host`, `canonical-tag-host` | Set `CANONICAL_ORIGIN`; redeploy | Agent |
| MAIL-3 | P0 | hello@ is shown but the domain has no MX | probe `published-address-no-mx` | Add a forwarder MX (R4) | You |

## Decisions needed
1. <question> — options + recommendation.

## What I changed            ← in review-only mode: "## Planned changes" (same format, nothing applied)
- `path/file.ts` — what and why (one line each). Verified by: build ✅, probe ✅ on preview/production.

## Your steps (in order)
1. [ ] <Dashboard → path>: <exact values>. I'll verify with `<command>`.

## Verification
<probe summary before → after: fail/warn/pass counts>

## Follow-ups and monitoring
- In 2–3 days: GSC sitemap status + Page indexing.
- In 1–3 weeks: favicon/site name in results; DMARC reports → tighten policy.
- Each release: rerun `site_probe.py`.
```

Rules:
- Lead with the verdict. Every finding cites evidence (probe/scan check name, file path, or command output).
- Severity comes from the checklist ID, not from the script's fail/warn/info.
- Owner is **Agent**, **You**, or **Decision**.
- Scorecard ✅ only when the checks for that area actually ran and passed (probe `[PASS]` or observed output). Use **—** for areas not measured; never infer a pass.
- Group user steps in dependency order (host → DNS → redeploy → mail → consoles → re-scrape).
