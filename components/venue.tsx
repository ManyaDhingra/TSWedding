import { MapPin, Navigation } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { SectionReveal } from "@/components/section-reveal";

export function Venue() {
  const directionsUrl =
    "https://www.google.com/maps/search/?api=1&query=The+Sapphire+Grand%2C+NH+58%2C+Meerut%2C+Uttar+Pradesh";

  return (
    <section id="venue" className="royal-section royal-section--deep scroll-mt-20 px-5 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="A Place to Gather" title="The Wedding Venue" />
        <SectionReveal>
          <div className="royal-panel relative overflow-hidden rounded-3xl border p-8 text-center shadow-2xl sm:p-12">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[1.35rem] border border-gold/10"
            />
            <MapPin className="mx-auto mb-4 text-gold" size={30} aria-hidden="true" />
            <p className="mb-2 font-cinzel text-[10px] uppercase tracking-[0.28em] text-gold">
              Join Us
            </p>
            <h3 className="mb-2 font-display text-4xl font-semibold text-gold-gradient sm:text-5xl">
              The Sapphire Grand
            </h3>
            <p className="mb-7 text-sm tracking-wide text-cream/75">
              NH 58, Meerut, Uttar Pradesh
            </p>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="royal-button inline-flex items-center gap-2 rounded-full bg-gold-gradient px-6 py-3 text-xs font-bold uppercase tracking-wider text-navy shadow-md"
            >
              <Navigation size={15} aria-hidden="true" />
              Get Directions on Google Maps
            </a>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
