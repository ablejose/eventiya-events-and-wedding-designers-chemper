import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { get, put } from "@vercel/blob";
import { LIMITS } from "./limits";
import { STORE_PATHS } from "./stage";

/**
 * Admin passcode + sessions. The passcode record lives in a *private* Blob store
 * (ADMIN_READ_WRITE_TOKEN), hashed with scrypt and peppered with ADMIN_SECRET.
 * Until the first change it is ADMIN_INITIAL_PASSCODE (a Vercel env var).
 */
type AuthRecord = {
  salt: string;
  hash: string;
  /** Bumped on every passcode change: older session cookies stop working. */
  ver: number;
  /** Consecutive wrong tries since the last success or lock. */
  fails: number;
  /** How many locks in a row: each one doubles the wait. */
  level: number;
  lockedUntil: number;
};

const AUTH_PATH = STORE_PATHS.auth;
export const COOKIE = "eva_admin";

function env(name: string, min = 1) {
  const v = process.env[name];
  if (!v || v.length < min) throw new Error(`${name} is not set`);
  return v;
}
const token = () => env("ADMIN_READ_WRITE_TOKEN");
const secret = () => env("ADMIN_SECRET", 32);

const hashOf = (pass: string, salt: string) =>
  scryptSync(pass, `${salt}:${secret()}`, 32, { N: 16384, r: 8, p: 1 }).toString("base64url");

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

async function load(): Promise<{ rec: AuthRecord; etag: string | null }> {
  const r = await get(AUTH_PATH, { access: "private", useCache: false, token: token() });
  if (r && r.statusCode === 200) {
    return { rec: JSON.parse(await new Response(r.stream).text()) as AuthRecord, etag: r.blob.etag };
  }
  const salt = randomBytes(16).toString("base64url");
  return {
    rec: { salt, hash: hashOf(env("ADMIN_INITIAL_PASSCODE"), salt), ver: 1, fails: 0, level: 0, lockedUntil: 0 },
    etag: null,
  };
}

/** Conditional write: false if someone else wrote first (the caller must not proceed). */
async function save(rec: AuthRecord, etag: string | null): Promise<boolean> {
  try {
    await put(AUTH_PATH, JSON.stringify(rec), {
      access: "private",
      token: token(),
      contentType: "application/json",
      addRandomSuffix: false,
      cacheControlMaxAge: 60,
      ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
    });
    return true;
  } catch (e) {
    const msg = String((e as Error)?.message || e);
    if (/precondition|already exists|412|409/i.test(msg)) return false;
    throw e;
  }
}

export type Attempt =
  | { ok: true; ver: number }
  | { ok: false; reason: "locked"; retryAt: number }
  | { ok: false; reason: "wrong"; triesLeft: number; retryAt?: number }
  | { ok: false; reason: "busy" };

/**
 * Check a passcode under the lockout rules.
 * The try is *recorded before it is checked*, with a conditional write, so a burst
 * of parallel guesses can't all read the same counter and slip past the limit.
 */
export async function attempt(pass: string): Promise<Attempt> {
  const { rec, etag } = await load();
  const now = Date.now();
  if (rec.lockedUntil > now) return { ok: false, reason: "locked", retryAt: rec.lockedUntil };

  const L = LIMITS.lockout;
  const pending: AuthRecord = { ...rec, fails: rec.fails + 1 };
  if (pending.fails >= L.freeTries) {
    const minutes = Math.min(L.baseMinutes * 2 ** rec.level, L.maxMinutes);
    pending.lockedUntil = now + minutes * 60_000;
    pending.level = rec.level + 1;
    pending.fails = 0;
  }
  if (!(await save(pending, etag))) return { ok: false, reason: "busy" };

  if (typeof pass === "string" && pass.length <= 64 && same(hashOf(pass, rec.salt), rec.hash)) {
    const fresh = await load();
    await save({ ...fresh.rec, fails: 0, level: 0, lockedUntil: 0 }, fresh.etag);
    return { ok: true, ver: rec.ver };
  }
  return pending.lockedUntil > now
    ? { ok: false, reason: "wrong", triesLeft: 0, retryAt: pending.lockedUntil }
    : { ok: false, reason: "wrong", triesLeft: L.freeTries - pending.fails };
}

export const passcodeShapeOk = (p: unknown): p is string =>
  typeof p === "string" && new RegExp(`^\\d{${LIMITS.passcode.min},${LIMITS.passcode.max}}$`).test(p);

/** Verify the current passcode (counted like a login), then store the new one. */
export async function changePasscode(current: string, next: string): Promise<Attempt> {
  const a = await attempt(current);
  if (!a.ok) return a;
  const { rec, etag } = await load();
  const salt = randomBytes(16).toString("base64url");
  const ver = rec.ver + 1;
  const ok = await save({ salt, hash: hashOf(next, salt), ver, fails: 0, level: 0, lockedUntil: 0 }, etag);
  return ok ? { ok: true, ver } : { ok: false, reason: "busy" };
}

/* ---------- session cookie: base64url(payload).hmac ---------- */

const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

export function issueSession(ver: number) {
  const body = Buffer.from(JSON.stringify({ exp: Date.now() + LIMITS.sessionHours * 3_600_000, ver })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export async function sessionValid(cookie: string | undefined): Promise<boolean> {
  if (!cookie) return false;
  const [body, mac] = cookie.split(".");
  if (!body || !mac || !same(sign(body), mac)) return false;
  try {
    const { exp, ver } = JSON.parse(Buffer.from(body, "base64url").toString()) as { exp: number; ver: number };
    if (!(exp > Date.now())) return false;
    return ver === (await load()).rec.ver;
  } catch {
    return false;
  }
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: LIMITS.sessionHours * 3600,
};

/** Same-origin check for state-changing requests (on top of the SameSite cookie). */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") || req.headers.get("host"));
  } catch {
    return false;
  }
}
