import Reveal from "@/components/Reveal";
import { reviews as copy } from "@/config/eventiya";
import { reviews } from "@/config/reviews";
import { site, waLink } from "@/config/site";
import { cn } from "@/lib/utils";
import { BlushWash, Heading, Pill } from "./ui";

/** Real Google reviews only — the grid simply centres however many there are. */
export default function Reviews() {
  if (reviews.length === 0) return null;
  return (
    <section id="testimonials" aria-labelledby="reviews-heading" className="relative bg-white py-20 md:py-28">
      <BlushWash />
      <div className="relative mx-auto max-w-shell px-5 md:px-6">
        <Reveal className="text-center">
          <Heading id="reviews-heading" lines={copy.heading} size="clamp(1.9rem, 4vw, 3.1rem)" />
        </Reveal>

        <div
          className={cn(
            "mx-auto mt-12 grid gap-6",
            reviews.length === 1 && "max-w-xl",
            reviews.length === 2 && "max-w-3xl sm:grid-cols-2",
            reviews.length >= 3 && "max-w-5xl md:grid-cols-3"
          )}
        >
          {reviews.map((r) => (
            <Reveal key={r.name} className="flex flex-col items-center justify-center rounded-[1.75rem] bg-[#fdf3f5] px-8 py-10 text-center shadow-[0_24px_50px_-34px_rgba(84,0,25,0.5)]">
              <p className="font-display text-[2rem] leading-none text-ink">{r.name}</p>
              <p className="mt-3 text-lg tracking-[0.2em] text-[#e0a526]" aria-label={`${r.rating} out of 5 stars`}>
                {"★".repeat(Math.round(r.rating))}
              </p>
              {r.quote ? (
                <blockquote className="mt-4 font-sans text-[1rem] font-light italic leading-relaxed text-ink/85">“{r.quote}”</blockquote>
              ) : (
                // A rating left without words: say so plainly rather than invent a quote.
                <p className="mt-4 font-sans text-[1rem] font-light leading-relaxed text-ink/85">Rated us {r.rating} out of 5</p>
              )}
              <p className="mt-5 font-sans text-[0.7rem] uppercase tracking-[0.2em] text-espresso/60">{r.source ?? "Google review"}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 flex flex-col items-center gap-5 text-center">
          <a href={site.mapsLink} target="_blank" rel="noopener noreferrer" className="link-underline font-sans text-sm text-espresso">
            Rated {site.rating.toFixed(1)} on Google · read our reviews
          </a>
          <Pill href={waLink()} external>
            Plan Your Celebration
          </Pill>
        </Reveal>
      </div>
    </section>
  );
}
