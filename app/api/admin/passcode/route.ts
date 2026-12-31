import { cookies } from "next/headers";
import { COOKIE, changePasscode, cookieOptions, issueSession, passcodeShapeOk } from "@/lib/admin/auth";
import { guard, json } from "@/lib/admin/guard";
import { LIMITS } from "@/lib/admin/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Change the passcode: needs the current one (counted like a login). Signs out every other device. */
export async function POST(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  const { current, next } = (await req.json().catch(() => ({}))) as { current?: unknown; next?: unknown };
  if (!passcodeShapeOk(current)) return json({ error: "Enter your current passcode." }, 400);
  if (!passcodeShapeOk(next)) return json({ error: `The new passcode must be ${LIMITS.passcode.min}–${LIMITS.passcode.max} digits.` }, 400);
  if (/^(\d)\1+$/.test(next)) return json({ error: "Choose a passcode that isn't one digit repeated." }, 400);
  const a = await changePasscode(current, next);
  if (!a.ok) {
    const status = a.reason === "busy" ? 429 : a.reason === "locked" || ("retryAt" in a && a.retryAt) ? 423 : 401;
    return json(a, status);
  }
  cookies().set(COOKIE, issueSession(a.ver), cookieOptions);
  return json({ ok: true });
}
