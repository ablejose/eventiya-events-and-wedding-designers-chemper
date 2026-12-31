import table from "./image-variants.json";
import videoTable from "./video-variants.json";

/**
 * srcset strings for a bundled image, from the list scripts/image-variants.py writes.
 * Images not in the list (admin uploads on Blob, remote URLs) get null and load as-is.
 *
 *   variantsFor("/events/.../styles/haldi.webp")
 *   -> { webp: "/…/haldi-360.webp 360w, /…/haldi-540.webp 540w, /…/haldi.webp 720w",
 *        avif: "/…/haldi-360.avif 360w, …" }
 */
type Entry = { w: number[]; avif: boolean };
const variants = table as Record<string, Entry>;

export function variantsFor(url: string): { webp: string; avif: string | null } | null {
  const v = variants[url];
  if (!v || !url.endsWith(".webp")) return null;
  const stem = url.slice(0, -".webp".length);
  const full = v.w[v.w.length - 1];
  const list = (ext: string) => v.w.map((w) => `${stem}${w === full ? "" : `-${w}`}.${ext} ${w}w`).join(", ");
  return { webp: list("webp"), avif: v.avif ? list("avif") : null };
}

/** The same-size AVIF of a bundled image, or null (used for video posters). */
export function avifOf(url: string): string | null {
  const v = variants[url];
  return v?.avif && url.endsWith(".webp") ? `${url.slice(0, -".webp".length)}.avif` : null;
}

/** Which smaller codec copies exist for a bundled video (scripts/video-variants.py), or null. */
export function videoVariantsFor(url: string): { av1?: boolean; hevc?: boolean } | null {
  return (videoTable as Record<string, { av1?: boolean; hevc?: boolean }>)[url] ?? null;
}
