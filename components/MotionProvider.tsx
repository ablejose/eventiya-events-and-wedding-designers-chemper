"use client";

import { LazyMotion } from "motion/react";

const features = () => import("./motion-features").then((r) => r.default);

/**
 * Components render with `m.*` (a ~5 KB shell) instead of `motion.*` (~35 KB), and the
 * animation engine arrives in its own chunk right after the page is interactive, so it
 * no longer sits between a phone and its first tap. `strict` throws in development if a
 * full `motion.*` component slips back in under this provider.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      {children}
    </LazyMotion>
  );
}
