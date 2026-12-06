# Google Link Policies

Checked against the live pages in December 2026. Google edits these pages without notice: re-check the URL before you quote wording to a client or put a policy claim in a deliverable. Each statement below carries the page it comes from.

## Sources

| Short name | URL |
|---|---|
| Spam policies | https://developers.google.com/search/docs/essentials/spam-policies |
| Qualify outbound links | https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links |
| Link best practices | https://developers.google.com/search/docs/crawling-indexing/links-crawlable |
| Disavow tool | https://support.google.com/webmasters/answer/2648487 |
| Manual actions report | https://support.google.com/webmasters/answer/9044175 |
| Links report | https://support.google.com/webmasters/answer/9049606 |
| Site reputation update | https://developers.google.com/search/blog/2026/08/update-site-reputation-policy |
| Helpful content | https://developers.google.com/search/docs/fundamentals/creating-helpful-content |
| Bing Backlinks help | https://www.bing.com/webmasters/help/backlinks-c3a334e8 |
| Bing Refreshed Webmaster Tools help | https://www.bing.com/webmasters/help/refreshed-webmaster-tools-7c7d2533 |

## Link spam (Spam policies, section "Link spam")

Definition: creating links to or from a site primarily to manipulate search rankings. Google's examples:

- Buying or selling links for ranking purposes: money for links or for posts that contain links; goods or services for links; sending a product in exchange for a write-up that includes a link.
- Excessive link exchanges ("link to me and I'll link to you"), or partner pages made only for cross-linking.
- Automated programs or services that create links to your site.
- Requiring a link in a terms of service, contract, or similar arrangement without letting the other site qualify the link.
- Text ads or text links that do not block ranking credit.
- Advertorials or native advertising where payment is received for articles that include links passing ranking credit, or links with optimized anchor text in articles, guest posts, or press releases distributed on other sites.
- Low-quality directory or bookmark site links.
- Keyword-rich, hidden, or low-quality links in widgets distributed across sites; widely distributed links in footers or templates.
- Forum comments with optimized links in the post or signature.
- Low-value content created primarily to manipulate linking and ranking signals.

Exception stated on the same page: buying and selling links for advertising and sponsorship is normal on the web, and not a violation when the links are qualified with `rel="nofollow"` or `rel="sponsored"`.

## The `rel` attribute (Qualify outbound links)

| Value | Google's guidance |
|---|---|
| none | Regular links Google may fetch and parse without qualification need no `rel`. |
| `sponsored` | Mark advertisements and paid placements. Preferred over `nofollow` for paid links. |
| `ugc` | Recommended for user-generated links such as comments and forum posts. A site may drop it for contributors who have earned trust. |
| `nofollow` | For cases where no other value applies and you would rather Google not associate your site with the linked page. Still acceptable for paid links. |

Several values may be combined (`rel="ugc nofollow"`). Google says qualified links "will generally not be followed" and that the linked page may still be found by other routes. Qualification applies to `<a>` elements Google can crawl.

Link best practices page: links are crawlable when they are `<a>` elements with an `href`; image links use the `alt` text as anchor text; anchor text should be descriptive and natural, and keyword stuffing in anchors is a spam-policy matter.

## Site reputation abuse (Spam policies, "Site reputation policy")

Applies when third-party content is published on a host site mainly because of the host's established ranking signals. Having third-party content is not the violation; the purpose is. For link building:

- Do not buy placement in a trusted site's "sponsored", coupon, or review section that exists to borrow that site's ranking strength. Google's examples include a third-party advertising page on a medical site and sponsored reviews hosted on an educational site.
- Not treated as inconsistent, per the page: wire and press-release services, syndicated news, user-generated content sites, columns and opinion pieces of an editorial nature, and advertorials meant for the publication's own readers rather than for search ranking.
- Consequence changed on 30 August 2026 (Site reputation update): outside the EEA a manual action affects the pages concerned; inside the EEA the section may be ranked separately instead. Re-check before advising anyone in either region.

## Disavow tool (Disavow tool page)

Stated purpose and limits:

- Intended for when you have a manual action for unnatural links to your site, or think you are about to get one because of paid links or other link schemes.
- First try to remove the links; disavow only the ones you cannot get removed.
- "In most cases, Google can assess which links to trust without additional guidance, so most sites will not need to use this tool."
- Disavow only if both hold: a considerable number of spammy, artificial, or low-quality links, and those links caused or will likely cause a manual action.
- Advanced feature; used incorrectly it can harm performance in Google Search.
- Not available for Domain properties; one list per property; a new upload replaces the old list; the list applies to that property and its child properties; disavowed links keep showing in the Links report; Google takes a few weeks to apply a list.
- File: UTF-8 or 7-bit ASCII `.txt`, one URL or `domain:` entry per line, `#` comments, up to 100,000 lines and 2 MB, URLs up to 2,048 characters. A subpath such as `example.com/en/` cannot be disavowed.

Manual action "Unnatural links to your site" (Manual actions report): download links from Search Console, find those that violate the link spam policy, ask the site owners to remove them or stop them passing PageRank, disavow the ones you could not remove, then request review with documentation. Google states that "blindly adding all backlinks to the disavow file is not considered a good-faith effort", that organic links must not be disavowed, and that disavowing everything without attempting removal can lead to rejection.

Links report page: for known spam sites Google typically ignores the links; the report does not say whether a link is `nofollow`; it is a sample, capped at 1,000 rows per table and 100,000 per export.

Bing Webmaster Tools has its own Backlinks report (a representative, not complete, set) and an integrated disavow tool (Bing Backlinks help for the report; Bing Refreshed Webmaster Tools help for the disavow tool). Check Bing's current help before advising on it.

## Practices: allowed, risky, violating

| Practice | Status | Basis |
|---|---|---|
| Original research, data, tools that others cite on their own | Allowed | Helpful content page asks for original information, reporting, research, or analysis |
| Digital PR and expert quotes, no payment for the link | Allowed | Editorial links; no link-spam example covers them |
| Unlinked-mention outreach, broken-link replacement, resource-page suggestions | Allowed when the ask is a real fit | Editorial; the owner decides |
| Guest contribution on a relevant site, editorial review, natural anchor | Risky | Optimized-anchor links in distributed guest posts are a listed example; keep anchors natural and no payment |
| Sponsored post, ad, or paid placement with `rel="sponsored"` | Allowed as advertising | Spam policies: qualified paid links are not a violation; do not count it as an earned link |
| Product sent for review with a link expected | Violating unless qualified | Spam policies list it under buying links |
| Placement in a trusted site's third-party section to borrow its rank | Violating | Site reputation policy |
| Link exchanges between a few relevant partners | Risky | Only "excessive" exchanges are listed; avoid at scale |
| Partner or integration pages that link to each other only to cross-link | Violating | Spam policies: partner pages exclusively for cross-linking |
| Paying for links without `sponsored` or `nofollow` | Violating | Spam policies |
| Link networks, automated link creation, bulk directory or bookmark submissions | Violating | Spam policies |
| Footer or widget links pushed across many sites | Violating | Spam policies |
| Buying an expired domain to redirect or link from | Risky to violating when repurposed to manipulate rankings | Spam policies, "Expired domain abuse" |

## Cleanup decision

1. Open the Manual actions report. No unnatural-links action and no history of paid or scheme links: do not disavow. Say so and stop.
2. A vendor "spam" or "toxicity" score is a third-party estimate. It is never enough to call a link bad. Read the linking page and the pattern.
3. Links you or an agency placed that break the policy: ask for removal or a `rel` change first, keep the log, then disavow the remainder.
4. With a manual action: follow the steps above and document removal attempts.
