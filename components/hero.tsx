"use client";

import type { PointerEvent } from "react";
import { ArrowDown, Download } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Countdown } from "@/components/countdown";
import { RoyalAtmosphere } from "@/components/royal-atmosphere";
import { RoyalCorner } from "@/components/royal-ornaments";

export function Hero({ heroImage }: { heroImage: string }) {
  const reduceMotion = useReducedMotion();

  function moveParallax(event: PointerEvent<HTMLElement>) {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty("--parallax-x", `${x * 12}px`);
    event.currentTarget.style.setProperty("--parallax-y", `${y * 9}px`);
    event.currentTarget.style.setProperty("--parallax-reverse-x", `${x * -7}px`);
    event.currentTarget.style.setProperty("--parallax-reverse-y", `${y * -5}px`);
  }

  function resetParallax(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty("--parallax-x", "0px");
    event.currentTarget.style.setProperty("--parallax-y", "0px");
    event.currentTarget.style.setProperty("--parallax-reverse-x", "0px");
    event.currentTarget.style.setProperty("--parallax-reverse-y", "0px");
  }

  const reveal = (delay: number, y = 16) => ({
    initial: reduceMotion ? false : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: reduceMotion
      ? { duration: 0.01 }
      : { duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  });

  return (
    <section
      id="hero"
      className="hero-stage relative flex min-h-[100svh] scroll-mt-20 items-center justify-center overflow-hidden px-5 pb-24 pt-24 sm:px-8 sm:pb-20"
      onPointerMove={moveParallax}
      onPointerLeave={resetParallax}
    >
      {heroImage ? (
        <div
          className="hero-photo absolute inset-0"
          style={{ backgroundImage: `url("${heroImage}")` }}
          aria-hidden="true"
        />
      ) : (
        <div className="hero-ornament absolute inset-0" aria-hidden="true" />
      )}
      <div className="hero-nightfall absolute inset-0" aria-hidden="true" />
      <div className="hero-light-field absolute inset-0" aria-hidden="true" />
      <RoyalAtmosphere />

      <div className="hero-frame" aria-hidden="true">
        <span className="hero-frame__inner" />
        <RoyalCorner className="hero-corner hero-corner--tl" />
        <RoyalCorner className="hero-corner hero-corner--tr" />
        <RoyalCorner className="hero-corner hero-corner--bl" />
        <RoyalCorner className="hero-corner hero-corner--br" />
      </div>

      <div className="hero-content relative z-10 mx-auto w-full max-w-7xl text-center">
        <motion.p
          {...reveal(0.55, 8)}
          className="hero-eyebrow mb-5 font-cinzel text-[10px] font-bold uppercase tracking-[0.42em] text-lightgold sm:text-xs sm:tracking-[0.58em]"
        >
          || Radha Soami ||
        </motion.p>

        <h1
          aria-label="Tanya and Shubham"
          className="hero-names name-light-sweep mx-auto mb-4"
        >
          <motion.span {...reveal(1.08, 18)}>TANYA</motion.span>
          <motion.span {...reveal(1.3, 10)} className="hero-ampersand" aria-hidden="true">
            &amp;
          </motion.span>
          <motion.span {...reveal(1.5, 18)}>SHUBHAM</motion.span>
        </h1>

        <motion.p
          {...reveal(1.95, 12)}
          className="mx-auto mb-5 max-w-2xl font-display text-base font-medium italic leading-relaxed text-cream/90 sm:text-xl"
        >
          As two hearts come together to begin a journey of togetherness, we
          seek your presence and blessings to make this special occasion even
          more memorable.
        </motion.p>

        <motion.p
          {...reveal(2.35, 8)}
          className="mb-8 font-cinzel text-[10px] font-semibold uppercase tracking-[0.48em] text-gold sm:mb-10 sm:text-xs"
        >
          TSgetsreal
        </motion.p>

        <motion.div {...reveal(2.55, 12)}>
          <Countdown />
        </motion.div>

        <motion.p
          {...reveal(2.75, 8)}
          className="mb-7 font-display text-sm tracking-[0.12em] text-cream/80 sm:text-base"
        >
          15–16 February 2027 <span className="mx-2 text-gold">✦</span> The
          Sapphire Grand, Meerut
        </motion.p>

        <motion.div
          {...reveal(2.95, 10)}
          className="flex flex-wrap justify-center gap-3"
        >
          <a
            href="#events"
            className="royal-button inline-flex items-center gap-2 rounded-full bg-gold-gradient px-6 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-navy shadow-lg sm:px-7 sm:text-xs"
          >
            View Schedule <ArrowDown size={15} />
          </a>
          <a
            href="#blessings"
            className="royal-button--outline inline-flex items-center gap-2 rounded-full px-6 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gold sm:px-7 sm:text-xs"
          >
            Send Blessings
          </a>
          <a
            href="/Shaadi%20and%20all%20events%20Schedule.pdf"
            download="Shaadi and all events Schedule.pdf"
            className="royal-button--quiet inline-flex items-center gap-2 rounded-full px-6 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-cream/80 sm:px-7 sm:text-xs"
          >
            <Download size={15} aria-hidden="true" />
            Download Schedule PDF
          </a>
        </motion.div>
      </div>

      <motion.a
        href="#story"
        aria-label="Scroll to explore the wedding invitation"
        className="hero-scroll-cue absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.3em] text-lightgold/80 sm:bottom-7"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={reduceMotion ? { duration: 0.01 } : { duration: 1, delay: 3.5 }}
      >
        <span>Scroll to explore</span>
        <motion.span
          animate={reduceMotion ? undefined : { y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown size={15} aria-hidden="true" />
        </motion.span>
      </motion.a>
    </section>
  );
}
