import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { settings } from "./settings";

export const PASS_SECONDS = settings.passDays * 86_400;

/** Signs cookies and hashes addresses. */
function secret(): string {
  const value = process.env.GATE_SECRET ?? "";
  if (value.length < 32) throw new Error("GATE_SECRET must be set to at least 32 characters.");
  return value;
}

export const keyedHash = (text: string) => createHmac("sha256", secret()).update(text).digest("base64url");

const equal = (a: string, b: string) => {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
};

type Kind = "visitor" | "admin";

/** A signed "<kind>.<subject>.<expires ms>.<signature>". The subject is never the code or the password. */
export function issuePass(kind: Kind, subject: string): string {
  const body = `${kind}.${subject}.${Date.now() + PASS_SECONDS * 1000}`;
  return `${body}.${keyedHash(body)}`;
}

/** The subject of a pass signed here, for this purpose, that hasn't run out. */
export function readPass(kind: Kind, pass: string | undefined): string | null {
  const [passKind, subject, expires, signature, ...rest] = pass?.split(".") ?? [];
  if (!signature || rest.length > 0 || !equal(signature, keyedHash(`${passKind}.${subject}.${expires}`))) return null;
  return passKind === kind && Number(expires) > Date.now() ? subject : null;
}

const adminPassword = () => {
  const password = process.env.GATE_ADMIN_PASSWORD ?? "";
  return password.length >= 16 ? password : null;
};

/** Names the current password without revealing it, so changing the password signs every admin out. Null turns the admin page off. */
export const adminSubject = () => {
  const password = adminPassword();
  return password && keyedHash(`admin:${password}`);
};

export const passwordMatches = (typed: string) => {
  const password = adminPassword();
  return password !== null && equal(keyedHash(typed), keyedHash(password));
};

// No I, L, O or U: they are misread, or misheard when a code is read out.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const dashed = (chars: string) => `${chars.slice(0, 4)}-${chars.slice(4)}`;

/** A code such as K7QM-4XRD: 40 random bits, short enough to read out. */
export const newCode = () => dashed(Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join(""));

/** The code as stored, however it was typed. Null when it can't be a code. */
export function normalizeCode(typed: string): string | null {
  const chars = typed.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  return chars.length === 8 && [...chars].every((c) => ALPHABET.includes(c)) ? dashed(chars) : null;
}
