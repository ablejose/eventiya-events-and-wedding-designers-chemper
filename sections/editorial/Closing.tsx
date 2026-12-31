import Reveal from "@/components/Reveal";
import { closing } from "@/config/page";
import { waLink } from "@/config/site";
import { Heading, LoopVideo, Pill } from "./ui";

/** The petal shower, full width, right before the contact details. The clip loads only as the visitor nears it. */
export default function Closing() {
  return (
    <section aria-labelledby="closing-heading" className="relative flex h-[78svh] min-h-[480px] items-center justify-center overflow-hidden bg-espresso md:h-[86svh]">
      <div className="absolute inset-0">
        <LoopVideo src={closing.video.src} poster={closing.video.poster} small={closing.video.small} label={closing.alt} />
      </div>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,16,12,0.62)_0%,rgba(5,16,12,0.4)_55%,rgba(5,16,12,0.25)_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-espresso to-transparent" />
      <Reveal className="relative z-10 px-6 text-center">
        <Heading id="closing-heading" lines={closing.lines} tone="dark" className="drop-shadow-[0_2px_18px_rgba(0,0,0,0.4)]" size="clamp(2.4rem, 6vw, 4.8rem)" />
        <p className="mx-auto mt-5 max-w-md font-sans text-[0.95rem] font-light leading-relaxed text-ivory/90">{closing.sub}</p>
        <Pill href={waLink()} external tone="dark" className="mt-8 backdrop-blur-[2px]">
          {closing.cta}
        </Pill>
      </Reveal>
    </section>
  );
}
