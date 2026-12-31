import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE, sameOrigin, sessionValid } from "./auth";

export const noStore = { "Cache-Control": "no-store" };
export const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: noStore });

/** null when the request may proceed, otherwise the response to send. */
export async function guard(req: Request, { write = true } = {}) {
  if (write && !sameOrigin(req)) return json({ error: "Bad origin" }, 403);
  if (!(await sessionValid(cookies().get(COOKIE)?.value))) return json({ error: "Please sign in again." }, 401);
  return null;
}
