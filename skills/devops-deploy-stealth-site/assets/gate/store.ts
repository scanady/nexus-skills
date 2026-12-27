import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { keyedHash, newCode } from "./pass";
import { settings } from "./settings";

export type Person = {
  id: string;
  /** What a pass names. It changes with the code, which shuts out browsers that used the old one. */
  passKey: string;
  code: string;
  name: string;
  company: string;
  audience: string;
  createdAt: Date;
  expiresAt: Date | null;
  lastSeenAt: Date | null;
  unlocks: number;
  status: "on" | "off" | "expired";
};
export type PersonWithVisits = Person & { visits: number; recent: { path: string; at: string }[] };

// A schema of its own keeps these tables out of the way of the site's migrations. The lock lets several servers start at once.
const SCHEMA = `
  SELECT pg_advisory_xact_lock(728114);
  CREATE SCHEMA IF NOT EXISTS gate;
  CREATE TABLE IF NOT EXISTS gate.state (only_row BOOLEAN PRIMARY KEY DEFAULT true CHECK (only_row), open BOOLEAN NOT NULL);
  INSERT INTO gate.state (open) VALUES (false) ON CONFLICT DO NOTHING;
  CREATE TABLE IF NOT EXISTS gate.people (
    id UUID PRIMARY KEY,
    pass_key UUID NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    company TEXT NOT NULL,
    audience TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ,
    disabled_at TIMESTAMPTZ,
    last_seen_at TIMESTAMPTZ,
    unlocks INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS gate.visits (
    person_id UUID NOT NULL REFERENCES gate.people (id) ON DELETE CASCADE,
    path TEXT NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS visits_person ON gate.visits (person_id, at DESC);
  CREATE TABLE IF NOT EXISTS gate.failures (source TEXT NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now());
  CREATE INDEX IF NOT EXISTS failures_source ON gate.failures (source, at);
`;

// One pool per process, kept across reloads in development.
const shared = globalThis as typeof globalThis & { __gate?: { pool: Pool; ready: Promise<unknown> | null } };

async function query<T>(text: string, params: unknown[] = []): Promise<T[]> {
  if (!shared.__gate) {
    if (!process.env.GATE_DATABASE_URL) throw new Error("GATE_DATABASE_URL must be set to a Postgres connection string.");
    const pool = new Pool({ connectionString: process.env.GATE_DATABASE_URL, max: 3, connectionTimeoutMillis: 5000, query_timeout: 10_000 });
    // Without a listener, a dropped idle connection would stop the server.
    pool.on("error", (error) => console.error("gate: a database connection was lost:", error.message));
    shared.__gate = { pool, ready: null };
  }
  const db = shared.__gate;
  db.ready ??= db.pool.query(SCHEMA).catch((error: unknown) => {
    db.ready = null;
    throw error;
  });
  await db.ready;
  return (await db.pool.query(text, params)).rows as T[];
}

// How long one server trusts what it last read. Turning a code off or locking the site reaches every server within this time.
const TRUST_MS = 30_000;

let lock: { open: boolean; at: number } | null = null;

/** Whether the site is open to everyone. If the database can't answer, a site last seen open stays open; otherwise this throws and nobody gets in. */
export async function isOpen(): Promise<boolean> {
  if (lock && Date.now() - lock.at < TRUST_MS) return lock.open;
  try {
    const [row] = await query<{ open: boolean }>("SELECT open FROM gate.state");
    lock = { open: row.open, at: Date.now() };
  } catch (error) {
    if (!lock?.open) throw error;
    console.error("gate: the lock could not be read, so the site stays open:", error);
    lock.at = Date.now();
  }
  return lock.open;
}

export async function setOpen(open: boolean): Promise<void> {
  await query("UPDATE gate.state SET open = $1", [open]);
  lock = { open, at: Date.now() };
}

const COLUMNS = `p.id, p.pass_key AS "passKey", p.code, p.name, p.company, p.audience, p.unlocks, p.created_at AS "createdAt",
  p.expires_at AS "expiresAt", p.last_seen_at AS "lastSeenAt",
  CASE WHEN p.disabled_at IS NOT NULL THEN 'off' WHEN p.expires_at <= now() THEN 'expired' ELSE 'on' END AS status`;
