# @ifoundry/kure-insights SDK

One package sends web analytics (trackd) and in-app feedback (Feedbackr). Parts you do not configure do not load. Check details against the installed version's README (`node_modules/@ifoundry/kure-insights/README.md`) when they matter. Server `visit()`, `id`, and `headers` need 0.2.1 and a trackd that has `/api/visit`; the Next.js helpers need 0.2.2. Older packages lack them: upgrade.

## Find existing tracking

Search the app's source, not `node_modules` or build output:

| Pattern | Means |
|---|---|
| `@ifoundry/kure-insights` | Package in use. Check which entry points and the version. |
| `<Insights`, `<Analytics` | Tracker loaded in a layout |
| `track(` | Custom events. Check the import: Insights, Plausible, or other. |
| `plausible(`, `@plausible-analytics/tracker` | Plausible events. Insights does not receive them. |
| `gtag(`, `dataLayer.push` | GA4 or GTM. Insights does not receive them. |
| `posthog.capture`, `analytics.track`, `mixpanel.track` | Other tools |
| `feedbackr`, `Feedbackr.init`, `feedback.` | Feedback widget |
| `KURE_` | Settings: public (`NEXT_PUBLIC_KURE_*`, `VITE_KURE_*`) and server (`KURE_TRACKD_*`) |

An event sent only to another tool is a gap. Add the Insights call beside it. Remove the other tool only when the user asks.

## Entry points

| Import | Provides |
|---|---|
| `@ifoundry/kure-insights` | `init`, `track`, `flags`, `identify`, `feedback`, `enableVitals` (plain JS) |
| `@ifoundry/kure-insights/react` | `<Analytics />`, `<SpeedInsights />`, `<Feedback />`, `<Insights env={import.meta.env} />`, `useTrack()`, `useFeedback()` |
| `@ifoundry/kure-insights/next` | `<Insights userId={…} />`, `<SpeedInsights />`, `createProxyHandler()` |
| `@ifoundry/kure-insights/vue`, `/nuxt`, `/svelte`, `/astro` | Framework setup |
| `@ifoundry/kure-insights/server` | `track`, `flush`, `init`, `createTracker`, `visit` (0.2.1) |
| `@ifoundry/kure-insights/next/server` (0.2.2) | `trackAction`, `saveVisit`, `trackLater`, `flush` for Next.js App Router |
| `@ifoundry/kure-insights/proxy`, `/proxy/vercel`, `/proxy/cloudflare`, `/proxy/netlify` | First-party proxy handlers |

## Browser events

For intent only (checkout opened, plan selected). Outcomes go on the server.

```ts
import { track, flags, identify } from "@ifoundry/kure-insights";

track("plan_selected", { props: { plan_name: "pro", billing_period: "monthly" } });
flags({ pricing_page: "v2" });   // later events carry it; split by event:flag:pricing_page
identify(user?.id ?? null);      // identified sites only; call on each page load
```

- `track` queues calls made before `init` or before the script loads. On the server, browser `init`, `track`, and `feedback` do nothing.
- `localhost`, `*.localhost`, and `file:` pages send nothing and log what would go. `local: true` sends anyway.

## Server events

Settings: `KURE_TRACKD_URL`, `KURE_TRACKD_DOMAIN`, `KURE_TRACKD_PROXY_SECRET`, or `createTracker({ url, domain, proxySecret })`. The proxy secret is required in practice: without it the visitor's address travels in `X-Forwarded-For`, which trackd trusts only from proxies in its `TRUST_PROXY`, so on most hosts every server event is dropped as data-center traffic. Node 20 or later.

```ts
import { createTracker } from "@ifoundry/kure-insights/server";

const tracker = createTracker({ url, domain, proxySecret });   // only when all three are set
tracker.track("sign_up", {
  request,                                    // or headers (0.2.1), or ip + userAgent
  url: `${origin}/get-started`,               // the page the visitor acted on
  props: { method: "email", plan_name: "pro" },
});
after(() => tracker.flush());                 // Next.js; else waitUntil(...) or await flush() before returning
```

