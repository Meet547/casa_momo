"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Room } from "@/types/hotel";
import { ApartmentCard } from "@/components/apartments/ApartmentCard";
import { WaveButton } from "@/components/ui/WaveButton";

gsap.registerPlugin(ScrollTrigger);

export function StaggeredApartmentGrid({
  rooms,
  showSectionHeader = true,
}: {
  rooms: Room[];
  showSectionHeader?: boolean;
}) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-room-card]"));

    const ctx = gsap.context(() => {
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.05) {
          gsap.set(card, { opacity: 1, y: 0 });
          return;
        }
        gsap.fromTo(
          card,
          { opacity: 0.25, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 96%",
              onEnter: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.65 }),
              onEnterBack: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.45 }),
            },
          }
        );
      });
      ScrollTrigger.refresh();
    }, gridRef);

    return () => ctx.revert();
  }, [rooms.length]);

  return (
    <section className="bg-[#0E1201] py-20 md:py-32 px-5 md:px-12">
      <div className="mx-auto max-w-[1440px]">
        {showSectionHeader && (
          <div className="mb-12 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4">
            <h2 className="text-[36px] md:text-[72px] font-normal leading-[1.0] tracking-[-0.025em] text-[#FFF0CA]">
              Apartments
            </h2>
            <WaveButton
              href="/apartments"
              label="All Apartments"
              variant="outline"
              size="md"
              showArrow
            />
          </div>
        )}

        {/* 2-Column Staggered Layout Matching Reference (Left tall 666:708, Right offset 666:486) */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-y-14 md:grid-cols-2 md:gap-x-3 md:gap-y-24"
        >
          {rooms.map((room, index) => {
            const isRightCol = index % 2 === 1;
            return (
              <div
                key={room.slug}
                data-room-card
                className={isRightCol ? "md:mt-20" : ""}
              >
                <ApartmentCard
                  room={room}
                  priority={index < 2}
                  aspectClass={
                    isRightCol ? "aspect-[666/486]" : "aspect-[666/708]"
                  }
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
