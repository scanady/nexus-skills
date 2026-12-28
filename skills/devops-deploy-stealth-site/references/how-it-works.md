# How It Works

## The decision

1. `GATE=off` → through, untouched.
2. In `openPaths` → through.
3. A code posted to `/gate` → a signed cookie and the page they asked for, or back with a reason.
4. A valid pass → through, marked private and `noindex`.
5. Opening a page → the locked page. Anything else → an empty 404.

Any error → 503, and nobody gets in.

## What each rule prevents

| Rule | Prevents |
|---|---|
| The same answer at every address | Learning which pages exist |
| Files and data get a bare 404 | Reading page text from scripts, or names from images |
| The locked page loads nothing | Its own files giving the site away |
| Codes of 12 random characters (60 bits) | Guessing. With 100 codes and 1,000 tries a second, a hit takes hundreds of thousands of years |
| The code in a link comes after `#` | Codes in server logs and referrers, and link previews using one |
| The pass is signed, with its end date | Editing one, or making it last |
| The pass's id comes from the code | A browser staying inside after its code is removed |
| `__Host-`, `HttpOnly`, `Secure` | Another subdomain setting a pass; a script reading it |
| `next` must stay on the site | A code link that ends on someone else's website |
| `no-store`, for browsers and CDNs | A shared cache giving a private file to a stranger |

## Limits

- **Nothing changes without a deployment.** Adding, removing and opening all need one.
- **Anyone who can read the host's settings has the codes.**
- **A pass lasts 30 days** (`PASS_DAYS`), or less if the code ends sooner.
- **No limit on wrong tries**, as there is nowhere to count them. The length of the codes does that work.
- **A code can be shared.** The log shows one name either way.
- **A subdomain is not a secret.** Certificates are listed in public logs.

## When a check fails

| Failure | Usual cause |
|---|---|
| 503 everywhere | A missing setting, or an entry in `GATE_CODES` that can't be read. The log names it |
| A file is readable by a stranger | A `matcher` or route that leaves paths out; files served before the adapter |
| The code doesn't work | Not in this environment's `GATE_CODES`, past its day, or no deployment since the change |
| The code works, but the locked page comes back | The proxy in front changes `Host` or doesn't send `X-Forwarded-Proto`, so the cookie is set for the wrong address |
| Nothing happens on Continue | `form-action` in a security policy |
| Shared caches may keep a file | The adapter doesn't add the headers to static files |
| An opened site still says `noindex` | Written in the site's own code, or added by the host to previews |

## Auditing a gate built another way

The check expects this gate's locked page, so on another read its lines as questions. By hand, signed out, try: a page's scripts and images, `/sitemap.xml`, a data request (`curl -H "RSC: 1"`), an old deployment, a second domain, and the page source for hidden content. Report what each returned.
