# Search Appearance Features Around Markup

How Google builds the parts of a result. Site name, breadcrumbs, and sitelinks context are in scope for this skill. Title links, snippets, and favicons are context only: each section ends with the skill that owns the work.

Verified against Google Search Central in December 2026. Google edits these pages often (the favicon page was updated Aug 2026, the snippet page April 2026). Re-check before you quote a limit.

Docs root: `https://developers.google.com/search/docs/appearance/<page>`

## Site name (in scope)

Page: `site-names`. The name shown above the title link, chosen for the whole site.

- Generated automatically from the **home page** and references to it. You indicate a preference; you cannot force it.
- Add `WebSite` markup to the home page, the domain or subdomain root only (`https://example.com/`, not `/de/index.html`).
- **Required:** `name`, `url` (the canonical home page). **Recommended:** `alternateName` (acronym or shorter form; several allowed, preferred first).
- Google also reads `og:site_name`, `<title>`, headings, and other home page text. Use the same name everywhere.
- One name per site, where a site is a domain or subdomain. Subdirectories get no separate name.
- Choose a concise, recognizable, non-generic name. If Google picks something else, add alternates, and as a last resort set the lowercase domain as the name.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "WebSite",
  "name": "Example", "alternateName": ["EX", "Example Co"], "url": "https://example.com/" }
</script>
```

The sitelinks search box (`SearchAction` on `WebSite`) was removed in Nov 2024. `SearchAction` is harmless and earns nothing.

## Breadcrumbs (in scope)

Markup: `BreadcrumbList` (see `types-content.md`). Shown in **desktop** results only since Jan 2025. The trail must match the visible trail and the site hierarchy. A clean hierarchy also helps sitelinks.

## Sitelinks (in scope as context)

Page: `sitelinks`. Fully automated. You cannot mark them up or request them. Support them with a logical hierarchy, descriptive internal anchors, unique titles, and breadcrumbs. Hand internal-link and URL-structure work to `marketing-seo-audit`.

## Title link (context only)

Page: `title-link`. Built mostly from `<title>`, but Google also draws on the main visible title, headings, `og:title`, anchor text, and `WebSite` data, and rewrites weak titles. Give every page a unique, concise, descriptive `<title>`; avoid boilerplate and stuffing; make the main title obvious on the page.
Handoff: auditing titles across templates belongs to `marketing-seo-audit`; writing one page's title to `marketing-content-seo-article`.

## Snippet and meta description (context only)

Page: `snippet`. The snippet comes from page content or, sometimes, the meta description. The tag is a hint, not a control. Unique, accurate descriptions per page help. `nosnippet`, `max-snippet`, `data-nosnippet`, and `max-image-preview` limit previews. Google documents "read more" deep links; the content must be visible on load and not hidden in tabs or toggles.
Handoff: description audits to `marketing-seo-audit`; writing for a page to `marketing-content-seo-article`.

## Favicon (context only)

Page: `favicon-in-search`. Eligibility, not a guarantee.
- Link it from the **home page** `<head>` with `rel="icon"`, `shortcut icon`, `apple-touch-icon`, or `apple-touch-icon-precomposed`. One favicon per hostname.
- Googlebot must crawl the home page; Googlebot-Image must crawl the icon file. The file may live on a CDN.
- Square (1:1), at least 8x8 px; larger than 48x48 px recommended. Supported formats: BMP, GIF, ICO, PNG, JPEG, PPM, TIFF (SVG is not on the list). Keep the URL stable.
Handoff: serving and verifying the icon files belongs to `devops-deploy-site-readiness`.

## Images and video (in scope as context)

- Images: crawlable, high quality, descriptive `alt`, stable URLs. `ImageObject` license metadata adds the Licensable badge (see `types-media.md`).
- Video: `VideoObject` plus a video sitemap for key moments and the LIVE badge (see `types-media.md`).

## Surfaces markup does not control

- **Knowledge panel:** built from Google's knowledge graph. `Organization` or `Person` markup with `sameAs`, Wikidata, and a Business Profile support the entity; nothing guarantees a panel.
- **Featured snippets and AI features:** chosen from the page's visible content. Google's guidance says no special schema is needed for AI features. See `marketing-seo-answer-engine`.
- **Favorites (formerly preferred sources):** a separate Google feature with its own button markup; not structured data.

## Foundation checklist

- [ ] `WebSite` on the home page with `name`, `url`, optional `alternateName`.
- [ ] `Organization` on the home or about page with logo and `sameAs`.
- [ ] `BreadcrumbList` on nested pages, matching the visible trail.
- [ ] Nothing you want shown is blocked by `robots.txt` or `noindex`.
- [ ] Hand off: titles and descriptions to `marketing-seo-audit`, icons to `devops-deploy-site-readiness`.
