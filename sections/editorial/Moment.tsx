import Reveal from "@/components/Reveal";
import { moment } from "@/config/page";
import { site } from "@/config/site";
import { asset } from "@/lib/copy";
import { variantsFor } from "@/lib/img-variants";
import type { VideoMedia } from "@/lib/media";
import { SoftWash, Heading } from "./ui";

/**
 * A big statement in a soft rounded card, then a wide photo.
 * Phones get the 4:5 crop, wider screens the 16:9 frame, each in the smallest size and
 * format (AVIF where supported) that is sharp on that screen. It loads in the warm-up
 * tier (lib/warmup.ts), right after the first screen.
 */
export default function Moment({ video }: { video: VideoMedia }) {
  // The written description is of the original photo only.
  const label = video.poster === moment.video.poster ? moment.alt : `Food by ${site.fullName}, ${site.city}`;
  const wide = asset(video.poster);
  const phone = video.small ? asset(video.small.poster) : null;
  const w = variantsFor(wide);
  const p = phone ? variantsFor(phone) : null;
  const phoneSizes = "calc(100vw - 2.5rem)";
  const wideSizes = "(min-width: 1024px) 1024px, calc(100vw - 2.5rem)";
  return (
    <section aria-label="Our story" className="relative bg-white pb-16 md:pb-24">
      <SoftWash />
      <div className="relative mx-auto max-w-5xl px-5">
        <Reveal className="rounded-t-[3rem] bg-white px-6 pb-10 pt-14 text-center shadow-[0_-18px_40px_-28px_rgb(var(--espresso-rgb)/0.35)] md:rounded-t-[5rem] md:pt-20">
          <Heading lines={moment.lines} size="clamp(2rem, 4.2vw, 3.2rem)" />
        </Reveal>
        <Reveal delay={0.1} className="overflow-hidden rounded-[1.75rem] shadow-[0_40px_80px_-40px_rgb(var(--espresso-rgb)/0.55)] md:rounded-[2.5rem]">
          <div className="aspect-[4/5] bg-espresso/10 sm:aspect-video">
            <picture>
              {phone && p?.avif && <source media={moment.video.small.media} type="image/avif" srcSet={p.avif} sizes={phoneSizes} />}
              {phone && <source media={moment.video.small.media} srcSet={p?.webp ?? phone} sizes={phoneSizes} />}
              {w?.avif && <source type="image/avif" srcSet={w.avif} sizes={wideSizes} />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={wide}
                srcSet={w?.webp}
                sizes={w ? wideSizes : undefined}
                alt={label}
                width={1920}
                height={1080}
                loading="lazy"
                decoding="async"
                data-warm
                className="h-full w-full object-cover"
              />
            </picture>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
