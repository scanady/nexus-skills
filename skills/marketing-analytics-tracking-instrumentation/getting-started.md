# Getting Started

## Prerequisites

| Need | Why | Check |
|---|---|---|
| Insights connector (MCP) | Read stats; create goals, funnels, segments, boards | `sites_list` returns the site |
| A trackd site for the domain | Receives the events | The site appears in `sites_list` with analytics |
| `@ifoundry/kure-insights` in the app | Sends the events | `package.json` lists it; 0.2.1 or later for `visit()`, `id`, and `headers`; 0.2.2 for the Next.js helpers |
| Node 20+ and the app's package manager | Install the package, run tests | `node --version` |

## One-time setup

1. Connect the Insights connector to the agent. The console sets its mode: `act` (changes apply at once) or `propose` (a person approves each change). `sites_list` shows which.
2. In the app folder, run:

   ```sh
   npx @ifoundry/kure-insights init
   ```

   It detects the framework, signs you in with a code, creates or finds the trackd site, writes the public variables, installs the package, and adds the component to the root layout. It shows each code edit as a diff first. Run it again to repair a partial setup.

3. Set the server variables where production runs (host settings, never committed files), and nowhere else:

   | Variable | Use |
   |---|---|
   | `KURE_TRACKD_URL` | The trackd instance |
   | `KURE_TRACKD_DOMAIN` | The site's domain, as added in trackd |
   | `KURE_TRACKD_PROXY_SECRET` | The instance's proxy secret (trackd console, or `GET /api/v1/instance`). Without it server events are dropped as data-center traffic. |

   Leave them unset locally and on staging, so test sign-ups stay out of the numbers.

4. On team browsers, run `localStorage.trackd_ignore = "true"` once on the live site.

## First run

> Instrument example.com. The main conversion is a paid trial through Stripe.

The skill reads the code, audits what Insights receives, writes the tracking plan, and waits for your approval before it changes code.

> Set up the same tracking on our second venture, example.org.

The skill reuses the event names, goal names, and board layout of the first venture, so the two compare.

> Review how example.com converted last month.

The skill reads the tracking plan, checks the data, runs the review queries, and ranks actions.
