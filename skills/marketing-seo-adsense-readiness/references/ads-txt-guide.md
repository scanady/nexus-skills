# ads.txt Implementation Guide

`ads.txt` (Authorized Digital Sellers) is a plain text file at the root of a domain that lists who may sell the domain's ad inventory. The format is an IAB Tech Lab specification. Verified against Google's AdSense ads.txt guide in December 2026; re-check the current Google page and the IAB Tech Lab spec before you rely on a detail (`sources.md`).

## Status in AdSense

- **Not mandatory, highly recommended.** Google's AdSense guide says so directly. Missing or wrong ads.txt raises alerts and can put earnings at risk; it is not a stated approval requirement.
- **If you use it, you must be listed.** Google Publisher Policies (authorized inventory) bar Google-served ads on a domain whose ads.txt does not list you as an authorized seller. Inaccurate ads.txt entries also fall under the dishonest-declarations policy.
- **Statuses in AdSense:** Not found, Unauthorized, Authorized. Use the Sites page to copy the exact snippet and to run "Check for updates".

## Location

`https://example.com/ads.txt`: root of the domain, HTTP 200, `text/plain`, no HTML wrapper. Serving the file from the host is `devops-deploy-site-readiness` work.

## Format

One record per line, comma-separated:

```
<ad-system-domain>, <account-id>, <DIRECT|RESELLER>, [certification-authority-id]
```

| Field | Required | Meaning |
|---|---|---|
| ad-system-domain | Yes | Canonical domain of the ad system |
| account-id | Yes | Your account ID in that system |
| relationship | Yes | `DIRECT`: you control the account. `RESELLER`: another party sells your inventory |
| certification-authority-id | No | TAG ID of the ad system |

`#` starts a comment. The spec also defines variable lines (`CONTACT=`, `SUBDOMAIN=`, `OWNERDOMAIN=`, `MANAGERDOMAIN=`, `INVENTORYPARTNERDOMAIN=`); confirm current names in the spec.

## AdSense entry

```
google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
```

Replace `pub-0000000000000000` with your own publisher ID (AdSense: Account, Account information). Copy the line from the AdSense snippet to avoid typos. Add lines for other ad networks only from each network's own instructions.

## Validation checklist

1. File is at the domain root (not a subdirectory)
2. HTTP 200, `Content-Type: text/plain`
3. No HTML around the content
4. Publisher ID matches the AdSense account
5. Every line has the required fields and `DIRECT` or `RESELLER`

`scripts/adsense_scan.py ads-txt <file|url>` checks 1 to 5 except the account match.

| Error | Cause | Fix |
|---|---|---|
| 404 | File missing | Create it in the root |
| Wrong location | Subdirectory | Move to the root |
| HTML content | Wrapped by a template or error page | Serve as plain text |
| Wrong publisher ID | Typo | Copy the ID from AdSense |
| Invalid format | Missing commas or fields | Fix the line against the format above |

## Where the file goes

Static sites: the public or static folder (Next.js `public/`, Gatsby and Hugo `static/`, Jekyll the root). Dynamic sites: a route or server rule that returns the file as `text/plain`.

## Subdomains and redirects

ads.txt applies to the domain it is served on. Crawlers read the root domain's file; the spec defines how subdomains inherit or declare their own (see `SUBDOMAIN` in the IAB spec). Keep redirects to a minimum and within the same root domain; verify current redirect rules in the spec.

## After a change

Google's guide says changes can take a few days to show in AdSense, and up to a month on a site with few ad requests. Use "Check for updates" on the Sites page. When the status becomes Authorized and the site needs review, use "Request review". Ads can take up to an hour to appear once the site is Ready.
