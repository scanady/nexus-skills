# Implementation Patterns (Next.js App Router, Vercel)

Copy-adapt these. Match the repo's existing conventions (file locations, naming, formatting) — these are shapes, not mandates. For other frameworks, apply the same outputs (the live HTML/headers are what matter) with that framework's metadata API. Before using Next.js 16 APIs, check the installed version's docs (`node_modules/next/dist/docs` when present).

## 1. Single source of truth for the site origin

```ts
// lib/site.ts
/** Canonical production origin. MUST equal the hosting primary domain (www vs apex). */
export const CANONICAL_ORIGIN = "https://www.example.com";

/** Origin for absolute URLs in this deployment (previews get their own so OG images resolve). */
export const SITE_URL =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL
    ? `https://${process.env.VERCEL_BRANCH_URL}`
    : process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : CANONICAL_ORIGIN;

export const SITE_NAME = "Example";
export const SITE_DESCRIPTION = "…"; // keep in sync with the live home description
```

- **Do not** derive production from `VERCEL_PROJECT_PRODUCTION_URL`: Vercel fills it with the *shortest* production custom domain — the apex — even when `www` is the primary domain. That silently recreates the apex/www split.
- If an env override is wanted (`NEXT_PUBLIC_SITE_URL`), list it in `.env.example` and set it in Production; a missing env var falling back to the wrong host is the classic failure.
- Feed everything from these constants: `metadataBase`, canonicals, sitemap, robots, JSON-LD `@id`s, llms.txt, email links.

## 2. Root metadata and the per-page helper

```ts
// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — tagline`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US" },
  twitter: { card: "summary_large_image" },
  robots: process.env.VERCEL_ENV === "production" || !process.env.VERCEL_ENV
    ? { index: true, follow: true, googleBot: { "max-image-preview": "large" } }
    : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };
```

```ts
// lib/seo.ts
import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME };

/** Page metadata. Restates OG/Twitter in full because Next replaces nested objects. */
export function pageMetadata(opts: {
  title: string; description: string; path: string;
  image?: { url: string; width: number; height: number; alt: string };
  type?: "website" | "article"; absoluteTitle?: boolean; noindex?: boolean;
}): Metadata {
  const image = opts.image ?? OG_IMAGE;
  const description = opts.description.length > 160
    ? opts.description.slice(0, 157).replace(/\s+\S*$/, "") + "…" : opts.description;
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description,
    alternates: { canonical: opts.path },
    openGraph: { title: opts.title, description, url: opts.path, siteName: SITE_NAME,
                 type: opts.type ?? "website", locale: "en_US", images: [image] },
    twitter: { card: "summary_large_image", title: opts.title, description, images: [image.url] },
    ...(opts.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
```

## 3. robots.ts (explicit AI-bot policy, no `host:`)

```ts
// app/robots.ts
import type { MetadataRoute } from "next";
import { CANONICAL_ORIGIN } from "@/lib/site";

// Owner decision — record it. Answer bots cite/link the site; training bots feed model training.
const ANSWER_BOTS = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User",
                     "PerplexityBot", "Perplexity-User"];
const TRAINING_BOTS = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot",
                       "meta-externalagent", "Bytespider"];
