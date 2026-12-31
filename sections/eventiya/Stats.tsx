import Reveal from "@/components/Reveal";
import { stats } from "@/config/eventiya";
import { BlushWash } from "./ui";

export default function Stats() {
  return (
    <section aria-label="At a glance" className="relative bg-white py-14 md:py-20">
      <BlushWash />
      <Reveal className="relative mx-auto grid max-w-shell grid-cols-2 gap-y-10 px-6 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <p className="font-display text-[2.6rem] font-medium leading-none text-espresso md:text-[3.2rem]">
              {s.value}
              {s.suffix && <span className="ml-0.5 align-top text-[0.55em] text-saffron">{s.suffix}</span>}
            </p>
            <p className="mt-2 font-sans text-[0.82rem] font-light text-espresso/80 md:text-sm">{s.label}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
