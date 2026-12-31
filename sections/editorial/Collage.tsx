"use client";

import { useState } from "react";
import Reveal from "@/components/Reveal";
import Lightbox from "@/components/Lightbox";
import { Img } from "@/components/ui/Img";
import { collage } from "@/config/page";
import { asset } from "@/lib/copy";
import type { CollageItem } from "@/lib/media";
import { cn } from "@/lib/utils";
import { Heading } from "./ui";

/**
 * The collage: a dense bento grid on a near-black stage so the lit décor glows.
 * "wide" spans two columns, "tall" two rows; `grid-flow-dense` back-fills gaps.
 */
export default function Collage({ items }: { items: CollageItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  // The grid shows the 760px tile; the full photo opens in the lightbox.
  const full = items.map((i) => ({ src: asset(i.src), alt: i.alt }));

  return (
    <section id="gallery" aria-labelledby="collage-heading" className="relative bg-[#07130f] py-20 md:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--espresso-rgb)/0.55),transparent_60%)]" />
      <div className="relative mx-auto max-w-shell px-4 md:px-6">
        <Reveal className="text-center">
          <Heading id="collage-heading" lines={collage.heading} tone="dark" size="clamp(2rem, 4.4vw, 3.4rem)" />
          <p className="mt-3 font-sans text-sm font-light text-ivory/65">{collage.sub}</p>
        </Reveal>

        <Reveal delay={0.08} className="mt-10 grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-2.5 sm:auto-rows-[190px] md:mt-14 md:auto-rows-[220px] md:grid-cols-4 md:gap-3.5">
          {items.map((it, i) => (
            <button
              key={`${it.src}-${i}`}
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open photo: ${it.alt}`}
              className={cn(
                "group relative overflow-hidden rounded-2xl bg-ivory/5 focus-visible:outline-saffron",
                it.span === "wide" && "col-span-2",
                it.span === "tall" && "row-span-2"
              )}
            >
              <Img
                src={asset(it.thumb)}
                alt={it.alt}
                width={it.span === "wide" ? 1200 : 700}
                height={it.span === "tall" ? 1000 : 600}
                // wide tiles span both phone columns; tall ones crop a landscape photo, so ask a bit more
                sizes={it.span === "wide" ? "(min-width: 768px) 50vw, 100vw" : it.span === "tall" ? "(min-width: 768px) 34vw, 70vw" : "(min-width: 768px) 25vw, 50vw"}
                className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]"
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            </button>
          ))}
        </Reveal>
      </div>
      <Lightbox items={full} index={open} onClose={() => setOpen(null)} onNav={setOpen} />
    </section>
  );
}
