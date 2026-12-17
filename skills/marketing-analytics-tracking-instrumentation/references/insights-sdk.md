# @ifoundry/insights SDK

One package sends web analytics (trackd) and in-app feedback (Feedbackr). Parts you do not configure do not load. Check details against the installed version's README (`node_modules/@ifoundry/insights/README.md`) when they matter. Features marked **0.1.6** need that version and a trackd that has `/api/visit`; on older versions use the fallback given with each.

## Find existing tracking

Search the app's source, not `node_modules` or build output:

| Pattern | Means |
|---|---|
| `@ifoundry/insights` | Package in use. Check which entry points and the version. |
| `<Insights`, `<Analytics` | Tracker loaded in a layout |
| `track(` | Custom events. Check the import: Insights, Plausible, or other. |
| `plausible(`, `@plausible-analytics/tracker` | Plausible events. Insights does not receive them. |
| `gtag(`, `dataLayer.push` | GA4 or GTM. Insights does not receive them. |
| `posthog.capture`, `analytics.track`, `mixpanel.track` | Other tools |
| `feedbackr`, `Feedbackr.init`, `feedback.` | Feedback widget |
| `IFOUNDRY_` | Settings: public (`NEXT_PUBLIC_IFOUNDRY_*`, `VITE_IFOUNDRY_*`) and server (`IFOUNDRY_TRACKD_*`) |

An event sent only to another tool is a gap. Add the Insights call beside it. Remove the other tool only when the user asks.

## Entry points

| Import | Provides |
|---|---|
| `@ifoundry/insights` | `init`, `track`, `flags`, `identify`, `feedback`, `enableVitals` (plain JS) |
| `@ifoundry/insights/react` | `<Analytics />`, `<SpeedInsights />`, `<Feedback />`, `<Insights env={import.meta.env} />`, `useTrack()`, `useFeedback()` |
| `@ifoundry/insights/next` | `<Insights userId={…} />`, `<SpeedInsights />`, `createProxyHandler()` |
| `@ifoundry/insights/vue`, `/nuxt`, `/svelte`, `/astro` | Framework setup |
| `@ifoundry/insights/server` | `track`, `flush`, `init`, `createTracker`; `visit` (0.1.6) |
| `@ifoundry/insights/proxy`, `/proxy/vercel`, `/proxy/cloudflare`, `/proxy/netlify` | First-party proxy handlers |

## Browser events

For intent only (checkout opened, plan selected). Outcomes go on the server.

```ts
import { track, flags, identify } from "@ifoundry/insights";

track("plan_selected", { props: { plan_name: "pro", billing_period: "monthly" } });
flags({ pricing_page: "v2" });   // later events carry it; split by event:flag:pricing_page
identify(user?.id ?? null);      // identified sites only; call on each page load
```

- `track` queues calls made before `init` or before the script loads. On the server, browser `init`, `track`, and `feedback` do nothing.
- `localhost`, `*.localhost`, and `file:` pages send nothing and log what would go. `local: true` sends anyway.

## Server events

Settings: `IFOUNDRY_TRACKD_URL`, `IFOUNDRY_TRACKD_DOMAIN`, `IFOUNDRY_TRACKD_PROXY_SECRET`, or `createTracker({ url, domain, proxySecret })`. The proxy secret is required in practice: without it the visitor's address travels in `X-Forwarded-For`, which trackd trusts only from proxies in its `TRUST_PROXY`, so on most hosts every server event is dropped as data-center traffic. Node 20 or later.

```ts
import { createTracker } from "@ifoundry/insights/server";

const tracker = createTracker({ url, domain, proxySecret });   // only when all three are set
tracker.track("sign_up", {
  request,                                    // or headers (0.1.6), or ip + userAgent
  url: `${origin}/get-started`,               // the page the visitor acted on
  props: { method: "email", plan_name: "pro" },
});
after(() => tracker.flush());                 // Next.js; else waitUntil(...) or await flush() before returning
```

