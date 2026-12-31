import { hero } from "@/config/page";
import { site, waLink } from "@/config/site";
import type { VideoMedia } from "@/lib/media";
import { Heading, LoopVideo, Pill } from "./ui";

/** Full-screen picture (or a muted clip, once there is one) with the brand line over it. */
export default function Hero({ video }: { video: VideoMedia }) {
  return (
    <section aria-label={site.fullName} className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-ink">
      <div className="absolute inset-0">
        <LoopVideo src={video.src} poster={video.poster} small={video.small ? { media: hero.video.small.media, ...video.small } : undefined} label={video.poster === hero.video.poster ? hero.alt : `${site.fullName}, ${site.city}`} eager />
      </div>
      {/* Legibility: darker centre band, then a white fade into the page like a veil. */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,16,12,0.66)_0%,rgba(5,16,12,0.42)_50%,rgba(5,16,12,0.15)_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white via-white/40 to-transparent" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 pt-16 text-center">
        {/* The kicker is the page's h1 (what the business does, and where); the big slogan is display text. */}
        <h1 className="max-w-md font-display text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-ivory/95 md:max-w-none md:text-sm">
          {hero.kicker}
        </h1>
        <Heading as="p" lines={hero.lines} tone="dark" className="mt-5 drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)]" size="clamp(2.7rem, 7vw, 5.6rem)" />
        <Pill href={waLink()} external tone="dark" className="mt-9 backdrop-blur-[2px]">
          {hero.cta}
        </Pill>
      </div>
    </section>
  );
}
