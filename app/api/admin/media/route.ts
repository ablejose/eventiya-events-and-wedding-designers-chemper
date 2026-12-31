import { revalidatePath } from "next/cache";
import { guard, json } from "@/lib/admin/guard";
import { IMAGE_SPECS, LIMITS } from "@/lib/admin/limits";
import { STORE_PATHS } from "@/lib/admin/stage";
import { defaultMedia } from "@/lib/media";
import { deleteUrls, readMedia, saveMedia, staleUploads, validateForSave } from "@/lib/media-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Current media + the bundled defaults (for "Reset to original") + the limits. */
export async function GET(req: Request) {
  const denied = await guard(req, { write: false });
  if (denied) return denied;
  return json({ state: await readMedia(), defaults: defaultMedia, limits: LIMITS, specs: IMAGE_SPECS, uploads: STORE_PATHS.uploads });
}

/** Validate, save, rebuild the home page, then tidy old uploads. */
export async function PUT(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { state?: unknown } | null;
  const current = await readMedia();
  const { state, errors } = await validateForSave(body?.state, current);
  if (!state) return json({ errors }, 422);

  await saveMedia(state);
  revalidatePath("/");

  let removed = 0;
  try {
    removed = await deleteUrls(await staleUploads(state, current));
  } catch {
    /* tidying is best-effort; the save already succeeded */
  }
  return json({ ok: true, state, removed });
}
