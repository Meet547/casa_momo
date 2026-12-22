"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteMediaSlot } from "@/types/hotel";

gsap.registerPlugin(ScrollTrigger);

export function FullWidthInteriorSection({ media }: { media?: SiteMediaSlot }) {
  const sectionRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  const src = media?.url || "/media/rounded-feature.png";
  const focalPoint = media?.focal_point || "50% 50%";
  const caption = media?.caption || "Boutique N°3 · Living Room";

  useEffect(() => {
    if (!sectionRef.current || !imgRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imgRef.current,
        { yPercent: -15 },
        {
          yPercent: 15,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="bg-[#0E1201] pb-20 md:pb-32">
      <div className="relative h-[62svh] md:h-[900px] w-full overflow-hidden bg-[#1a1f05]">
        <div
          ref={imgRef}
          className="absolute inset-x-0 -top-[15%] h-[130%] will-change-transform"
        >
          <Image
            src={src}
            alt={caption}
            fill
            sizes="100vw"
            unoptimized={src.startsWith("/uploads/")}
            className="object-cover"
            style={{ objectPosition: focalPoint }}
          />
        </div>

        {/* Bottom-Right Frosted Glass Labels Matching Reference */}
        <div className="absolute bottom-5 right-5 md:bottom-12 md:right-12 z-10 flex items-center gap-2">
          <span className="rounded-[2px] bg-[#0E1201]/55 backdrop-blur-md px-3 py-1.5 text-[13px] md:text-[15px] leading-none text-[#FFF0CA]">
            {caption.split("·")[0]?.trim() || "Boutique N°3"}
          </span>
          <span className="rounded-[2px] bg-[#0E1201]/55 backdrop-blur-md px-3 py-1.5 text-[13px] md:text-[15px] leading-none text-[#FFF0CA]">
            {caption.split("·")[1]?.trim() || "Living Room"}
          </span>
        </div>
      </div>
    </section>
  );
}
