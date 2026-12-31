import { Plus } from "lucide-react";
import Reveal from "@/components/Reveal";
import { faq } from "@/config/eventiya";
import { Heading } from "./ui";

/** Native <details> accordion: works without JS and is keyboard-friendly. */
export default function Faq() {
  return (
    <section aria-labelledby="faq-heading" className="relative bg-white pb-20 pt-4 md:pb-28">
      <div className="mx-auto grid max-w-shell gap-10 px-5 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:px-6">
        <Reveal className="self-start md:sticky md:top-28">
          <Heading id="faq-heading" lines={faq.heading} size="clamp(2rem, 4vw, 3.1rem)" />
        </Reveal>
        <Reveal delay={0.06} className="divide-y divide-espresso/15 border-y border-espresso/15">
          {faq.items.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-[1.3rem] leading-snug text-ink md:text-[1.45rem] [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-espresso/30 text-espresso transition-transform duration-300 group-open:rotate-45">
                  <Plus size={16} />
                </span>
              </summary>
              <p className="pb-6 pr-12 font-sans text-[0.95rem] font-light leading-relaxed text-ink/80">{f.a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