const USABLE = "p.disabled_at IS NULL AND (p.expires_at IS NULL OR p.expires_at > now())";

export const listPeople = () =>
  query<PersonWithVisits>(`
    SELECT ${COLUMNS}, (SELECT count(*)::int FROM gate.visits v WHERE v.person_id = p.id) AS visits,
      COALESCE((SELECT json_agg(r) FROM (SELECT path, at FROM gate.visits v WHERE v.person_id = p.id ORDER BY at DESC LIMIT 20) r), '[]') AS recent
    FROM gate.people p ORDER BY p.created_at DESC`);

export async function addPerson(input: { name: string; company: string; audience: string; days: number }): Promise<string> {
  const id = randomUUID();
  await query("INSERT INTO gate.people (id, pass_key, code, name, company, audience, expires_at) VALUES ($1, $2, $3, $4, $5, $6, $7)", [
    id, randomUUID(), newCode(), input.name, input.company, input.audience, input.days ? new Date(Date.now() + input.days * 86_400_000) : null,
  ]);
  return id;
}

const known = new Map<string, { at: number; person: Person | null }>();

export async function setPersonOn(id: string, on: boolean): Promise<void> {
  await query("UPDATE gate.people SET disabled_at = CASE WHEN $2 THEN NULL ELSE now() END WHERE id = $1", [id, on]);
  known.clear();
}

/** A new code for the same person. Browsers that used the old one are shut out. */
export async function replaceCode(id: string): Promise<void> {
  await query("UPDATE gate.people SET pass_key = $2, code = $3 WHERE id = $1", [id, randomUUID(), newCode()]);
  known.clear();
}

/** Forgets the person, their code and their visits. */
export async function removePerson(id: string): Promise<void> {
  await query("DELETE FROM gate.people WHERE id = $1", [id]);
  known.clear();
}

/** The person a code belongs to, counted as used. Null when there is none, or it is off or expired. */
export async function redeem(code: string): Promise<Person | null> {
  const [person] = await query<Person>(`UPDATE gate.people p SET unlocks = unlocks + 1, last_seen_at = now() WHERE p.code = $1 AND ${USABLE} RETURNING ${COLUMNS}`, [code]);
  return person ?? null;
}

/** The person behind a pass, while their code still works. */
export async function personByPass(passKey: string): Promise<Person | null> {
  const seen = known.get(passKey);
  if (seen && Date.now() - seen.at < TRUST_MS) return seen.person;
  const [person = null] = await query<Person>(`UPDATE gate.people p SET last_seen_at = now() WHERE p.pass_key = $1 AND ${USABLE} RETURNING ${COLUMNS}`, [passKey]);
  if (known.size > 1000) known.clear();
  known.set(passKey, { at: Date.now(), person });
  return person;
}

export async function recordVisit(personId: string, path: string): Promise<void> {
  await query("INSERT INTO gate.visits (person_id, path) SELECT id, $2 FROM gate.people WHERE id = $1", [personId, path]);
}

const MAX_FAILURES = 10;
// Addresses are kept only as keyed hashes, and for a day.
const sourceOf = (scope: "code" | "admin", ip: string) => keyedHash(`${scope}:${ip}`);

/** True after ten wrong tries from one address in an hour. */
export async function tooManyFailures(scope: "code" | "admin", ip: string): Promise<boolean> {
  const [row] = await query<{ n: number }>("SELECT count(*)::int AS n FROM gate.failures WHERE source = $1 AND at > now() - interval '1 hour'", [sourceOf(scope, ip)]);
  return row.n >= MAX_FAILURES;
}

export async function recordFailure(scope: "code" | "admin", ip: string): Promise<void> {
  await query("INSERT INTO gate.failures (source) VALUES ($1)", [sourceOf(scope, ip)]);
}

export async function deleteOldRecords(): Promise<void> {
  await query("DELETE FROM gate.failures WHERE at < now() - interval '1 day'");
  await query("DELETE FROM gate.visits WHERE at < now() - make_interval(days => $1)", [settings.keepVisitsDays]);
}
