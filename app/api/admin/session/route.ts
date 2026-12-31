import { cookies } from "next/headers";
import { COOKIE, attempt, cookieOptions, issueSession, passcodeShapeOk, sameOrigin, sessionValid } from "@/lib/admin/auth";
import { json } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Am I signed in? */
export async function GET() {
  return json({ authed: await sessionValid(cookies().get(COOKIE)?.value) });
}

/** Sign in with the passcode (rate-limited, see lib/admin/auth.ts). */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Bad origin" }, 403);
  const { passcode } = (await req.json().catch(() => ({}))) as { passcode?: unknown };
  if (!passcodeShapeOk(passcode)) return json({ error: "Enter the passcode (digits only)." }, 400);
  const a = await attempt(passcode);
  if (!a.ok) {
    const status = a.reason === "busy" ? 429 : a.reason === "locked" || ("retryAt" in a && a.retryAt) ? 423 : 401;
    return json(a, status);
  }
  cookies().set(COOKIE, issueSession(a.ver), cookieOptions);
  return json({ ok: true });
}

/** Sign out. */
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Bad origin" }, 403);
  cookies().set(COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return json({ ok: true });
}
