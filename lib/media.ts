import { collage, create, hero, moment, styles } from "@/config/page";
import { LIMITS } from "@/lib/admin/limits";

/**
 * The site's editable media. Defaults come from config/page.ts (files under
 * public/events/...); the admin panel saves overrides to Vercel Blob as
 * site/media.json. Paths are either relative ("gallery/01.webp", resolved by
 * asset()) or absolute Blob URLs for uploaded files.
 */
export type Span = "" | "wide" | "tall";
export type VideoMedia = { src: string; poster: string; small: { src: string; poster: string } | null };
export type CollageItem = { src: string; thumb: string; span: Span; alt: string };
export type MediaState = {
  hero: VideoMedia;
  moment: VideoMedia;
  styles: { image: string; alt: string }[];
  collage: CollageItem[];
  create: { image: string }[];
};

const isAbs = (s: string) => /^https?:\/\//.test(s);
/** gallery/07.webp -> gallery/thumb/07.webp (the bundled 760px tiles). */
const defaultThumb = (src: string) => src.replace(/\/([^/]+)$/, "/thumb/$1");

const video = (v: typeof hero.video): VideoMedia => ({
  src: v.src,
  poster: v.poster,
  small: v.small ? { src: v.small.src, poster: v.small.poster } : null,
});

export const defaultMedia: MediaState = {
  hero: video(hero.video),
  moment: video(moment.video),
  styles: styles.cards.map((c) => ({ image: c.image, alt: c.alt })),
  collage: collage.items.map((i) => ({ src: i.src, thumb: defaultThumb(i.src), span: i.span as Span, alt: i.alt })),
  create: create.tiles.map((t) => ({ image: t.image })),
};

/** Every bundled file a saved state may point back to ("Reset to original"). */
export const bundledPaths = new Set<string>(
  [
    ...[defaultMedia.hero, defaultMedia.moment].flatMap((v) => [v.src, v.poster, v.small?.src, v.small?.poster]),
    ...defaultMedia.styles.map((s) => s.image),
    ...defaultMedia.collage.flatMap((c) => [c.src, c.thumb]),
    ...defaultMedia.create.map((c) => c.image),
  ].filter((p): p is string => !!p)
);

const str = (v: unknown, fallback: string) => (typeof v === "string" && v ? v : fallback);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const SPANS: Span[] = ["", "wide", "tall"];

function mergeVideo(raw: unknown, d: VideoMedia): VideoMedia {
  const r = obj(raw);
  // "" is a real choice: the owner replaced the clip with a photo.
  const src = typeof r.src === "string" ? r.src : d.src;
  const s = obj(r.small);
  // A phone cut belongs to its main clip: if the main clip changed and no phone cut came with it, drop the old one.
  const small =
    typeof s.src === "string" && typeof s.poster === "string"
      ? { src: s.src, poster: s.poster }
      : r.small === null || src !== d.src
        ? null
        : d.small;
  return { src, poster: str(r.poster, d.poster), small };
}

/**
 * Lenient merge for *reading*: anything missing or malformed falls back to the
 * bundled default, so a damaged media.json can never blank out the site.
 */
export function mergeMedia(raw: unknown): MediaState {
  const r = obj(raw);
  const d = defaultMedia;
  const arr = (v: unknown) => (Array.isArray(v) ? v : []);
  const collageIn = arr(r.collage)
    .map(obj)
    .filter((c) => typeof c.src === "string" && c.src)
    .slice(0, LIMITS.collage.max)
    .map((c): CollageItem => {
      const src = c.src as string;
      return {
        src,
        thumb: str(c.thumb, isAbs(src) ? src : defaultThumb(src)),
        span: SPANS.includes(c.span as Span) ? (c.span as Span) : "",
        alt: str(c.alt, "").slice(0, LIMITS.alt.max),
      };
    });
  return {
    hero: mergeVideo(r.hero, d.hero),
    moment: mergeVideo(r.moment, d.moment),
    styles: d.styles.map((def, i) => {
      const s = obj(arr(r.styles)[i]);
      return { image: str(s.image, def.image), alt: str(s.alt, def.alt).slice(0, LIMITS.alt.max) };
    }),
    collage: collageIn.length >= LIMITS.collage.min ? collageIn : d.collage,
    create: d.create.map((def, i) => ({ image: str(obj(arr(r.create)[i]).image, def.image) })),
  };
}

/** Every file a state uses (for cleanup of replaced uploads). */
export function mediaUrls(m: MediaState): string[] {
  return [
    ...[m.hero, m.moment].flatMap((v) => [v.src, v.poster, v.small?.src, v.small?.poster]),
    ...m.styles.map((s) => s.image),
    ...m.collage.flatMap((c) => [c.src, c.thumb]),
    ...m.create.map((c) => c.image),
  ].filter((p): p is string => !!p);
}
