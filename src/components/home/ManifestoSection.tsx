"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { SiteCopy } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

gsap.registerPlugin(ScrollTrigger);

export function ManifestoSection({
  copy = DEFAULT_SITE_COPY,
}: {
  copy?: SiteCopy;
}) {
  const containerRef = useRef<HTMLElement>(null);
  const wordsOne = copy.manifesto_line_1.split(" ");
  const wordsTwo = copy.manifesto_line_2.split(" ");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const wordNodes = el.querySelectorAll<HTMLElement>("[data-manifesto-word]");
    if (prefersReduced) {
      wordNodes.forEach((node) => {
        node.style.opacity = "1";
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordNodes,
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            end: "center 35%",
            scrub: 0.4,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="bg-[#0E1201] py-28 md:py-48 px-5 md:px-12"
    >
      <div className="mx-auto max-w-[1440px] space-y-12 md:space-y-16">
        <h2 className="text-[clamp(40px,7.8125vw,112.5px)] font-normal leading-[0.95] tracking-[-0.024em] text-[#FFF0CA]">
          {wordsOne.map((word, index) => (
            <span
              key={index}
              data-manifesto-word
              className="inline-block mr-[0.25em] will-change-[opacity]"
              style={{ opacity: 0.15 }}
            >
              {word}
            </span>
          ))}
        </h2>

        <p className="md:text-right text-[clamp(40px,7.8125vw,112.5px)] font-normal leading-[0.95] tracking-[-0.024em] text-[#FFF0CA] md:pl-[12%]">
          {wordsTwo.map((word, index) => (
            <span
              key={index}
              data-manifesto-word
              className="inline-block mr-[0.25em] will-change-[opacity]"
              style={{ opacity: 0.15 }}
            >
              {word}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
