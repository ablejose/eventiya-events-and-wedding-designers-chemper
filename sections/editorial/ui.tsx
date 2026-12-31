"use client";

import { useEffect, useRef, useState } from "react";
import type { Line } from "@/config/page";
import { asset } from "@/lib/copy";
import { variantsFor, videoVariantsFor } from "@/lib/img-variants";
import { onWarm } from "@/lib/warmup";
import { cn } from "@/lib/utils";

/**
 * Editorial headline: plain words set in spaced serif capitals, `{ em }` words in
 * the italic serif — the "MORE THAN a moment" rhythm of luxury wedding sites.
 */
export function Heading({
  lines,
  as: Tag = "h2",
  id,
  className,
  tone = "light",
  size = "clamp(2rem, 4.6vw, 3.6rem)",
}: {
  lines: Line[];
  /** "p" when the display line is decorative and a nearby line carries the real heading. */
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  tone?: "light" | "dark";
  size?: string;
}) {
  return (
    <Tag id={id} className={cn("font-display leading-[1.08]", className)} style={{ fontSize: size }}>
      {lines.map((line, i) => (
        <span key={i} className="block">
          {line.map((part, j) =>
            typeof part === "string" ? (
              <span
                key={j}
                className={cn("font-medium uppercase tracking-[0.04em]", tone === "light" ? "text-espresso" : "text-ivory")}
              >
                {part}{" "}
              </span>
            ) : (
              <span key={j} className={cn("font-normal italic", tone === "light" ? "text-ink" : "text-ivory/85")}>
                {part.em}{" "}
              </span>
            )
          )}
        </span>
      ))}
    </Tag>
  );
}

/** Thin outlined pill — the site's one button shape. */
export function Pill({
  href,
  children,
  tone = "light",
  external,
  className,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "light" | "dark";
  external?: boolean;
  className?: string;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "inline-flex items-center justify-center rounded-full border px-7 py-3 font-sans text-[0.92rem] font-normal tracking-wide transition-colors duration-300",
        tone === "light"
          ? "border-espresso text-espresso hover:bg-espresso hover:text-ivory"
          : "border-ivory/90 text-ivory hover:bg-ivory hover:text-espresso",
        className
      )}
    >
      {children}
    </a>
  );
}

/** A smaller cut of a clip for screens matching `media` (phones get a portrait crop). */
export type SmallCut = { media: string; src: string; poster: string };

/**
 * Muted looping clip, built so the page paints top-first:
 *  - The poster is a plain <img> in the server HTML, so the browser finds it before any JS runs.
 *    The hero's is fetched at high priority; the others wait (lazy, or the warm-up).
 *  - The hero's sources are in the server HTML (<source media>), so the browser picks the phone
 *    or desktop cut and starts it without waiting for JS. Other clips get their sources when they
 *    near the viewport or, with `warm`, at warm-up time (lib/warmup.ts) so they are already
 *    buffered when the visitor arrives. Each fades in over its poster once actually playing,
 *    and pauses when scrolled away.
 *  - Every cut is offered as AV1, then HEVC, then H.264 (lib/video-variants.json); the browser
 *    plays the first it supports, so each gets its smallest file.
 */
