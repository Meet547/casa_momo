"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteCopy, SiteMediaSlot } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

gsap.registerPlugin(ScrollTrigger);

export function BeliefAndRevealSection({
  roundedReveal,
  copy = DEFAULT_SITE_COPY,
}: {
  roundedReveal?: SiteMediaSlot;
  croppedStrip?: SiteMediaSlot;
  copy?: SiteCopy;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const beliefRef = useRef<HTMLElement>(null);
  const revealWrapRef = useRef<HTMLDivElement>(null);
  const revealInnerImgRef = useRef<HTMLDivElement>(null);

  const featureUrl = roundedReveal?.url || "/media/boutique-1.png";
  const featureFocal = roundedReveal?.focal_point || "50% 55%";
  const featureCaption = roundedReveal?.caption || "Boutique N°1 · Living Room";

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Smooth canvas color transition #0E1201 -> #FFF0CA on entry
      if (wrapperRef.current) {
        gsap.fromTo(
          wrapperRef.current,
          { backgroundColor: "#0E1201" },
          {
            backgroundColor: "#FFF0CA",
            ease: "none",
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top 85%",
              end: "top 40%",
              scrub: true,
            },
          }
        );
      }

      if (beliefRef.current) {
        const words = beliefRef.current.querySelectorAll<HTMLElement>("[data-belief-word]");
        gsap.fromTo(
          words,
          { opacity: 0.15 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: {
              trigger: beliefRef.current,
              start: "top 80%",
              end: "center 35%",
              scrub: 0.4,
            },
          }
        );
      }

      // Dramatic Superellipse Portal Expansion (desktop full inset; gentler on mobile so labels never clip)
      if (revealWrapRef.current && revealInnerImgRef.current) {
        const isMobile = window.innerWidth < 768;
        gsap.fromTo(
          revealWrapRef.current,
          {
            clipPath: isMobile
              ? "inset(4% 6% 4% 6% round 36px)"
              : "inset(10% 24% 10% 24% round 160px)",
            scale: isMobile ? 0.94 : 0.85,
          },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: revealWrapRef.current,
              start: "top 90%",
              end: "center 40%",
              scrub: 0.45,
            },
          }
        );

        gsap.fromTo(
          revealInnerImgRef.current,
          { yPercent: -15 },
          {
            yPercent: 15,
            ease: "none",
            scrollTrigger: {
              trigger: revealWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} className="surface-cream bg-[#FFF0CA] text-[#0E1201]">
      {/* Section 8: Belief Statement */}
      <section ref={beliefRef} className="py-28 md:py-48 px-5 md:px-12">
        <div className="mx-auto max-w-[1440px] space-y-12 md:space-y-16">
          <h2 className="text-[clamp(40px,7.8125vw,112.5px)] font-normal leading-[0.95] tracking-[-0.024em] text-[#0E1201]">
            {copy.belief_line_1.split(" ").map((word, index) => (
              <span
                key={index}
                data-belief-word
                className="inline-block mr-[0.25em] will-change-[opacity]"
                style={{ opacity: 0.15 }}
              >
                {word}
              </span>
            ))}
          </h2>

          <p className="md:text-right text-[clamp(40px,7.8125vw,112.5px)] font-normal leading-[0.95] tracking-[-0.024em] text-[#0E1201] md:pl-[12%]">
            {copy.belief_line_2.split(" ").map((word, index) => (
              <span
                key={index}
                data-belief-word
                className="inline-block mr-[0.25em] will-change-[opacity]"
                style={{ opacity: 0.15 }}
              >
                {word}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* Section 9: Rounded Superellipse Interior Reveal */}
      <section className="pb-20 md:pb-32 overflow-hidden">
        <div
          ref={revealWrapRef}
          className="relative h-[62svh] md:h-[900px] w-full overflow-hidden bg-[#1a1f05] will-change-[clip-path,transform]"
        >
          <div
            ref={revealInnerImgRef}
            className="absolute inset-x-0 -top-[15%] h-[130%] will-change-transform"
          >
            <Image
              src={featureUrl}
              alt={featureCaption}
              fill
              sizes="100vw"
              unoptimized={featureUrl.startsWith("/uploads/")}
              className="object-cover"
              style={{ objectPosition: featureFocal }}
            />
          </div>

          <div className="absolute bottom-5 right-5 md:bottom-12 md:right-12 z-10 flex items-center gap-2">
            <span className="rounded-[2px] bg-[#0E1201]/55 backdrop-blur-md px-3 py-1.5 text-[13px] md:text-[15px] leading-none text-[#FFF0CA]">
              {featureCaption.split("·")[0]?.trim() || "Boutique N°1"}
            </span>
            <span className="rounded-[2px] bg-[#0E1201]/55 backdrop-blur-md px-3 py-1.5 text-[13px] md:text-[15px] leading-none text-[#FFF0CA]">
              {featureCaption.split("·")[1]?.trim() || "Living Room"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
