# Live Sites

The gate closes the site once deployed. It can't reach copies made before.

## Tell the user before locking

- **Search results go.** Pages drop out over days to weeks, and rankings may not come back as they were.
- **What was public stays known.** Archives, search caches and social previews remain.
- **Existing visitors are locked out.** A site people have accounts on is the wrong one to lock.

## Find every caller

Search the repo and the providers' dashboards.

| Caller | Note |
|---|---|
| Payment, email and repository webhooks | Add to `openPaths` if they verify signatures. Send a test event after deploying |
| Scheduled jobs | `vercel.json` crons, workflow files, external schedulers |
| Sign-in callbacks | Usually fine closed: the person's browser carries the pass. One that arrives as a form post from another site doesn't |
| Uptime monitors | They get 200 from the locked page, so they no longer prove the site works |
| Mobile apps, embeds, feeds, partners | Stop working unless opened |

## Close what the gate isn't in front of

| Leak | Do |
|---|---|
| Past deployments at their own addresses | Turn on the host's deployment protection, or delete them |
| Another domain or old host serving the site | Remove it |
| A CDN in front with stored files | Purge everything right after deploying |
| Public storage buckets, a public repository | Make them private |
| A service worker | It keeps showing saved pages to past visitors. Ship one that clears its caches and unregisters, at an open path |

## Search

The gate sends `noindex`, and lets crawlers fetch the locked page so they can read it. A `Disallow` in `robots.txt` would stop that. To hurry, the owner can use the search engine's removal tool.

## Opening the site

Opening is public and can't be taken back. Confirm that the user means now.

1. Look for `noindex` and `robots.txt` blocks in the site's own code, and wording meant for invited people.
2. Set `GATE=off` and redeploy.
3. Run `check-gate.mjs <address> --open --paths /,/pricing`.

To lock it again, unset `GATE`, redeploy, and purge any CDN in front. When nobody expects to, delete `gate.ts`, the adapter and the settings.
