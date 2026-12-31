"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: React.ReactNode;
  y?: number;
  delay?: number;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
};

/**
 * Fade-up on scroll. CSS does the motion (.reveal in globals.css); this only adds .is-in
 * when the element nears the screen. One shared IntersectionObserver for the whole page,
 * no animation library: it used to load GSAP + ScrollTrigger (~45 KB) just for this.
 */
let io: IntersectionObserver | null = null;
const observer = () =>
  (io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        // In view, or already scrolled past (e.g. the page reloaded halfway down): show it.
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          e.target.classList.add("is-in");
          io?.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px" }
  ));

export default function Reveal({ children, y = 24, delay = 0, as = "div", className }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const o = observer();
    o.observe(node);
    return () => o.unobserve(node);
  }, []);

  const Tag = as as any;
  return (
    <Tag
      ref={ref as any}
      className={cn("reveal", className)}
      style={{ "--reveal-y": `${y}px`, "--reveal-delay": `${delay}s` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}
