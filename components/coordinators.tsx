import { PhoneCall, UserRound } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { SectionReveal } from "@/components/section-reveal";

const coordinators = [
  { name: "Kishan Dhingra", phone: "9411825935" },
  { name: "Vandana Dhingra", phone: "9358324977" },
];

export function Coordinators() {
  return (
    <section
      id="coordinators"
      className="royal-section royal-section--night royal-section--ornate scroll-mt-20 px-5 sm:px-8"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="Here to Help" title="Wedding Coordinators" />
        <div className="grid gap-5 md:grid-cols-2">
          {coordinators.map((coordinator, index) => (
            <SectionReveal key={coordinator.name} delay={index * 0.08}>
              <article className="royal-panel royal-card flex h-full flex-col items-center rounded-3xl border p-7 text-center sm:p-9">
                <UserRound
                  aria-hidden="true"
                  className="mb-4 text-gold"
                  size={28}
                />
                <h3 className="mb-5 font-display text-2xl font-semibold text-lightgold sm:text-3xl">
                  {coordinator.name}
                </h3>
                <a
                  href={`tel:${coordinator.phone}`}
                  aria-label={`Call ${coordinator.name} at ${coordinator.phone}`}
                  className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-3 text-sm tracking-wider text-cream/90 transition hover:border-gold hover:bg-gold/10 hover:text-gold"
                >
                  <PhoneCall size={16} aria-hidden="true" />
                  {coordinator.phone}
                </a>
              </article>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
