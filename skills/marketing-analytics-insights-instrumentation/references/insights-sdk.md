# @ifoundry/insights SDK

One package sends web analytics (trackd) and in-app feedback (Feedbackr). Parts you do not configure do not load. Confirm details against the package README of the installed version (`node_modules/@ifoundry/insights/README.md`) when they matter.

## Find existing tracking

Search the app's source, not `node_modules` or build output:

| Pattern | Means |
|---|---|
| `@ifoundry/insights` | Package in use. Check which entry points. |
| `<Insights` , `<Analytics` | Tracker loaded in a layout |
| `track(` | Custom events. Check the import: Insights, Plausible, or other. |
| `plausible(` , `window.plausible` | Plausible events. Insights does not receive them. |
| `gtag(` , `dataLayer.push` | GA4 or GTM. Insights does not receive them. |
| `posthog.capture`, `analytics.track`, `mixpanel.track` | Other tools |
| `feedbackr`, `Feedbackr.init` | Feedback widget |

An event sent only to another tool is a gap. Fix it by adding an Insights call next to the existing one, not by removing the other tool, unless the user asks.

## Entry points

| Import | Provides |
|---|---|
| `@ifoundry/insights` | `init`, `track`, `flags`, `identify`, `feedback` (plain JS) |
| `@ifoundry/insights/react` | `<Analytics />`, `<SpeedInsights />`, `<Feedback />`, `<Insights env={import.meta.env} />`, `flags()`, `identify()`, `useTrack()`, `useFeedback()` |
| `@ifoundry/insights/next` | `<Insights />`, `createProxyHandler()` |
| `@ifoundry/insights/vue` | `app.use(insights, {...})`, `useInsights()` |
| `@ifoundry/insights/nuxt` | Nuxt module |
| `@ifoundry/insights/svelte` | `initInsights($env)` |
| `@ifoundry/insights/astro` | `integrations: [insights()]` |
| `@ifoundry/insights/server` | Server `track()` and `flush()` |

## Browser events

```ts
import { track, flags, identify } from "@ifoundry/insights";

track("begin_checkout", { props: { plan_name: "pro", billing_period: "monthly" } });
flags({ pricing_page: "v2" });   // later events carry the flag; split metrics by event:flag:pricing_page
identify(user?.id ?? null);      // only on identified sites; call on each page load
```

- `track` queues calls made before `init` or before the script loads.
- On the server, browser `init`, `track`, and `feedback` do nothing.
- `localhost` and `file:` pages send nothing. The console logs what would go. `local: true` sends anyway.
- React: `useTrack()` returns `track`. Next: `<Insights userId={user?.id ?? null} />` calls `identify` for you.

## Server events

Use for outcomes: account created, payment confirmed, lead accepted.

```ts
import { track, flush } from "@ifoundry/insights/server";

track("purchase", {
  request,                                   // the visitor's request: required for a real visitor
  userId: user.id,                           // kept only on identified sites
  props: { plan_name: "pro" },
  revenue: { currency: "USD", amount: 19 },
});
await flush();                               // serverless: before the handler returns
```

- Reads `IFOUNDRY_TRACKD_URL`, `IFOUNDRY_TRACKD_DOMAIN`, `IFOUNDRY_TRACKD_PROXY_SECRET`, or `init({ url, domain, proxySecret })`.
- Without `request` (or `ip` and `userAgent`) trackd sees the server and drops the event as a bot.
- Batches of up to 20, or after one second.
- Server events also take `url` (the page the event belongs to; default the front page) and `referrer`. A failed send calls `onError` and is not retried.
- Webhooks (Stripe and similar) have no visitor request, so trackd drops their events as bot traffic. Send the event from a handler the visitor's browser calls: for example the success page's server code, after it confirms the payment status with the provider. Store the visitor's IP and user agent with the pending order only if the privacy policy allows it.
- For tests, `createTracker({ fetch })` takes a fake `fetch`.

## Where to put each event

| Event kind | Place | Why |
|---|---|---|
| Account created, payment confirmed, lead stored | Server, after the write succeeds | Ad blockers cannot drop it. Failures do not count. |
| Checkout started, form opened, plan selected | Browser, on the action | Only the browser knows |
| Form sent and accepted | Server action or API route, after validation | A failed submit must not count |
| Confirmation shown in place (no new page) | Server, where the form is accepted | No page view exists to count |

## Proxy

Ad blockers block known analytics hosts. The first-party proxy serves the tracker and ingest from the site's own domain.

- Next.js App Router: `init` adds the route unless `--no-proxy`.
- Vercel, Cloudflare, Netlify: `@ifoundry/insights/proxy/vercel`, `/cloudflare`, `/netlify`.
- Other Fetch hosts: `createProxyHandler({ trackd, trackdSecret, feedbackr, feedbackrSecret, clientIp })` from `@ifoundry/insights/proxy`.
- Set `NEXT_PUBLIC_IFOUNDRY_TRACKD_PROXY=/_i` (and `..._FEEDBACKR_PROXY=/_i/f`).
- Run it only behind a host that sets `X-Forwarded-For`.

## Optional tracker settings

| Setting | Effect | Caution |
|---|---|---|
| `..._TRACKD_OUTBOUND_LINKS=true` | `Outbound Link: Click` events | Safe |
| `..._TRACKD_FILE_DOWNLOADS=true` | `File Download` events | Safe |
| `..._TRACKD_VITALS=true` | Core Web Vitals | Safe |
| `..._TRACKD_QUERY=a,b` | Keep named query params as props | Never list params that carry PII |
| `..._TRACKD_HEATMAPS=true` | Click and scroll positions | Covers every page the tracker runs on |
| `..._TRACKD_REPLAY=true` | Session replay | Needs a legal basis and visitor notice. Mask with `data-trackd-mask`, block with `data-trackd-block`. |

With a tracker id (`..._TRACKD_SCRIPT=tk-...`), these follow the site's console settings instead.

`localStorage.trackd_ignore = "true"` in a browser stops that browser from sending. Use it on team machines.

## Tests

Mock the module and check the call:

```ts
vi.mock("@ifoundry/insights/server", () => ({ track: vi.fn(), flush: vi.fn() }));
// ...run the handler...
expect(track).toHaveBeenCalledWith("sign_up", expect.objectContaining({ props: { method: "email" } }));
```

Add one test for the failure path: a rejected signup sends no `sign_up`.