| Field | Use |
|---|---|
| `request` | Fills address, browser, page, referrer. Before 0.1.6 the page is `request.url`: from an API route that is the route, not a page, so pass `url`. 0.1.6 uses the `Referer` as the page for any request that is not a page navigation. |
| `headers` (0.1.6) | For code with headers only (`await headers()` in Next.js server actions and server components). Before 0.1.6 pass `ip` and `userAgent` read from the headers. |
| `ip`, `userAgent` | The visitor's address (first `X-Forwarded-For` entry) and `User-Agent` |
| `url` | Full URL of the page the event belongs to. Default: the site's front page. |
| `props`, `revenue` | Properties; `{ currency, amount }` for money |
| `userId` | Opaque id, kept on identified sites only |
| `id` (0.1.6) | The outcome key (order, checkout session, lead id). trackd records an id once per site for 30 days, so retries and repeat observations count once. |
| `visit` (0.1.6) | A visit id from `visit()`: the event joins that visitor's session and source, from any server, any time within 90 days. No `ip` or `userAgent` needed. |
| `environment`, `deployment` options (0.1.6) | Marks every server event (`IFOUNDRY_ENVIRONMENT`, `IFOUNDRY_DEPLOYMENT`) |

Behaviour:
- Queued; sent in batches of 20 or after a second; a failed send goes to `onError` and is not retried.
- Before 0.1.6, `track()` throws synchronously when url or domain is missing. Wrap the SDK so an unconfigured app never calls it. 0.1.6 never throws: it reports once and drops.
- There is no localhost guard on the server. Keep the variables out of local and staging environments.

## Outcomes decided outside the visitor's request

A payment webhook, an async job, or a trial that turns paid days later has no visitor request. Without a link, trackd drops the event as server traffic or counts it with no source.

0.1.6:

```ts
import { createTracker } from "@ifoundry/insights/server";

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

Before 0.1.6: send the outcome from the next request of that visitor that sees it (the success page's server code, the status endpoint it polls), as that visitor, once per outcome key (claim the key in the app's store first). Write in the plan's known limits that outcomes decided after the visitor left are not counted.

## Where to put each event

| Event kind | Place | Why |
|---|---|---|
| Account created, payment confirmed, lead stored | Server, after the write succeeds | Ad blockers cannot drop it. Failures do not count. |
| Decided in a webhook or job | Server, with `visit` and `id` | No visitor request exists there |
| Checkout started, form opened, plan selected | Browser, or server where the session is created | Intent |
| Confirmation shown in place | Server, where the form is accepted | No page view exists to count |

## The app's analytics module

One file wraps the server SDK, so call sites stay one line and nothing in the user's path can fail:

- Creates the tracker only when url, domain, and proxy secret are all set; otherwise every call does nothing.
- Validates the three variables with the app's other settings, all or none.
- Types the allowed events and their properties (a union), so a call site cannot invent a name.
- Sends after the response.
- Claims the outcome key before sending when the SDK has no `id`.

## Proxy

Ad blockers block known analytics hosts. The first-party proxy serves the tracker and ingest from the site's own domain. It also makes trackd see the visitor at the same address as the server events: without it, the browser can reach trackd over IPv6 or a privacy relay and the site over IPv4, and a server conversion lands in a different visit from the page views that led to it. Turn the proxy on whenever the site sends server events.
- Next.js App Router: `init` adds the route unless `--no-proxy`. Next treats a folder named `_i` as private, so the route lives at `app/%5Fi/[...path]/route.ts` and exports `createProxyHandler()` as `GET` and `POST`. Vercel, Cloudflare, Netlify: the `/proxy/*` handlers. Other Fetch hosts: `createProxyHandler({ trackd, trackdSecret, clientIp })`.
- Exclude `/_i` from the app's middleware matcher (auth, host rewrites, locale redirects). Middleware that redirects or rewrites it breaks every browser event.
- Set `NEXT_PUBLIC_IFOUNDRY_TRACKD_PROXY=/_i`, in production only, beside the server variables the proxy needs (`IFOUNDRY_TRACKD_URL`, `IFOUNDRY_TRACKD_PROXY_SECRET`). Run it only behind a host that sets `X-Forwarded-For`.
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
vi.mock("@ifoundry/insights/server", () => ({ createTracker: () => tracker }));
// set the three variables before the app reads its environment

expect(tracker.track).toHaveBeenCalledWith("sign_up", expect.objectContaining({ url: "https://example.com/get-started", props: { method: "email", plan_name: "pro" } }));
```

Cover: the event with its page and properties; a refused or failed attempt sends nothing; the same outcome seen twice sends once. With `after()` mocked to run its callback, await the scheduled work before asserting.