const BLOCK_TRAINING = false;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] },
      { userAgent: ANSWER_BOTS, allow: "/" },
      ...(BLOCK_TRAINING ? [{ userAgent: TRAINING_BOTS, disallow: "/" }] : []),
    ],
    sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
  };
}
```

## 4. sitemap.ts (from the content registry, real dates)

```ts
// app/sitemap.ts
import type { MetadataRoute } from "next";
import { CANONICAL_ORIGIN } from "@/lib/site";
import { pages, posts } from "@/lib/content"; // the same registry that renders pages

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map((p) => ({ url: `${CANONICAL_ORIGIN}${p.path}`, lastModified: p.updated })),
    ...posts.map((p) => ({ url: `${CANONICAL_ORIGIN}/blog/${p.slug}`, lastModified: p.updatedAt ?? p.publishedAt })),
  ];
}
```

Omit `lastModified` rather than stamping `new Date()` on every build. Exclude noindex, redirecting, and gated URLs. Above 50k URLs use `generateSitemaps`.

## 5. llms.txt (generated, static)

```ts
// app/llms.txt/route.ts
import { CANONICAL_ORIGIN, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site";
import { pages } from "@/lib/content";

export const dynamic = "force-static";

export function GET() {
  const body = [
    `# ${SITE_NAME}`, "", `> ${SITE_DESCRIPTION}`, "", "## Pages", "",
    ...pages.map((p) => `- [${p.title}](${CANONICAL_ORIGIN}${p.path}): ${p.summary}`), "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
```

## 6. JSON-LD (escaped, @id graph)

```tsx
// components/json-ld.tsx
export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

// home page / layout
const graph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${CANONICAL_ORIGIN}/#organization`, name: SITE_NAME,
      url: CANONICAL_ORIGIN, logo: `${CANONICAL_ORIGIN}/icon-512.png`, sameAs: ["https://www.linkedin.com/company/…"] },
    { "@type": "WebSite", "@id": `${CANONICAL_ORIGIN}/#website`, name: SITE_NAME,
      alternateName: "example.com", url: CANONICAL_ORIGIN, publisher: { "@id": `${CANONICAL_ORIGIN}/#organization` } },
  ],
};
```

Personal sites: `Person` (+ `ProfilePage` on the about page) instead of `Organization`. Deeper types → `marketing-seo-structured-data`.

## 7. Icon set (file conventions)

```
app/favicon.ico        16, 32, 48 (multi-size ICO)   ← Google Search uses this; SVG is not supported there
app/icon.svg           optional; may include @media (prefers-color-scheme: dark)
app/apple-icon.png     180×180, opaque background     (or apple-icon.tsx via ImageResponse; never .svg)
app/manifest.ts        192 + 512 PNG, plus a 512 "maskable" with ~10% safe padding
```

Generate from a square master (≥ 512px, opaque tile, simple glyph):

```bash
# ImageMagick 7
magick master-512.png -resize 180x180 app/apple-icon.png
magick master-512.png -define icon:auto-resize=48,32,16 app/favicon.ico
magick master-512.png -resize 192x192 public/icon-192.png && cp master-512.png public/icon-512.png
# SVG master: rsvg-convert -w 512 -h 512 icon.svg -o master-512.png  (or resvg)
```

```ts
// app/manifest.ts
import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Example", short_name: "Example", start_url: "/", display: "browser",
    background_color: "#ffffff", theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
```

If the repo already uses `metadata.icons`, keep one approach: either file conventions or `icons`, not both fighting. Make sure an ICO/PNG ≥ 48px is declared first-class (Google takes the first suitable icon it can use).

## 8. Open Graph image

```tsx
// app/opengraph-image.tsx  (twitter-image.tsx can re-export it)
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Example — tagline";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// No `export const runtime = "edge"` — deprecated for metadata images in Next 16 (as of 2026-09).

export default async function Image() {
  const font = await readFile(join(process.cwd(), "src/app/fonts/Display-Bold.ttf"));
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center",
                    padding: 80, background: "#111", color: "#fff", fontSize: 72, fontFamily: "Display" }}>
      Example — tagline
    </div>),
    { ...size, fonts: [{ name: "Display", data: font, weight: 700 }] },
  );
}
```

Satori needs TTF/OTF (not WOFF2). Check fonts into the repo rather than fetching at build. Per-route `opengraph-image.tsx` for pages that get shared. For DB-backed images, version the URL (e.g., `generateImageMetadata` id = content version) and cache immutably.

## 9. Security headers (static-render safe)

```ts
// next.config.ts
const securityHeaders = [
  { key: "Content-Security-Policy",
    value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig = {
  poweredByHeader: false,
  async headers() { return [{ source: "/:path*", headers: securityHeaders }]; },
};
export default nextConfig;
```

- `form-action 'self'` breaks forms that post to another origin (e.g., a hosted form provider) — add that origin.
- HSTS: Vercel already sends `max-age=63072000`. Add `includeSubDomains`/`preload` only by owner decision.
- Full `script-src` CSP needs a per-request nonce from `proxy.ts` (Next 16; `middleware.ts` before), which makes every page dynamic. Start with `Content-Security-Policy-Report-Only` and include analytics/ads hosts.

## 10. Analytics

**Cookieless Plausible, proxied first-party** (survives blockers, no banner needed; disclose it in the privacy policy):

```ts
// next.config.ts
async rewrites() { return [{ source: "/a/e", destination: "https://plausible.io/api/event" }]; },
```

```ts
// components/analytics.tsx ("use client")
import { init, track } from "@plausible-analytics/tracker";
// init({ domain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN!, endpoint: "/a/e",
//   transformRequest: (p) => ({ ...p, u: p.u.split("?")[0].split("#")[0] }) }) // strip tokens/PII
```

Gate on `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (set in Production only).

**GA4 with Consent Mode v2** (when GA4 is required):

```tsx
// app/layout.tsx
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";

const EEA_UK_CH = ["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IS","IE","IT","LV","LI",
  "LT","LU","MT","NL","NO","PL","PT","RO","SK","SI","ES","SE","GB","CH"];

// inside <body>, before GoogleAnalytics:
<Script id="consent-default" strategy="beforeInteractive">{`
  window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);}
  gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',
    ad_personalization:'denied',region:${JSON.stringify(EEA_UK_CH)},wait_for_update:500});
  gtag('consent','default',{ad_storage:'denied',analytics_storage:'granted',ad_user_data:'denied',ad_personalization:'denied'});
