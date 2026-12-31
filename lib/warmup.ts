/**
 * Loading order for the home page, in three tiers:
 *
 *  1. First screen — header logo, hero poster, hero video, the fonts in use. Plain HTML at
 *     high priority, so they start before any JavaScript.
 *  2. Warm-up — what the visitor reaches next and must not see loading: the second video
 *     and the wedding-style card photos (sticky cards slide in fast, so an empty arch is
 *     obvious). Fetched once the first screen is done (the window `load` event, then an
 *     idle moment) and never later than WARM_BY_MS, so they never compete with tier 1.
 *     Mark an <img> with `data-warm`, or subscribe with onWarm().
 *  3. On approach — collage, tiles, menu photos: native `loading="lazy"`.
 */
const WARM_BY_MS = 4000;

let fired = false;
const subscribers = new Set<() => void>();

/** Run `fn` at warm-up time (now, if it already happened). Returns an unsubscribe. */
export function onWarm(fn: () => void): () => void {
  if (fired) {
    fn();
    return () => {};
  }
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

function warm() {
  if (fired) return;
  fired = true;
  // Flipping lazy -> eager makes the browser fetch now (picking the right <source> as usual).
  document.querySelectorAll<HTMLImageElement>('img[data-warm][loading="lazy"]').forEach((img) => {
    img.loading = "eager";
  });
  subscribers.forEach((fn) => fn());
  subscribers.clear();
}

/** Called once, by <Warmup> in the site layout. */
export function startWarmup() {
  // Safari has no requestIdleCallback: a short timer stands in.
  const idle = () => (typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(warm, { timeout: 1200 }) : setTimeout(warm, 250));
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
  setTimeout(warm, WARM_BY_MS);
}
