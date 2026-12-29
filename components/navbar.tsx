"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  ["Home", "#hero"],
  ["Our Story", "#story"],
  ["Events", "#events"],
  ["Venue", "#venue"],
  ["Coordinators", "#coordinators"],
  ["Highlights", "#highlights"],
  ["Gallery", "#gallery"],
  ["Blessings", "#blessings"],
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#hero");

  useEffect(() => {
    const sections = links
      .map(([, href]) => document.querySelector<HTMLElement>(href))
      .filter((section): section is HTMLElement => section !== null);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      () => {
        const marker = window.innerHeight * 0.35;
        const activeSection = sections.find((section) => {
          const bounds = section.getBoundingClientRect();
          return bounds.top <= marker && bounds.bottom > marker;
        });
        if (activeSection) setActiveHref(`#${activeSection.id}`);
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="royal-navbar fixed inset-x-0 top-0 z-50 border-b border-gold/20 bg-navy/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <a
          href="#hero"
          onClick={() => setActiveHref("#hero")}
          className="font-cinzel text-[9px] font-semibold uppercase tracking-[0.12em] text-lightgold sm:text-[11px] sm:tracking-[0.18em]"
        >
          || Shri Ganeshay Namah ||
        </a>
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-7 text-[10px] font-medium uppercase tracking-[0.14em] text-cream/80 xl:flex"
        >
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              aria-current={activeHref === href ? "location" : undefined}
              className="navbar-link whitespace-nowrap transition-colors hover:text-lightgold"
            >
              {label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="rounded-lg border border-gold/30 p-2 text-gold transition hover:bg-gold/10 xl:hidden"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-gold/20 bg-midnight px-5 py-3 xl:hidden"
        >
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              aria-current={activeHref === href ? "location" : undefined}
              onClick={() => {
                setMenuOpen(false);
                setActiveHref(href);
              }}
              className="mobile-nav-link block rounded-lg px-3 py-2.5 text-xs uppercase tracking-[0.14em] text-cream/80 transition hover:bg-gold/10 hover:text-gold"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
