"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import { Img } from "@/components/ui/Img";
import { styles } from "@/config/page";
import { site, waLink } from "@/config/site";
import { asset } from "@/lib/copy";
import type { MediaState } from "@/lib/media";
import { cn } from "@/lib/utils";
import { Heading, Pill } from "./ui";

/**
 * Celebrations around a circle. When the ring scrolls into view the cards spring out of its
 * centre one after another and settle around it; picking one swings the wheel until that card
 * is at the top and shows its details.
 *
 * All motion is CSS on transform/opacity (.orbit in globals.css). This component only keeps
 * a little state: whether the cards are out, and how far the wheel has turned.
 */
export default function Styles({ images }: { images: MediaState["styles"] }) {
  const cards = styles.cards;
  const n = cards.length;
  const ring = useRef<HTMLDivElement | null>(null);
  const [out, setOut] = useState(false);
  // Once the first springing-out is over, cards no longer wait their turn to move.
  const [settled, setSettled] = useState(false);
  // Steps turned so far, not an index: it can pass n or go below 0, so the wheel always takes the short way.
  const [turn, setTurn] = useState(0);
  const active = ((turn % n) + n) % n;

  useEffect(() => {
    const el = ring.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          setOut(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!out) return;
    const t = setTimeout(() => setSettled(true), 1600);
    return () => clearTimeout(t);
  }, [out]);

  const pick = (i: number) => {
    let step = (((i - active) % n) + n) % n;
    if (step > n / 2) step -= n;
    if (step) setTurn((t) => t + step);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    setTurn((t) => t + step);
    document.getElementById(`celebration-tab-${(active + step + n) % n}`)?.focus({ preventScroll: true });
  };

  return (
    <section id="services" aria-labelledby="styles-heading" className="relative overflow-hidden bg-white pb-20 pt-4 md:pb-28">
      <Reveal className="mx-auto max-w-3xl px-6 text-center">
        {/* Display lines are decorative; the line under them is the section's h2 (services + town). */}
        <Heading as="p" lines={styles.heading} size="clamp(1.9rem, 4vw, 3.1rem)" />
        <h2 id="styles-heading" className="mt-4 font-sans text-[0.95rem] font-light text-ink/80">
          {styles.sub}
        </h2>
      </Reveal>

      <div className="mx-auto mt-10 grid max-w-shell items-center gap-8 px-4 md:mt-14 md:px-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10">
        <div ref={ring} className={cn("orbit", out && "is-out")} role="tablist" aria-label="Celebrations we cater and style" onKeyDown={onKey}>
          <svg aria-hidden viewBox="0 0 200 200" className="orbit-ring">
            <circle cx="100" cy="100" r="99" pathLength={100} fill="none" stroke="var(--saffron)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <div aria-hidden className="orbit-glow" />
          <p aria-hidden className="orbit-hub font-display text-espresso">
            <span key={active}>{cards[active].kicker}</span>
          </p>

          {cards.map((card, i) => (
            <button
              key={card.kicker}
              id={`celebration-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls={`celebration-${i}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => pick(i)}
              className={cn("orbit-card", i === active && "is-active")}
              style={{ "--a": `${((i - turn) * 360) / n}deg`, "--d": settled ? "0s" : `${0.15 + i * 0.16}s` } as React.CSSProperties}
            >
              <span className="orbit-photo">
                <Img src={asset(images[i]?.image ?? card.image)} alt={images[i]?.alt || card.alt} width={720} height={900} sizes="(min-width: 768px) 220px, 34vw" data-warm />
              </span>
              <span className="sr-only">{card.kicker}</span>
            </button>
          ))}
        </div>

        {/* All details share one grid cell, so the block is always as tall as the longest one and nothing jumps. */}
        <div className="grid text-center lg:text-left">
          {cards.map((card, i) => (
            <div
              key={card.kicker}
              id={`celebration-${i}`}
              role="tabpanel"
              aria-labelledby={`celebration-tab-${i}`}
              className={cn("orbit-detail [grid-area:1/1]", i === active && "is-active")}
            >
              <p className="font-display text-lg font-medium text-ink md:text-xl">{card.kicker}</p>
              <h3 className="mt-1 font-display text-[2rem] leading-[1.1] text-espresso md:text-[2.7rem]">
                {card.title.map((p, j) =>
                  typeof p === "string" ? <span key={j}>{p} </span> : <em key={j} className="font-normal">{p.em} </em>
                )}
              </h3>
              <p className="mx-auto mt-4 max-w-md font-sans text-[0.95rem] font-light leading-relaxed text-ink/85 lg:mx-0">{card.body}</p>
              <Pill href={waLink(`Hi ${site.name}, I'd like to plan ${card.kicker.toLowerCase()} with you.`)} external className="mt-7">
                {styles.cta}
              </Pill>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
