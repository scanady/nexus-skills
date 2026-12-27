# Getting Started

Nothing to sign up for. The gate needs two settings at the site's host, kept out of the repo:

| Setting | Value |
|---|---|
| `GATE_SECRET` | Signs the cookies. `openssl rand -base64 32`. Changing it makes everyone enter their code again |
| `GATE_CODES` | Who may come in: `jane-acme=K7QM-4XRD-9TBW, bob=2N8C-VH5J-T0PA@2027-03-31`. Commas or new lines between people. The date, if any, is the last day the code works (UTC) |
| `GATE` | Leave unset. `off` opens the site to everyone |

Don't use these example codes. A change takes effect with the next deployment. Hosts limit the size of a setting: 5 KB holds more than 100 people.

A mistake in either setting refuses everyone with a "can't check access" message, and the host's log says which entry is wrong.

## Give someone a code

```bash
node scripts/gate-code.mjs jane-acme https://example.com 2027-03-31
```

It prints the entry for `GATE_CODES` and the link to send. Leave out the date for no end. Add the entry, redeploy, then send the link. The code alone works too, typed on the locked page.

Names appear in the host's log, so pick ones you would recognize there.

## Shut someone out

Take their entry out of `GATE_CODES`, or replace it with a new code, and redeploy. Browsers already inside are shut out too.

The previous deployment still has the old list at its own address. Keep the host's protection on for past deployments.

## Work on the site locally

Put `GATE=off` in the file your framework reads only in development (`.env.development` in Next.js).

## See who came

Search the host's log for `gate:`. It shows each code used and each page opened directly. Moves within a site that loads pages with scripts don't show. How long the log is kept depends on the host and plan.
