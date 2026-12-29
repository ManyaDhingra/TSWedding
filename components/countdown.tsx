"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GoldDivider } from "@/components/royal-ornaments";

type TimeLeft = { days: number; hours: number; minutes: number; seconds: number };

function getTimeLeft(): TimeLeft | null {
  const difference =
    new Date("2027-02-16T00:00:00+05:30").getTime() - Date.now();
  if (difference <= 0) return null;

  return {
    days: Math.floor(difference / 86_400_000),
    hours: Math.floor((difference % 86_400_000) / 3_600_000),
    minutes: Math.floor((difference % 3_600_000) / 60_000),
    seconds: Math.floor((difference % 60_000) / 1_000),
  };
}

export function Countdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const update = () => setTimeLeft(getTimeLeft());
    update();
    setHydrated(true);
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (hydrated && timeLeft === null) {
    return (
      <div
        aria-live="polite"
        className="countdown-panel royal-panel mb-10 rounded-3xl border px-5 py-7 text-center font-display text-xl text-gold shadow-2xl backdrop-blur-sm sm:text-2xl"
      >
        The Royal Celebrations Have Begun!
        <GoldDivider className="mx-auto mt-4" />
      </div>
    );
  }

  const values = [
    ["Days", timeLeft?.days],
    ["Hours", timeLeft?.hours],
    ["Minutes", timeLeft?.minutes],
    ["Seconds", timeLeft?.seconds],
  ] as const;

  return (
    <div
      aria-label="Countdown to the wedding"
      aria-live="off"
      className="countdown-panel royal-panel mb-10 grid grid-cols-4 gap-2 rounded-3xl border p-4 shadow-2xl backdrop-blur-sm sm:gap-3 sm:p-6"
    >
      {values.map(([label, value]) => {
        const displayValue = value === undefined ? "--" : String(value).padStart(2, "0");

        return (
          <div key={label} className="countdown-unit text-center">
            <span className="block font-display text-2xl font-semibold text-gold-gradient sm:text-4xl">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={displayValue}
                  initial={reduceMotion ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
                  transition={reduceMotion ? { duration: 0.01 } : { duration: 0.22 }}
                  className="inline-block"
                >
                  {displayValue}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="font-cinzel text-[8px] uppercase tracking-[0.12em] text-cream/60 sm:text-[9px]">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