| Field | Use |
|---|---|
| `request` | Fills address, browser, page, referrer. From 0.2.1 the `Referer` is the page for any request that is not a page navigation; still pass `url` from an API route. |
| `headers` (0.2.1) | For code with headers only. On 0.2.1 Next's `await headers()` fails (`headersOf(...).get is not a function`): pass `new Headers(await headers())`, or use 0.2.2 and its helpers. |
| `ip`, `userAgent` | The visitor's address (first `X-Forwarded-For` entry) and `User-Agent` |
| `url` | Full URL of the page the event belongs to. Default: the site's front page. |
| `props`, `revenue` | Properties; `{ currency, amount }` for money |
| `userId` | Opaque id, kept on identified sites only |
| `id` (0.2.1) | The outcome key (order, checkout session, lead id). trackd records an id once per site for 30 days, so retries and repeat observations count once. |
| `visit` (0.2.1) | A visit id from `visit()`: the event joins that visitor's session and source, from any server, any time within 90 days. No `ip` or `userAgent` needed. |
| `environment`, `deployment` options (0.2.1) | Marks every server event (`KURE_ENVIRONMENT`, `KURE_DEPLOYMENT`) |

Behaviour:
- Queued; sent in batches of 20 or after a second; a failed send goes to `onError` and is not retried.
- `track()` never throws: it reports once (`[insights]` in the logs) and drops. Packages older than 0.2.1 lack `visit()`, `id`, and `headers`: upgrade.
- There is no localhost guard on the server. Keep the variables out of local and staging environments.

### Next.js App Router (0.2.2)

```ts
import { trackAction, saveVisit, trackLater, flush } from "@ifoundry/kure-insights/next/server";

await trackAction("sign_up", { url: `${origin}/get-started`, props: { method: "email" } });   // server action or route handler
const visit = await saveVisit({ url: `${origin}/get-started` });                              // string | null
trackLater("purchase", { visit, id: invoice.id, revenue });                                   // webhook or job
```

- They read `headers()`, send after the response with `after()`, and do nothing unless all three server variables are set. `trackAction` with a `visit` does not read headers.
- `trackLater` schedules `after(flush)` inside a request; outside one (a job), `await flush()` yourself.

## Outcomes decided outside the visitor's request

A payment webhook, an async job, or a trial that turns paid days later has no visitor request. Without a link, trackd drops the event as server traffic or counts it with no source.


```ts
import { createTracker } from "@ifoundry/kure-insights/server";

// 1. In the visitor's request that starts it (create checkout). From an API route, pass the page the visitor is on.
const visit = await tracker.visit(request, { url: `${origin}/get-started` });   // string | null, never throws
const link = visit ? { insightsVisit: visit } : {};
await stripe.checkout.sessions.create({
  …,
  metadata: { …, ...link },                                  // read by checkout.session.completed
  subscription_data: { metadata: { …, ...link } },           // read by every later invoice.paid
});

// 2. Where the outcome is decided (webhook), any time within 90 days. No visit → send nothing.
const visit = session.metadata?.insightsVisit;
if (visit) tracker.track("sign_up", { visit, id: session.id, url: `${origin}/get-started/success`, props: { plan_name } });
await tracker.flush();
```

