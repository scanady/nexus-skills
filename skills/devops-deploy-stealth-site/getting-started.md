# Getting Started

## You need

| Need | Why |
|---|---|
| Node 20 or later | Runs the gate and its check |
| The `pg` package in the site (`@types/pg` with TypeScript) | Talks to the database |
| A Postgres database | Holds people, codes, visits and the lock. Any works; hosted free tiers are plenty |

The gate makes its tables on first use, in a schema named `gate`, apart from the site's own tables. Its database user must be allowed to create a schema. For serverless hosts use the provider's **pooled** connection string.

## Settings

Set these where the site runs. Keep them out of the repo.

| Setting | Value |
|---|---|
| `GATE_SECRET` | Signs cookies. `openssl rand -base64 32`. Changing it makes everyone enter their code again |
| `GATE_ADMIN_PASSWORD` | Opens `/gate`. At least 16 characters. Changing it signs every admin out |
| `GATE_DATABASE_URL` | The Postgres connection string |
| `GATE` | `off` removes the gate completely. Leave it unset in production until launch |
| `GATE_FRONT_ORIGIN`, `GATE_SITE_ORIGIN` | Only for two addresses, such as `https://example.com` and `https://app.example.com`. Set both or neither |

Give previews and staging their own database, or a test there changes the live site's people.

With two addresses, point both at the same deployment. Every address other than `GATE_SITE_ORIGIN` then shows only the locked page, previews included.

## Work on the site locally

Put `GATE=off` in the file the framework reads only in development (`.env.development` in Next.js). To try the gate itself without installing Postgres:

```bash
npm i -D @electric-sql/pglite @electric-sql/pglite-socket
npx pglite-server --db=./.data/gate --port=5433 --max-connections=10
```

Then run a production build with `GATE_DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5433/postgres`. Add `.data/` to `.gitignore`.

## Give someone a code

1. Open `/gate` on the site and sign in.
2. Enter their name and make a code.
3. **Copy link** and send it. One press opens the site. The code alone works too, typed on the locked page.

**Turn off** can be undone. **Give a new code** replaces one that got around and keeps the person's history. **Remove** deletes the person and their visits. Each shuts out browsers already inside within about a minute.

Your own visits, signed in as admin, are not recorded.
