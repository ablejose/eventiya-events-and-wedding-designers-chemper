import { del, get, head, list, put } from "@vercel/blob";
import { LIMITS, mb } from "@/lib/admin/limits";
import { probeMp4 } from "@/lib/admin/mp4";
import { STORE_PATHS } from "@/lib/admin/stage";
import { bundledPaths, defaultMedia, mediaUrls, type MediaState, mergeMedia } from "@/lib/media";

export const MEDIA_PATH = STORE_PATHS.media;
const UPLOAD_PREFIX = STORE_PATHS.uploads;

/**
 * The saved choices live in the *private* store, next to the passcode record: only there can a
 * read skip the CDN (useCache: false). In the public store an overwritten file can come back in
 * its old version for up to a minute, and the page would be rebuilt, and kept, with old photos.
 * null = nothing saved yet (use the bundled defaults). Throws on a real read error.
 */
async function readSaved(): Promise<unknown | null> {
  const token = process.env.ADMIN_READ_WRITE_TOKEN;
  if (!token) return null;
  const r = await get(MEDIA_PATH, { access: "private", useCache: false, token });
  if (!r) return null;
  if (r.statusCode !== 200) throw new Error(`Couldn't read the saved media (${r.statusCode})`);
  return JSON.parse(await new Response(r.stream).text());
}

/**
 * What the page renders and what the admin edits. The home page is static and is the only
 * cache: it calls this when it is built, and again after each save (revalidatePath).
 * If Blob errors during a rebuild the error propagates and Next keeps serving the previous
 * page rather than falling back to defaults.
 */
export const readMedia = async () => mergeMedia(await readSaved());

/** "vercel_blob_rw_<storeId>_<secret>" -> "<storeid>.public.blob.vercel-storage.com" */
function storeHost() {
  const id = (process.env.BLOB_READ_WRITE_TOKEN || "").split("_")[3];
  return id ? `${id.toLowerCase()}.public.blob.vercel-storage.com` : "";
}
const isUpload = (u: string) => {
  try {
    const x = new URL(u);
    return x.protocol === "https:" && x.host === storeHost() && x.pathname.startsWith(`/${UPLOAD_PREFIX}`);
  } catch {
    return false;
  }
};

const SPANS = ["", "wide", "tall"];

/**
 * Strict check of a state the admin wants to save. Everything must be either a
 * bundled file or a file in our own store's media/ folder; new uploads are
 * measured (size, type, and for videos the real length + codec).
 */
export async function validateForSave(raw: unknown, current: MediaState): Promise<{ state?: MediaState; errors: string[] }> {
  const errors: string[] = [];
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<MediaState>;
  const fail = (m: string) => errors.push(m);

  if (!Array.isArray(r.collage) || r.collage.length < LIMITS.collage.min || r.collage.length > LIMITS.collage.max)
    fail(`The collage needs ${LIMITS.collage.min}–${LIMITS.collage.max} photos.`);
  if (!Array.isArray(r.styles) || r.styles.length !== defaultMedia.styles.length) fail("Style cards are incomplete.");
  if (!Array.isArray(r.create) || r.create.length !== defaultMedia.create.length) fail("“What we do” tiles are incomplete.");
  for (const c of r.collage || []) {
    if (!SPANS.includes(c?.span)) fail("Unknown collage layout.");
    if (typeof c?.alt !== "string" || c.alt.length > LIMITS.alt.max) fail(`Photo descriptions must be under ${LIMITS.alt.max} characters.`);
  }
  for (const s of r.styles || []) if (typeof s?.alt !== "string" || s.alt.length > LIMITS.alt.max) fail(`Photo descriptions must be under ${LIMITS.alt.max} characters.`);
  if (errors.length) return { errors: [...new Set(errors)] };

  const state = mergeMedia(r);
  // Empty descriptions still help nobody: fill a sensible, local one.
  state.collage = state.collage.map((c) => ({ ...c, alt: c.alt.trim() || "Wedding and event décor and catering, Pathanapuram, Kollam" }));

  const known = new Set(mediaUrls(current));
  const videoUrls = new Set([state.hero.src, state.moment.src, state.hero.small?.src, state.moment.small?.src].filter(Boolean) as string[]);
  const fresh = [...new Set(mediaUrls(state))].filter((u) => !known.has(u));

  for (const u of mediaUrls(state)) {
    if (!bundledPaths.has(u) && !isUpload(u)) fail("A file isn't from this site's storage. Please upload it again.");
  }
  if (errors.length) return { errors: [...new Set(errors)] };

  await Promise.all(
    fresh.map(async (u) => {
      if (bundledPaths.has(u)) return;
      try {
        const h = await head(u);
        const isVideo = videoUrls.has(u);
        const L = isVideo ? LIMITS.video : LIMITS.image;
        if (!(L.types as readonly string[]).includes(h.contentType)) return fail(`A ${isVideo ? "video" : "photo"} has an unsupported format (${h.contentType}).`);
        if (h.size > L.maxBytes) return fail(`A ${isVideo ? "video" : "photo"} is ${mb(h.size)}; the limit is ${mb(L.maxBytes)}.`);
        if (isVideo) {
          const info = await probeMp4(u, h.size);
          if (info.seconds > LIMITS.video.maxSeconds + LIMITS.video.toleranceSeconds)
            fail(`A video is ${info.seconds.toFixed(1)} s long; the limit is ${LIMITS.video.maxSeconds} s.`);
          if (!info.codec || !(LIMITS.video.codecs as readonly string[]).includes(info.codec))
            fail(`A video uses ${info.codec === "hvc1" || info.codec === "hev1" ? "HEVC (High Efficiency)" : info.codec || "an unknown codec"}, which many phones can't play. Export it as MP4 (H.264).`);
        }
      } catch (e) {
        fail(`Couldn't check an uploaded file: ${(e as Error).message}`);
      }
    })
  );
  return errors.length ? { errors: [...new Set(errors)] } : { state, errors };
}

export async function saveMedia(state: MediaState) {
  await put(MEDIA_PATH, JSON.stringify(state), {
    access: "private",
    token: process.env.ADMIN_READ_WRITE_TOKEN,
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });
}

/**
 * Uploads nothing points to any more, older than six hours: replaced files and
 * abandoned uploads. Files of the *previous* state are kept one more round, so a
 * visitor still holding the old page never hits a deleted video.
 */
export async function staleUploads(next: MediaState, previous: MediaState) {
  const keep = new Set([...mediaUrls(next), ...mediaUrls(previous)]);
  const cutoff = Date.now() - 6 * 3_600_000;
  const stale: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: UPLOAD_PREFIX, cursor, limit: 1000 });
    for (const b of page.blobs) if (!keep.has(b.url) && new Date(b.uploadedAt).getTime() < cutoff) stale.push(b.url);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return stale;
}

export async function deleteUrls(urls: string[]) {
  const mine = urls.filter(isUpload);
  if (mine.length) await del(mine);
  return mine.length;
}
