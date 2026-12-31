"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { variantsFor } from "@/lib/img-variants";

/**
 * Resilient <img>: falls back to a deterministic placeholder if the source
 * fails to load, so the layout never shows a broken image. Lazy + async by default.
 *
 * Bundled images get a srcset of their phone-sized cuts (and AVIF where smaller), so a
 * phone downloads a ~360px file instead of the full one. Pass `sizes` with the slot's
 * real width (e.g. "(min-width: 768px) 25vw, 50vw"); it defaults to the full viewport.
 */
export function Img({
  src,
  alt,
  className,
  fallbackSeed,
  width = 1200,
  height = 1500,
  priority = false,
  sizes = "100vw",
  ...rest
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackSeed?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
} & Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "className">) {
  const [errored, setErrored] = useState(false);
  const seed = encodeURIComponent(fallbackSeed || alt || "event");
  const fallback = `https://picsum.photos/seed/${seed}/${width}/${height}`;
  const v = errored ? null : variantsFor(src);
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={errored ? fallback : src}
      srcSet={v?.webp}
      sizes={v ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cn("h-full w-full object-cover", className)}
      onError={() => setErrored(true)}
      {...rest}
    />
  );
  if (!v?.avif) return img;
  // display: contents keeps <picture> out of layout, so h-full/w-full still size the <img>.
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={v.avif} sizes={sizes} />
      {img}
    </picture>
  );
}