- Keep the visit id everywhere a later outcome reads from: the checkout session for the sign-up, the subscription for every invoice. It is an opaque reference, not personal data. Do not store the visitor's IP or user agent instead.
- Never send a webhook event without `visit`: trackd drops it as server traffic. Send nothing and record the gap.
- `purchase` from `invoice.paid`: the visit from `invoice.parent.subscription_details.metadata`, `id: invoice.id`, `revenue: { currency: invoice.currency.toUpperCase(), amount: invoice.amount_paid / 100 }`. Skip invoices with `amount_paid` 0 (the trial's own). Renewals count too: the plan says `purchase` is revenue by source, not a count of new customers.
- Write in the plan's known limits: orders started before the deploy carry no visit and are not counted; when `visit()` returns null (trackd unreachable), that order is not counted.


## Where to put each event

| Event kind | Place | Why |
|---|---|---|
| Account created, payment confirmed, lead stored | Server, after the write succeeds | Ad blockers cannot drop it. Failures do not count. |
| Decided in a webhook or job | Server, with `visit` and `id` | No visitor request exists there |
| Checkout started, form opened, plan selected | Browser, or server where the session is created | Intent |
| Confirmation shown in place | Server, where the form is accepted | No page view exists to count |

## The app's analytics module

Next.js apps on 0.2.2 use the helpers above and need no tracker wrapper. A thin module is still worth having for one thing: a typed union of the app's event names and properties, so a call site cannot invent a name. Other hosts wrap the server SDK:

- Creates the tracker only when url, domain, and proxy secret are all set; otherwise every call does nothing.
- Validates the three variables with the app's other settings, all or none.
- Types the allowed events and their properties.
- Sends after the response.

## Proxy

Ad blockers block known analytics hosts. The first-party proxy serves the tracker and ingest from the site's own domain. It also makes trackd see the visitor at the same address as the server events: without it, the browser can reach trackd over IPv6 or a privacy relay and the site over IPv4, and a server conversion lands in a different visit from the page views that led to it. Turn the proxy on whenever the site sends server events.
- Next.js App Router: `init` adds the route unless `--no-proxy`. Next treats a folder named `_i` as private, so the route lives at `app/%5Fi/[...path]/route.ts` and exports `createProxyHandler()` as `GET` and `POST`. Vercel, Cloudflare, Netlify: the `/proxy/*` handlers. Other Fetch hosts: `createProxyHandler({ trackd, trackdSecret, clientIp })`.
- Exclude `/_i` from the app's middleware matcher (auth, host rewrites, locale redirects). Middleware that redirects or rewrites it breaks every browser event.
- Set `NEXT_PUBLIC_KURE_TRACKD_PROXY=/_i`, in production only, beside the server variables the proxy needs (`KURE_TRACKD_URL`, `KURE_TRACKD_PROXY_SECRET`). Run it only behind a host that sets `X-Forwarded-For`.
- A site Content-Security-Policy must allow the trackd origin when the proxy is off; `init` prints the sources.

## Where the tracker loads

- Load the analytics tracker once, in the root layout, on every host. Separate prospects from app, portal, and customer hosts with segments, not by leaving the tracker out: a visitor who moves from marketing to the app keeps one visit.
- Another `<Insights />` on the page (a portal's feedback widget) sets `analytics={false}`; the root one sets `feedback={false}` when feedback runs in only some areas.
- Session replay and heatmaps stay off on pages that show private client data.

## Tracker settings

| Setting | Effect | Caution |
|---|---|---|
| `…_TRACKD_OUTBOUND_LINKS=true` | `Outbound Link: Click` events | Safe |
| `…_TRACKD_FILE_DOWNLOADS=true` | `File Download` events | Safe |
| `…_TRACKD_VITALS=true` | Core Web Vitals | Safe |
| `…_TRACKD_QUERY=a,b` | Keep named query parameters as properties | Never list parameters that carry PII |
| `…_TRACKD_HEATMAPS=true` | Click and scroll positions | Every page the tracker runs on |
| `…_TRACKD_REPLAY=true` | Session replay | Needs a legal basis and visitor notice. Mask with `data-trackd-mask`, block with `data-trackd-block`. |

With a tracker id (`…_TRACKD_SCRIPT=tk-…`) these follow the site's console settings instead. `localStorage.trackd_ignore = "true"` stops one browser from sending: set it on team machines.

## Tests

Mock the module and check what would be sent:

```ts
const tracker = vi.hoisted(() => ({ track: vi.fn(), flush: vi.fn(async () => {}) }));
vi.mock("@ifoundry/kure-insights/server", () => ({ createTracker: () => tracker }));
// set the three variables before the app reads its environment

expect(tracker.track).toHaveBeenCalledWith("sign_up", expect.objectContaining({ url: "https://example.com/get-started", props: { method: "email", plan_name: "pro" } }));
```

Cover: the event with its page and properties; a refused or failed attempt sends nothing; the same outcome seen twice sends once. With `after()` mocked to run its callback, await the scheduled work before asserting.
