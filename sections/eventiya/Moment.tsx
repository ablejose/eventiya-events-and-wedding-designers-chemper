import Reveal from "@/components/Reveal";
import { moment } from "@/config/eventiya";
import { site } from "@/config/site";
import { asset } from "@/lib/copy";
import { variantsFor } from "@/lib/img-variants";
import type { VideoMedia } from "@/lib/media";
import { BlushWash, Heading } from "./ui";

/**
 * A big statement in a soft rounded card, then a wide photo of a stage reveal.
 *
 * It used to be a looping clip; it is now one still (the clip's own opening frame, cut
 * full-size from the camera original), which costs a phone ~50–140 KB instead of ~500 KB.
 * Phones get the 4:5 crop, wider screens the 16:9 frame, each in the smallest size and
 * format (AVIF where supported) that is sharp on that screen. It loads in the warm-up
 * tier (lib/warmup.ts), right after the first screen.
 */
export default function Moment({ video }: { video: VideoMedia }) {
  const label = `A reception stage styled by ${site.name}`;
  const wide = asset(video.poster);
  const phone = video.small ? asset(video.small.poster) : null;
  const w = variantsFor(wide);
  const p = phone ? variantsFor(phone) : null;
  const phoneSizes = "calc(100vw - 2.5rem)";
  const wideSizes = "(min-width: 1024px) 1024px, calc(100vw - 2.5rem)";
  return (
    <section aria-label="Our story" className="relative bg-white pb-16 md:pb-24">
      <BlushWash />
      <div className="relative mx-auto max-w-5xl px-5">
        <Reveal className="rounded-t-[3rem] bg-white px-6 pb-10 pt-14 text-center shadow-[0_-18px_40px_-28px_rgba(84,0,25,0.35)] md:rounded-t-[5rem] md:pt-20">
          <Heading lines={moment.lines} size="clamp(2rem, 4.2vw, 3.2rem)" />
        </Reveal>
        <Reveal delay={0.1} className="overflow-hidden rounded-[1.75rem] shadow-[0_40px_80px_-40px_rgba(84,0,25,0.55)] md:rounded-[2.5rem]">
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
