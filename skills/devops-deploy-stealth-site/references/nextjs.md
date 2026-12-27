# Next.js

Tested on Next.js 16.5 and 15.5, App Router.

## Install

1. `npm i pg` and `npm i -D @types/pg`.
2. Copy, using the project's own source root (`src/` or the top level):

| From | To |
|---|---|
| `assets/gate/*.ts` | `src/gate/` |
| `assets/nextjs/visitor.ts`, `assets/nextjs/visit-recorder.tsx` | `src/gate/` |
| `assets/nextjs/proxy.ts` | `src/proxy.ts` (beside `app/`) |

3. Put `<VisitRecorder />` at the end of `<body>` in the root layout. It is what records pages, moves within the site included.
4. Without the `@/` import alias, change the import in `proxy.ts` to a relative one.

There are no routes to add: the proxy answers everything under `/gate`. Check that the site has no page there; if it does, rename the path in `gate.ts`, `pages.ts` and `visit-recorder.tsx`.

## Versions

- **16 and later:** as above.
- **15.5:** name the file `middleware.ts`, the function `middleware`, and use `export const config = { runtime: "nodejs", matcher: "/:path*" }`. The gate needs Node's crypto and Postgres, which the edge runtime lacks.
- **Older:** upgrade first. Some old releases also let a request header skip middleware altogether (CVE-2025-29927). `check-gate.mjs` tries it.

Run `npm audit` and take the latest patch release. The gate is only as good as the proxy layer under it.

## A site that already has a proxy or middleware

The gate goes first, for every path. The site's own code then runs for the paths it used to match:

```ts
const response = sitePaths.test(request.nextUrl.pathname) ? await siteProxy(request) : NextResponse.next();
```

Then set the decision's headers on that response, as the template does. Move the old `matcher` into `sitePaths`: the exported `matcher` must stay `/:path*`, since anything outside it skips the gate.

## Knowing who is visiting

`currentVisitor()` gives the name, company and audience to a server component, action or route handler, or null. Pages that call it are rendered per request. With Cache Components on, the build fails unless the call sits inside `<Suspense>`:

```tsx
<Suspense fallback={<Greeting />}><PersonalGreeting /></Suspense>
```

Never pass its result to something cached with `"use cache"` or saved between requests: one visitor would see another's.

## Things to know

- **`output: "export"`** has no proxy. Use another adapter from `other-stacks.md`.
- **`basePath` or `i18n` in `next.config`:** Next.js takes these off the path before the proxy sees it, and the gate's own links lack them. Adapt the `/gate` paths and run the check.
- **A Content-Security-Policy in `next.config`** also applies to the locked page, on top of the gate's own. If it forbids inline scripts, personal links stop entering the code by themselves; typing it still works. If its `form-action` is `'none'`, no code can be entered at all: allow `'self'`, and the site address too when there are two.
- **Static pages stay static.** The build does not change; the proxy decides who receives them.
