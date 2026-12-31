import Reveal from "@/components/Reveal";
import { Img } from "@/components/ui/Img";
import { styles } from "@/config/page";
import { site, waLink } from "@/config/site";
import { asset } from "@/lib/copy";
import type { MediaState } from "@/lib/media";
import { Heading, Pill } from "./ui";

/**
 * Wedding styles as cards that stack while you scroll: each one is sticky a few
 * pixels lower than the last, so the next card slides up over it like a deck.
 * The photo sits in an arch — the shape of a mandap doorway.
 */
export default function Styles({ images }: { images: MediaState["styles"] }) {
  return (
    <section id="services" aria-labelledby="styles-heading" className="relative bg-white pb-20 pt-4 md:pb-28">
      <Reveal className="mx-auto max-w-3xl px-6 text-center">
        {/* Display lines are decorative; the line under them is the section's h2 (services + town). */}
        <Heading as="p" lines={styles.heading} size="clamp(1.9rem, 4vw, 3.1rem)" />
        <h2 id="styles-heading" className="mt-4 font-sans text-[0.95rem] font-light text-ink/80">
          {styles.sub}
        </h2>
      </Reveal>

      <div className="mx-auto mt-12 max-w-shell px-4 md:mt-16 md:px-6">
        {styles.cards.map((card, i) => (
          <article
            key={card.kicker}
            className="sticky mb-8 overflow-hidden rounded-[2rem] border border-espresso/10 bg-white shadow-[0_-10px_40px_-18px_rgb(var(--espresso-rgb)/0.28)] md:mb-12 md:rounded-[2.5rem]"
            style={{ top: `${84 + i * 16}px` }}
          >
            {/* Pale veil behind the copy */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-[#e3efe4] via-[#f4f8f2] to-transparent" />
            <div className="relative grid items-center gap-8 px-6 py-9 md:grid-cols-2 md:gap-12 md:px-14 md:py-14">
              <div className="order-2 md:order-1">
                <p className="font-display text-lg font-medium text-ink md:text-xl">{card.kicker}</p>
                <h3 className="mt-1 font-display text-[2rem] leading-[1.1] text-espresso md:text-[2.7rem]">
                  {card.title.map((p, j) =>
                    typeof p === "string" ? <span key={j}>{p} </span> : <em key={j} className="font-normal">{p.em} </em>
                  )}
                </h3>
                <p className="mt-4 max-w-md font-sans text-[0.95rem] font-light leading-relaxed text-ink/85">{card.body}</p>
                <Pill
                  href={waLink(`Hi ${site.name}, I'd like to plan ${card.kicker.toLowerCase()} with you.`)}
                  external
                  className="mt-7"
                >
                  {styles.cta}
                </Pill>
              </div>
              <div className="order-1 flex justify-center md:order-2 md:justify-end">
                <div className="relative aspect-[4/5] w-[78%] max-w-[22rem] overflow-hidden rounded-t-full rounded-b-[1.5rem] shadow-[0_30px_60px_-30px_rgb(var(--espresso-rgb)/0.6)] md:w-full">
                  <Img src={asset(images[i]?.image ?? card.image)} alt={images[i]?.alt || card.alt} width={900} height={1125} sizes="(min-width: 768px) 352px, 78vw" data-warm />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
