"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WaveButton } from "@/components/ui/WaveButton";
import { SiteCopy, SiteMediaSlot } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

gsap.registerPlugin(ScrollTrigger);

export function LocationIntroSection({
  media,
  surface = "cream",
  copy = DEFAULT_SITE_COPY,
}: {
  media?: SiteMediaSlot;
  surface?: "cream" | "dark";
  copy?: SiteCopy;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  const src = media?.url || "/media/location-facade.png";
  const focalPoint = media?.focal_point || "50% 45%";
  const isCream = surface === "cream";

  useEffect(() => {
    if (!sectionRef.current || !imgRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imgRef.current,
        { yPercent: -8 },
        {
          yPercent: 8,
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
    <section
      ref={sectionRef}
      className={`${
        isCream
          ? "surface-cream bg-[#FFF0CA] text-[#0E1201]"
          : "bg-[#0E1201] text-[#FFF0CA]"
      } py-20 md:py-36 px-5 md:px-12`}
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5 md:col-start-1 space-y-6">
          <h2 className="text-[clamp(44px,9.375vw,135px)] font-normal leading-[0.95] tracking-[-0.02em]">
            {copy.locations_heading}
          </h2>
          <p
            className={`text-[16px] md:text-[18px] leading-[1.5] max-w-md ${
              isCream ? "text-[#0E1201]/75" : "text-[#FFF0CA]/75"
            }`}
          >
            {copy.locations_body}
          </p>
          <div className="pt-2">
            <WaveButton
              href="/book"
              label="Book Now"
              variant="primary"
              size="lg"
              showArrow
            />
          </div>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[160px] md:rounded-t-[260px] rounded-b-[2px] bg-[#1a1f05]">
            <div
              ref={imgRef}
              className="absolute inset-x-0 -top-[8%] h-[116%] will-change-transform"
            >
              <Image
                src={src}
                alt="Historic Mumbai heritage building facade"
                fill
                sizes="(max-width: 768px) 100vw, 48vw"
                unoptimized={src.startsWith("/uploads/")}
                className="object-cover"
                style={{ objectPosition: focalPoint }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