export function LoopVideo({
  src,
  poster,
  small,
  label,
  eager = false,
  warm = false,
  className,
}: {
  src: string;
  poster: string;
  small?: SmallCut;
  label: string;
  eager?: boolean;
  warm?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const inView = useRef(false);
  const [armed, setArmed] = useState(eager);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause(); // poster only; the hero's server-rendered sources would otherwise autoplay
      return;
    }
    // Listen natively: the hero can start before React hydrates, so React's onPlaying may never fire.
    const shown = () => setPlaying(true);
    v.addEventListener("playing", shown);
    v.addEventListener("timeupdate", shown, { once: true });
    if (!v.paused && v.currentTime > 0) shown();
    const io = new IntersectionObserver(
      ([e]) => {
        inView.current = e.isIntersecting;
        if (e.isIntersecting) {
          setArmed(true);
          if (v.currentSrc) v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      // A small margin only: a wider one would catch the second clip (just below the hero on
      // phones) at page load and pull it in alongside the hero. `warm` fetches it early instead.
      { rootMargin: "25% 0px" }
    );
    io.observe(v);
    const stopWarm = warm ? onWarm(() => setArmed(true)) : undefined;
    return () => {
      io.disconnect();
      stopWarm?.();
      v.removeEventListener("playing", shown);
      v.removeEventListener("timeupdate", shown);
    };
  }, [warm]);

  // Sources were just added to a lazy clip: a <video> only re-picks its source on load(), and
  // a play() issued before that has nothing to play (this was why the second clip never started).
  useEffect(() => {
    const v = ref.current;
    if (!armed || eager || !v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.load();
    if (inView.current) v.play().catch(() => {});
  }, [armed, eager]);

  const fill = cn("absolute inset-0 h-full w-full object-cover", className);
  const big = variantsFor(asset(poster));
  const phone = small ? variantsFor(asset(small.poster)) : null;
  return (
    <div className="relative h-full w-full">
      <picture>
        {/* AVIF first where the browser takes it (~25% smaller), phone cut before desktop */}
        {small && phone?.avif && <source media={small.media} type="image/avif" srcSet={phone.avif} sizes="100vw" />}
        {small && <source media={small.media} srcSet={phone?.webp ?? asset(small.poster)} sizes="100vw" />}
        {big?.avif && <source type="image/avif" srcSet={big.avif} sizes="100vw" />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(poster)}
          alt={label}
          srcSet={big?.webp}
          sizes={big ? "100vw" : undefined}
          className={cn(fill, !src && "slow-zoom")}
          loading={eager ? "eager" : "lazy"}
          decoding={eager ? "sync" : "async"}
          fetchPriority={eager ? "high" : "low"}
          {...(warm ? { "data-warm": "" } : {})}
        />
      </picture>
      {/* No clip: the picture stands alone (with a slow zoom) and nothing else downloads. */}
      {src && <video
        ref={ref}
        className={cn(fill, "transition-opacity duration-700", playing ? "opacity-100" : "opacity-0")}
        preload={armed ? "auto" : "none"}
        muted
        loop
        playsInline
        autoPlay={eager}
        aria-hidden
      >
        {armed && small?.src && videoSources(asset(small.src), small.media)}
        {armed && videoSources(asset(src))}
      </video>}
    </div>
  );
}

// Codec strings let the browser skip files it can't decode without downloading them.
const VIDEO_TYPES = {
  av1: 'video/mp4; codecs="av01.0.05M.08"',
  hevc: 'video/mp4; codecs="hvc1.1.6.L93.B0"',
  h264: "video/mp4",
};

/** <source>s for one cut: the smaller AV1 / HEVC copies first (when made), then the H.264 file. */
function videoSources(url: string, media?: string) {
  const v = videoVariantsFor(url);
  const stem = url.replace(/\.mp4$/, "");
  return (
    <>
      {v?.av1 && <source media={media} src={`${stem}.av1.mp4`} type={VIDEO_TYPES.av1} />}
      {v?.hevc && <source media={media} src={`${stem}.hevc.mp4`} type={VIDEO_TYPES.hevc} />}
      <source media={media} src={url} type={VIDEO_TYPES.h264} />
    </>
  );
}

/** Soft sage and gold washes behind the light sections. */
export function SoftWash({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="absolute -left-32 top-0 h-[28rem] w-[40rem] -rotate-12 rounded-[50%] bg-[radial-gradient(closest-side,rgba(203,226,208,0.45),transparent)]" />
      <div className="absolute -right-40 bottom-0 h-[26rem] w-[36rem] rotate-12 rounded-[50%] bg-[radial-gradient(closest-side,rgba(247,234,206,0.5),transparent)]" />
    </div>
  );
}
