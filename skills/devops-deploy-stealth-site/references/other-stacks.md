# Other Stacks

`gate(request)` takes a standard `Request` and answers either `{ response }`, to send as it is, or `{ headers }`: serve the site and add these headers. An adapter is those two cases.

**One rule decides where it goes: it must run before every file.** Many frameworks serve built pages and static files without calling their own middleware or hooks (prerendered pages in SvelteKit and Astro, for example). A gate placed there protects some pages and leaks the rest. Put it in front of the framework.

## On Vercel, any framework or plain files

1. Copy `assets/gate/` to `gate/` at the project root, and `assets/vercel/middleware.ts` beside it.
2. Install `pg` and `@vercel/functions`. A site with no `package.json` needs one, with `"type": "module"`.
3. Add `.js` to the imports between the gate's files. Vercel compiles each file by itself, and Node then needs the full name. Without it the build succeeds and every request fails:

   ```bash
   sed -i.bak -E 's#from "\./(pages|pass|settings|store)"#from "./\1.js"#' gate/*.ts && rm gate/*.bak
   ```

4. Deploy a preview and run the check on it. Local servers such as `vite` don't run this file.

Check that `gate/` isn't served as files: `/gate/settings.ts` must answer 404 as a stranger, and after launch. In a project whose root is its public folder, move the site's files into `public/`.

## On a server or container you run

`assets/node/server.ts` is a small server in front of the site, whatever the site is written in.

```bash
UPSTREAM=http://127.0.0.1:3000 PORT=8080 npx tsx server.ts
```

- Copy it with `assets/gate/` as `gate/` beside it, and install `pg` and `tsx`. For a container, bundle it with `esbuild server.ts --bundle --platform=node --format=esm --packages=external --outfile=server.mjs`.
- Plain files need a server behind it: Caddy, nginx, or `npx serve`.
- **Only the gate may reach the site.** Bind the site to `127.0.0.1` or a private network, and point the public address at the gate. A site also reachable on its own port is open.
- The proxy that ends HTTPS must keep `Host`, set `X-Forwarded-Proto`, and **replace** `X-Forwarded-For` rather than add to it. In nginx: `proxy_set_header X-Forwarded-For $remote_addr;`. Otherwise people can invent addresses and guess codes without limit.
- WebSockets aren't passed on. If the site needs them, use the web server's own check instead (`forward_auth` in Caddy, `auth_request` in nginx) and write an adapter for it.

## Recording visits without React

Sites that load a new page for each address need one line in their shared template:

```html
<script>fetch("/gate/seen", { method: "POST", body: location.pathname, keepalive: true }).catch(() => {});</script>
```

Sites that change page without loading call the same line from the router's "page changed" hook.

## Other hosts

Netlify and Cloudflare run code before files too, but not on Node, so `pg` won't work there unchanged. Use the Node server on a small machine, or replace the `query` function in `store.ts` with one that uses the host's or the provider's HTTP database driver. Nothing else talks to the database. Say plainly that this path is untested, and lean on the check.

## Whatever the stack

- A Content-Security-Policy set by the host (`vercel.json`, nginx) may also reach the locked page. It must allow `form-action 'self'`, or no code can be entered, and inline scripts, or personal links won't enter the code by themselves. The check can't see this: enter a code in a browser.
- `clientIp` in `settings.ts` must read a header the host sets itself.
- Bodies of the site's own requests must pass through unread.
- Add the headers from `{ headers }` to every response, files included. They stop shared caches from giving a private file to a stranger.
