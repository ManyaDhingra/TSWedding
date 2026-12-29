import { Heart } from "lucide-react";
import { RoyalAtmosphere } from "@/components/royal-atmosphere";
import { GoldDivider, RoyalMandala } from "@/components/royal-ornaments";

const footerLinks = [
  ["Our Story", "#story"],
  ["Events", "#events"],
  ["Venue", "#venue"],
  ["Highlights", "#highlights"],
  ["Gallery", "#gallery"],
  ["Blessings", "#blessings"],
] as const;

export function Footer() {
  return (
    <footer className="royal-footer royal-section royal-section--deep relative overflow-hidden border-t border-gold/20 text-center text-cream">
      <RoyalAtmosphere variant="footer" />
      <RoyalMandala className="footer-mandala absolute h-72 w-72" />
      <div className="relative z-10 mx-auto max-w-4xl px-5">
        <p className="mb-3 font-display text-4xl font-semibold text-gold-gradient sm:text-5xl">
          Tanya &amp; Shubham
        </p>
        <p className="mb-5 font-cinzel text-[10px] uppercase tracking-[0.42em] text-lightgold">
          TSgetsreal
        </p>
        <GoldDivider className="mx-auto mb-5" />
        <p className="text-xs tracking-[0.16em] text-cream/70">|| Radha Soami ||</p>
        <p className="mt-6 font-display text-lg italic text-cream/80">
          With love, Tanya &amp; Shubham
        </p>
        <nav aria-label="Footer navigation" className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3">
          {footerLinks.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="footer-nav-link text-[10px] uppercase tracking-[0.15em] text-cream/55"
            >
              {label}
            </a>
          ))}
        </nav>
        <p className="mt-5 flex items-center justify-center gap-1 text-[10px] text-cream/45">
          Made with <Heart size={11} className="text-gold" aria-label="love" />{" "}
          for the celebration
        </p>
      </div>
    </footer>
  );
}
