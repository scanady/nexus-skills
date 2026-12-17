# Getting Started

## Prerequisites

| Need | Why | Check |
|---|---|---|
| Insights connector (MCP) | Read stats, create goals, funnels, segments, boards | `sites_list` returns the site |
| A trackd site for the domain | Receives the events | The site appears in `sites_list` with analytics |
| `@ifoundry/insights` in the app | Sends the events | `package.json` lists it |
| Node 18+ and the app's package manager | Install the package, run tests | `node --version` |

## One-time setup

1. Connect the Insights connector to the agent. Its mode is `act` (changes apply at once) or `propose` (a person approves each change). `sites_list` shows which.
2. In the app folder, run:

   ```sh
   npx @ifoundry/insights init
   ```

   It detects the framework, signs you in with a code, creates or finds the trackd site, writes the env vars, installs the package, and adds the component to the root layout. It shows each code edit as a diff first. Run it again to repair a partial setup.

3. Set the server variables where the app runs (host env settings, not committed files):

   | Variable | Use |
   |---|---|
   | `IFOUNDRY_TRACKD_URL` | trackd instance, for server `track()` |
   | `IFOUNDRY_TRACKD_DOMAIN` | the site's domain |
   | `IFOUNDRY_TRACKD_PROXY_SECRET` | proxy secret, so the visitor's address reaches trackd |

   `init` writes the public browser variables (`NEXT_PUBLIC_IFOUNDRY_*`, `VITE_*`, `PUBLIC_*`, `NUXT_PUBLIC_*`).

## First run

> Instrument example.com. The main conversion is a paid trial through Stripe.

The skill reads the code, audits what Insights receives, writes `analytics/tracking-plan.md`, and waits for your approval before it changes code.

> Review how example.com converted last month.

The skill reads the tracking plan, checks the data, runs the review queries, and ranks actions.
