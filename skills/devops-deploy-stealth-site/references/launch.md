# Opening, Locking and Removing

## Open to everyone

Opening is public and can't be taken back. Confirm that the user means now.

Before:

1. Look for `noindex` and `robots.txt` blocks in the site's own code. The gate's own stop by themselves.
2. Take out what was written for invited people: "shared in confidence" lines, internal names, private links.
3. Check that the site can take the traffic without the database: once open, `currentVisitor()` is the only thing that still reads it, apart from the lock.

Then `/gate` → **Open the site to everyone**. It takes effect on every server within a minute, with no deployment. Check as a stranger: the pages open, and no response carries `X-Robots-Tag: noindex`.

With two addresses, the front address sends everyone to the site.

## Lock again

`/gate` → **Lock the site**. Existing codes work again. A CDN of your own in front may hold pages stored while the site was open: purge it.

## After launch

While the switch says open, each server still reads the lock from the database every 30 seconds. A server that has seen the site open stays open if the database fails; one that has just started has not, and refuses visitors.

So once the site is public for good, stop depending on it:

1. **Set `GATE=off`** and redeploy. No database is read, and the admin page is gone.
2. When nobody expects to lock it again, **remove the gate**: the proxy or middleware (or its gate call), the `gate/` folder, `<VisitRecorder />`, uses of `currentVisitor()`, the settings, and `pg` if nothing else uses it.
3. **Delete the people and visits** once nobody needs them: `DROP SCHEMA gate CASCADE`. It holds names, so don't leave it behind. The user runs this, or says so.
