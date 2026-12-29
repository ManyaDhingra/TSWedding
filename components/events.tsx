import {
  CalendarDays,
  Clock3,
  Flower2,
  Gem,
  MapPin,
  Music2,
  Shirt,
  Sun,
} from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { SectionReveal } from "@/components/section-reveal";
import { GoldDivider } from "@/components/royal-ornaments";

const ceremonies = [
  {
    title: "Haldi Carnival",
    date: "15 February 2027",
    time: "11:00 AM",
    venue: "The Sapphire Grand",
    dressCode: "Shades of Pink",
    tagline: "A Day of Petals, Prettiness & Pre-Wedding Magic",
    description:
      "With hearts full of joy and families by our side, we invite you to celebrate the Haldi Carnival of Tanya.",
    icon: Flower2,
  },
  {
    title: "Blingy Blitz",
    date: "15 February 2027",
    time: "6:00 PM onwards",
    venue: "The Sapphire Grand",
    dressCode: "Black & Glam",
    tagline: "An Evening of Rhythm, Revelry & Royalty",
    description: "An evening of music, dance and celebration.",
    icon: Music2,
  },
  {
    title: "Chooda & Ghadoli",
    date: "16 February 2027",
    time: "10:00 AM",
    venue: "The Sapphire Grand",
    dressCode: "Shades of Yellow",
    description:
      "An auspicious day of rituals, love, laughter and blessings, making memories that will last a lifetime.",
    additionalLine: "Wear a little sunshine and celebrate with us!",
    icon: Sun,
  },
  {
    title: "Wedding",
    date: "16 February 2027",
    time: "7:00 PM onwards",
    venue: "The Sapphire Grand",
    couple: "Tanya & Shubham",
    introductoryText:
      "Together with our families, we request your company at the wedding of Tanya & Shubham.",
    icon: Gem,
  },
] as const;

export function Events() {
  return (
    <section id="events" className="royal-section royal-section--night royal-section--ornate scroll-mt-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="Celebration Lineup" title="Wedding Ceremonies" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {ceremonies.map((event, index) => {
            const Icon = event.icon;
            return (
              <SectionReveal key={event.title} delay={index * 0.06}>
                <article
                  className="royal-panel royal-card relative h-full overflow-hidden rounded-3xl border p-6"
                >
                  <span
                    aria-hidden="true"
                    className="event-card-glint absolute inset-x-8 top-0 h-px"
                  />
                  {"dressCode" in event && (
                    <span
                      className="absolute right-0 top-0 rounded-bl-xl border-b border-l border-gold/25 bg-gold/10 px-4 py-1 text-[9px] font-semibold uppercase tracking-[0.13em] text-lightgold"
                    >
                      {event.dressCode}
                    </span>
                  )}
                  <div
                    className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/25 bg-gold/10 text-gold"
                  >
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 font-display text-2xl font-semibold text-lightgold">
                    {event.title}
                  </h3>
                  {"tagline" in event && (
                    <p className="mb-3 font-display text-lg italic leading-snug text-gold">
                      {event.tagline}
                    </p>
                  )}
                  {"couple" in event && (
                    <p className="mb-2 font-cinzel text-xs font-semibold tracking-wider text-gold">
                      {event.couple}
                    </p>
                  )}
                  <p className="mb-4 text-[13px] leading-relaxed text-cream/75">
                    {"introductoryText" in event
                      ? event.introductoryText
                      : event.description}
                  </p>
                  {"additionalLine" in event && (
                    <p className="mb-4 font-display text-lg italic text-lightgold">
                      {event.additionalLine}
                    </p>
                  )}
                  <dl className="space-y-2 border-t border-gold/20 pt-4 text-xs">
                    <div className="flex items-start gap-2">
                      <CalendarDays
                        size={14}
                        className="mt-0.5 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                      <dt className="sr-only">Date</dt>
                      <dd className="text-cream/85">{event.date}</dd>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock3
                        size={14}
                        className="mt-0.5 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                      <dt className="sr-only">Time</dt>
                      <dd className="font-display text-base text-lightgold">{event.time}</dd>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin
                        size={14}
                        className="mt-0.5 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                      <dt className="sr-only">Venue</dt>
                      <dd className="text-cream/85">{event.venue}</dd>
                    </div>
                    {"dressCode" in event && (
                      <div className="flex items-start gap-2">
                        <Shirt
                          size={14}
                          className="mt-0.5 shrink-0 text-gold"
                          aria-hidden="true"
                        />
                        <dt className="sr-only">Dress code</dt>
                        <dd className="text-cream/85">
                          Dress Code: {event.dressCode}
                        </dd>
                      </div>
                    )}
                  </dl>
                </article>
              </SectionReveal>
            );
          })}
        </div>
        <SectionReveal className="mt-14">
          <div className="royal-panel mx-auto max-w-4xl rounded-3xl border p-6 sm:p-9">
            <h3 className="text-center font-display text-3xl font-semibold text-gold-gradient sm:text-4xl">
              Event-wise Schedule
            </h3>
            <GoldDivider className="mx-auto my-5" />
            <div className="divide-y divide-gold/15">
              {ceremonies.map((event) => (
                <div
                  key={`schedule-${event.title}`}
                  className="grid gap-2 py-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-5"
                >
                  <div>
                    <p className="font-display text-xl font-semibold text-lightgold">
                      {event.title}
                    </p>
                    <p className="text-xs text-cream/60">{event.venue}</p>
                  </div>
                  <p className="font-cinzel text-[11px] uppercase tracking-wider text-gold">
                    {event.date}
                  </p>
                  <p className="text-sm text-cream/85 sm:text-right">{event.time}</p>
                </div>
              ))}
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
