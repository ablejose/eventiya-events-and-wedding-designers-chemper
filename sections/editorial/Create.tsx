import Reveal from "@/components/Reveal";
import { Img } from "@/components/ui/Img";
import { create } from "@/config/page";
import { waLink } from "@/config/site";
import { asset } from "@/lib/copy";
import type { MediaState } from "@/lib/media";
import { SoftWash, Heading, Pill } from "./ui";

/** Service tiles: their own photos under a pale veil, the label set in caps. */
export default function Create({ images }: { images: MediaState["create"] }) {
  return (
    <section aria-labelledby="create-heading" className="relative bg-[#f6f9f4] py-20 md:py-28">
      <SoftWash />
      <div className="relative mx-auto max-w-shell px-4 md:px-6">
        <Reveal className="text-center">
          <Heading id="create-heading" lines={create.heading} size="clamp(2rem, 4.4vw, 3.4rem)" />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:grid-cols-4 md:gap-5">
          {create.tiles.map((tile, i) => (
            <Reveal key={tile.title} delay={(i % 4) * 0.06} className="group relative aspect-square overflow-hidden rounded-[1.25rem] shadow-[0_18px_40px_-24px_rgb(var(--espresso-rgb)/0.45)] md:rounded-[1.5rem]">
              <Img src={asset(images[i]?.image ?? tile.image)} alt="" aria-hidden width={720} height={720} sizes="(min-width: 768px) 22vw, 46vw" className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]" />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(170deg,rgba(247,251,245,0.97)_0%,rgba(247,251,245,0.92)_34%,rgba(247,251,245,0.3)_54%,rgba(247,251,245,0)_68%)]" />
              <div className="absolute inset-x-0 top-0 p-4 md:p-5">
                <h3 className="font-sans text-[0.82rem] font-medium uppercase leading-snug tracking-[0.06em] text-espresso md:text-[0.95rem]">{tile.title}</h3>
                <p className="mt-1 font-sans text-[0.7rem] font-light leading-snug text-ink/85 md:text-[0.78rem]">{tile.note}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Pill href={waLink()} external>
            {create.cta}
          </Pill>
        </div>
      </div>
    </section>
  );
}
