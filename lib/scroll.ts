/**
 * Scroll `el` to the top of the screen with the browser's own smooth scroll. It honours
 * the element's CSS `scroll-margin-top` and the page's `scroll-padding-top`, so the gap
 * below the header stays defined in CSS only.
 *
 * The page has no smoothing library any more: wheel and touch move the page 1:1, so
 * nothing is left to fight this one short animation.
 */
export function scrollToEl(el: HTMLElement | null | undefined) {
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