`}</Script>
{process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
```

The CMP/banner calls `gtag('consent','update',{…})` on choice and must offer a way to change it later. Ads in EEA/UK/CH require a Google-certified CMP (TCF 2.2). Update the privacy policy in the same change.

## 11. Contact form server action (hardened)

```ts
// app/contact/actions.ts
"use server";
import { headers } from "next/headers";
import { Resend } from "resend";
import { z } from "zod";

const Schema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(1).max(5000),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[c]!);

export async function submitContact(_: unknown, form: FormData) {
  const parsed = Schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields." };
  if (parsed.data.website) return { ok: true }; // bot: pretend success, send nothing

  const key = process.env.RESEND_API_KEY, from = process.env.CONTACT_FROM_EMAIL, to = process.env.CONTACT_TO_EMAIL;
  if (!key || !from || !to) return { ok: false, error: "Message could not be sent. Please email us directly." }; // fail closed

  const ip = (await headers()).get("x-real-ip") ?? "unknown";
  if (!(await allowRequest(`contact:${ip}`, 3, 3600))) return { ok: false, error: "Too many messages. Try again later." };

  const { name, email, message } = parsed.data;
  const { error } = await new Resend(key).emails.send({
    from, to, replyTo: email, subject: `Website enquiry from ${name}`,
    html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;</p><p>${esc(message).replace(/\n/g, "<br>")}</p>`,
  });
  return error ? { ok: false, error: "Message could not be sent. Please try again." } : { ok: true };
}
```

`allowRequest` must be durable — Upstash Ratelimit/Vercel KV or a database row — not an in-memory `Map`. Add Cloudflare Turnstile if bots get past the honeypot. `from` must be on a verified sending domain.

## 12. Errors and real 404s

- `app/not-found.tsx` + `notFound()` from data lookups → real 404 status. Never render "not found" content with 200.
- `app/error.tsx` (client) and `app/global-error.tsx` for crashes.
- Renamed slugs: `permanentRedirect()` (308) to the new slug; keep a redirect map file with tests.

## 13. Redirects

- Host redirects (apex↔www, legacy domains) belong in the **hosting domain settings** (Vercel: Project → Domains → set primary, others "Redirect to" with 308). Keeps them out of code and one hop.
- Path redirects: `next.config.ts` `redirects()` with `permanent: true`; host-scoped ones via `has: [{ type: "host", value: "old.example.com" }]` when the old domain is attached to the same project.
- Next 16 renamed `middleware.ts` → `proxy.ts`; prefer config redirects over proxy logic for anything static.

## Other frameworks (generic fallback)

The templates above are Next.js-specific. On any other stack, do the same checks (checklist IDs) and set each item where that framework puts it:

Astro (`@astrojs/sitemap`, `site` in `astro.config`, `<link rel=canonical>` from `Astro.url`), SvelteKit (`+layout.svelte` head, `hooks.server.ts` for headers), static hosts (`_headers`/`_redirects` on Netlify/Cloudflare Pages). The checks are identical; only the place you set them differs.
