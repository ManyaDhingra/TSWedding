import Image from "next/image";
import { Heart } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { SectionReveal } from "@/components/section-reveal";

export function OurStory({ storyImage }: { storyImage: string }) {
  return (
    <section id="story" className="royal-section royal-section--deep royal-section--ornate scroll-mt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="Beginning of Forever" title="Our Story" />
        <div className="grid items-center gap-12 md:grid-cols-2">
          <SectionReveal className="relative mx-auto w-full max-w-md">
            <div className="royal-panel relative aspect-[3/4] overflow-hidden rounded-3xl border border-gold/30 bg-navy shadow-2xl">
              {storyImage ? (
                <Image
                  src={storyImage}
                  alt="Tanya and Shubham"
                  fill
                  sizes="(min-width: 768px) 448px, 100vw"
                  className="object-cover object-center"
                  unoptimized
                />
              ) : (
                <div className="hero-ornament flex h-full items-center justify-center">
                  <span className="font-cinzel text-5xl text-gold/70">T &amp; S</span>
                </div>
              )}
            </div>
            <div className="absolute -bottom-5 -right-3 hidden rounded-2xl border border-gold/40 bg-navy p-4 shadow-xl sm:block">
              <p className="font-serif text-lg font-bold text-gold">
                15–16 Feb 2027
              </p>
              <p className="text-xs text-cream/70">The Sapphire Grand, Meerut</p>
            </div>
          </SectionReveal>
          <SectionReveal delay={0.1} className="space-y-6">
            <h3 className="font-display text-3xl font-medium text-lightgold sm:text-4xl">
              Two Hearts, One Sacred Journey
            </h3>
            <p className="text-sm leading-relaxed text-cream/80 sm:text-base">
              What started as a simple connection has grown into a lifelong
              promise of warmth, companionship, and endless joy. With the
              blessings of our elders and the grace of the divine, Tanya and
              Shubham are embarking on their holy union.
            </p>
            <p className="text-sm leading-relaxed text-cream/80 sm:text-base">
              We welcome you to be a part of our laughter, dances, and eternal
              vows as we step into this beautiful chapter together!
            </p>
            <div className="flex items-center gap-4 border-t border-gold/20 pt-5">
              <Heart aria-hidden="true" className="text-gold" size={20} />
              <span className="font-cinzel text-lg font-bold text-gold">
                TSgetsreal
              </span>
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  );
}
