# Platforms

**The gate must run before every file.** Frameworks often serve built pages and static files without calling their own middleware (prerendered pages in SvelteKit and Astro, for example). Use the framework's only for Next.js; otherwise use the host's, as below.

| Site | Copy `gate.ts` to | Copy the adapter to |
|---|---|---|
| Next.js 16, any host | `src/gate.ts` | `nextjs.ts` → `src/proxy.ts` |
| Next.js 15 | `src/gate.ts` | `nextjs.ts` → `src/middleware.ts`, with the function renamed `middleware` |
| Anything else on Vercel | `gate.ts` at the project root | `vercel.ts` → `middleware.ts` beside it |
| Anything else on Netlify | `netlify/lib/gate.ts` | `netlify.ts` → `netlify/edge-functions/gate.ts` |
| Anything else on Cloudflare Pages | `gate.ts` at the project root | `cloudflare-pages.ts` → `functions/_middleware.ts` |

Adapters are in `assets/adapters/`. Tested: Next.js 16.5 and 15.5 as production builds; Cloudflare and Netlify in their local servers; the Vercel build output, run directly. Run the check on a deployed preview too.

## Next.js

- Without a `src/` folder, both files go at the top level, beside `app/`.
- **A site with its own proxy or middleware:** the gate goes first, on every path. Call the site's function in place of `NextResponse.next()`, only for the paths its old `matcher` had, and set the gate's headers on what it returns. The exported `matcher` stays `/:path*`: anything outside it skips the gate.
- **Take the latest patch release** and run `npm audit`. Some old releases let a request header skip middleware (CVE-2025-29927). The check tries it.
- `output: "export"` has no proxy. Use the host's adapter.
- `basePath` or `i18n` in `next.config` changes the paths the proxy sees. Adapt `/gate` and run the check.

## Vercel, any other framework or plain files

- Install `@vercel/functions`. A site with no `package.json` needs one: `{ "private": true, "dependencies": { "@vercel/functions": "^4" } }`.
- Keep the site's files in a folder of their own, such as `public/`, set as the output directory. If the project root is what gets served, `gate.ts` is served too once the site opens.
- Local servers such as `vite` don't run the gate. Deploy a preview and check that.
- If previews ask for a Vercel login, the check needs a way past it: the project's Protection Bypass for Automation.

## Netlify

`npx netlify dev` runs the gate locally and reads the settings from `.env`. For types, install `@netlify/edge-functions` as a development dependency.

## Cloudflare Pages

`npx wrangler pages dev <output folder>` runs the gate locally and reads the settings from `.dev.vars`. Remove any `_routes.json` that excludes paths: what it excludes skips the gate. For a Worker with static assets, set `run_worker_first` and call `gate(request, env)` at the start of `fetch`. That setup is untested here.

## Other hosts

`gate(request, settings)` takes a standard `Request` and answers `{ response }`, to send as it is, or `{ headers }`, to add to whatever the site answers, files included. An adapter is those two cases, in a place that runs before every file. A host that only serves files can't run it.

## Security policies

A Content-Security-Policy set by the site or host can also reach the locked page, on top of the gate's own.

- `form-action 'none'` stops codes from being sent. Change it to `'self'`.
- A `script-src` or `default-src` without inline scripts stops links from entering the code by themselves. Typing it still works. Some hosts let the gate's own policy win; look in a browser.
