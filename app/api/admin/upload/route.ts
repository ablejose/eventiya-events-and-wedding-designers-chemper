import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { guard, json } from "@/lib/admin/guard";
import { LIMITS } from "@/lib/admin/limits";
import { STORE_PATHS } from "@/lib/admin/stage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Issues short-lived upload tokens so the browser uploads straight to Blob
 * (videos are bigger than a server function may receive). The token itself
 * carries the limits: Blob refuses a file of the wrong type or over the size.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as HandleUploadBody | null;
  if (!body) return json({ error: "Bad request" }, 400);
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const denied = await guard(req);
        if (denied) throw new Error("Please sign in again.");
        const kind = clientPayload === "video" ? "video" : "image";
        const ext = kind === "video" ? "mp4" : "(webp|jpg|png)";
        if (!new RegExp(`^${STORE_PATHS.uploads}[a-z0-9-]+/[a-z0-9-]+\\.${ext}$`).test(pathname)) throw new Error("Unexpected file name.");
        return {
          allowedContentTypes: [...LIMITS[kind].types],
          maximumSizeInBytes: LIMITS[kind].maxBytes,
          addRandomSuffix: true,
          cacheControlMaxAge: 60 * 60 * 24 * 365,
          validUntil: Date.now() + 10 * 60_000,
        };
      },
    });
    return json(result);
  } catch (e) {
    return json({ error: (e as Error).message }, 400);
  }
}
