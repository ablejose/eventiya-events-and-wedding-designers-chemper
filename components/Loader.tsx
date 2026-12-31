import { logoMark, site } from "@/config/site";

/**
 * Intro on black: a gold ring draws around the brand mark, a gold seam opens across the
 * middle and the two halves part like curtains.
 *
 * Pure CSS (see .intro in globals.css), so it plays from the first paint and is gone
 * ~1.9s later even on a slow phone that is still downloading JavaScript. It used to wait
 * for React to hydrate before its timers even started. It plays once per browser tab
 * session: the inline script in app/(site)/layout.tsx hides it on later page views.
 */
export default function Loader() {
  return (
    <div className="intro fixed inset-0 z-[300]" aria-hidden>
      <div className="intro-curtain intro-curtain--top absolute inset-x-0 top-0 h-1/2 bg-black" />
      <div className="intro-curtain intro-curtain--bottom absolute inset-x-0 bottom-0 h-1/2 bg-black" />
      <span
        className="intro-seam absolute left-0 right-0 top-1/2 block h-px"
        style={{ background: "linear-gradient(90deg, transparent, var(--saffron), transparent)" }}
      />
      <div
        className="intro-fade absolute inset-0"
        style={{ background: "radial-gradient(34% 30% at 50% 50%, rgba(201,163,91,0.12) 0%, rgba(201,163,91,0) 70%)" }}
      />
      <div className="intro-fade absolute inset-0 flex items-center justify-center px-6">
        <div className="relative grid h-36 w-36 place-items-center md:h-44 md:w-44">
          <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90">
            <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(196,137,46,0.18)" strokeWidth="1" />
            <circle className="intro-ring" cx="60" cy="60" r="56" fill="none" stroke="var(--saffron)" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          {logoMark ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoMark} alt="" className="intro-mark h-[62%] w-[62%] object-contain" />
          ) : (
            <span className="intro-mark display-xl text-saffron" style={{ fontSize: "3rem" }}>
              {Array.from(site.name)[0]}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
