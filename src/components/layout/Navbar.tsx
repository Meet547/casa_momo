"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { RollLink } from "@/components/ui/RollLink";
import { WaveButton } from "@/components/ui/WaveButton";

interface NavbarProps {
  ctaLabel?: string;
  ctaHref?: string;
  transparentOverHero?: boolean;
}

export function Navbar({
  ctaLabel = "Book Now",
  ctaHref = "/book",
  transparentOverHero = false,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [overLight, setOverLight] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      const creamSections = document.querySelectorAll<HTMLElement>(".surface-cream");
      let isLight = false;
      creamSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 52 && rect.bottom >= 24) {
          isLight = true;
        }
      });
      setOverLight(isLight);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showSolidBg = !transparentOverHero || scrolled || mobileMenuOpen;
  const useDarkInk = overLight && !mobileMenuOpen;

  const headerBgClass = !showSolidBg
    ? "bg-transparent"
    : useDarkInk
    ? "bg-[#FFF0CA]/90 backdrop-blur-md border-b border-[#0E1201]/10"
    : "bg-[#0E1201]/90 backdrop-blur-md border-b border-[#FFF0CA]/10";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${headerBgClass}`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-4 md:px-12 md:py-6">
        <Link
          href="/"
          className={`whitespace-nowrap font-display text-[22px] md:text-[26px] tracking-[0.02em] transition-colors duration-300 hover:opacity-80 ${
            useDarkInk ? "text-[#0E1201]" : "text-[#FFF0CA]"
          } ${
            transparentOverHero && !scrolled
              ? "md:opacity-0 md:pointer-events-none"
              : "opacity-100"
          }`}
        >
          AURA NEST
        </Link>

        <nav
          aria-label="Primary"
          className={`flex items-center gap-2 md:gap-2.5 text-[15px] md:text-[17px] transition-colors duration-300 ${
            useDarkInk ? "text-[#0E1201]" : "text-[#FFF0CA]"
          }`}
        >
          {/* Frosted Glass Nav Pill Matching Reference */}
          <div
            className={`hidden md:flex items-center gap-6 rounded-[2px] backdrop-blur-md px-4 py-[7px] min-h-[36px] transition-colors duration-300 ${
              useDarkInk ? "bg-[#0E1201]/[0.08]" : "bg-[#FFF0CA]/[0.07]"
            }`}
          >
            <RollLink href="/apartments" label="Apartments" />
            <RollLink href="/about" label="About" />
            <RollLink href="/contact" label="Contact" />
          </div>

          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`inline-flex md:hidden h-9 w-9 items-center justify-center rounded-[2px] backdrop-blur-md border transition-colors duration-300 cursor-pointer ${
              useDarkInk
                ? "bg-[#0E1201]/[0.08] border-[#0E1201]/25 text-[#0E1201]"
                : "bg-[#FFF0CA]/[0.08] border-[#FFF0CA]/20 text-[#FFF0CA]"
            }`}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <WaveButton
            href={ctaHref}
            label={ctaLabel}
            variant={useDarkInk ? "primary" : "light"}
            size="sm"
            showArrow
            className="whitespace-nowrap shrink-0"
          />
        </nav>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[#FFF0CA]/15 bg-[#0E1201]/95 backdrop-blur-lg px-5 py-6 space-y-4"
        >
          <ul className="space-y-3 text-[22px] text-[#FFF0CA]">
            <li>
              <Link
                href="/apartments"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5"
              >
                Apartments
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5"
              >
                About
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5"
              >
                Contact
              </Link>
            </li>
            <li>
              <Link
                href="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-[#BC6F45]"
              >
                Book Your Stay ↗
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
