# Making a Live Site Private

The gate closes the site from the moment it is deployed. It can't reach copies made before. Go through this list with the user before deploying.

## Tell the user first

- **Search results go.** Pages drop out over days to weeks, and rankings may not come back as they were. For a site that earns traffic, ask whether locking only a new section, on its own address, would do.
- **What was public stays known.** Archives, search caches, social previews and people's own copies remain. A site that has been public is unlisted, not secret.
- **Existing customers are locked out** unless they get codes. If the site has accounts people rely on, it is the wrong tool: the marketing pages and the app should be on separate addresses, with the gate on one.

## Find every caller

Search the repo and the providers' dashboards. For each, note the path and how it proves who it is.

| Caller | Where to look |
|---|---|
| Payments, email, repository and chat webhooks | Route handlers that verify signatures; the provider's webhook settings |
| Scheduled jobs | `vercel.json` crons, workflow files, external schedulers |
| Sign-in callbacks | Usually fine closed, as the person's browser carries the pass. Those that arrive as a cross-site form post don't carry it |
| Health checks and uptime monitors | The host's settings. A page check still gets 200 from the locked page, so it no longer proves the site works |
| Mobile apps, browser extensions, embeds, feeds, partner calls | API routes without a browser session |

List only those that check their caller. After deploying, send a test event from each provider.

## Close what the gate isn't in front of

| Leak | Do |
|---|---|
| Past and preview deployments at their own addresses | Turn on the host's deployment protection, or delete them. Open one while signed out to check |
| Another domain or an old host still serving the site | Remove it, or redirect it |
| A CDN in front with files already stored | Purge everything right after deploying |
| Files in public storage buckets | The gate can't cover them. Make the bucket private and serve them through the site |
| A public repository | Make it private if its contents matter |
| A service worker (`sw.js`) | It keeps showing saved pages to past visitors. Ship one that clears its caches and unregisters, at an open path, before or with the gate |
| Sitemap, feeds, newsletter archive | Closed by the gate, but copies may be elsewhere. Remove the sitemap from search consoles |

## Search

- The gate sends `noindex` everywhere, and lets crawlers fetch the locked page so they can read it. A `Disallow` in `robots.txt` would stop them from seeing it.
- To hurry, the owner can use the search engine's removal tool. In Google Search Console this hides results for about six months, not for good.
- Don't redirect old pages anywhere. Each address shows the locked page, and works again at launch.

## Going back

Set `GATE=off` and redeploy. The site is as it was, search results aside.
