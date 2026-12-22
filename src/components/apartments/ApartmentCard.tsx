"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Room } from "@/types/hotel";

gsap.registerPlugin(ScrollTrigger);

interface ApartmentCardProps {
  room: Room;
  aspectClass?: string;
  priority?: boolean;
}

export function ApartmentCard({
  room,
  aspectClass = "aspect-[666/708]",
  priority = false,
}: ApartmentCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const titleWordsRef = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    if (!cardRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // 116% inner vertical scroll parallax (-8% -> +8%)
      if (parallaxRef.current) {
        gsap.fromTo(
          parallaxRef.current,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: cardRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      // Masked word reveal on desktop; keep crisp and immediately visible on mobile
      if (titleWordsRef.current) {
        const words = titleWordsRef.current.querySelectorAll("[data-title-word]");
        const rect = cardRef.current!.getBoundingClientRect();
        if (window.innerWidth < 768 || rect.top < window.innerHeight * 0.95) {
          gsap.set(words, { y: 0, rotate: 0, opacity: 1 });
        } else {
          gsap.fromTo(
            words,
            { y: 36, rotate: 5, opacity: 0.2 },
            {
              y: 0,
              rotate: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.05,
              ease: "power3.out",
              scrollTrigger: {
                trigger: titleWordsRef.current,
                start: "top 98%",
                once: true,
              },
            }
          );
        }
      }
    }, cardRef);

    return () => ctx.revert();
  }, []);

  return (
    <article ref={cardRef} className="group relative">
      <Link
        href={`/apartments/${room.slug}`}
        className="block focus-visible:outline-none"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setCursor({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            active: true,
          });
        }}
        onMouseLeave={() => setCursor((prev) => ({ ...prev, active: false }))}
      >
        <div
          className={`relative w-full overflow-hidden rounded-[2px] bg-[#191e04] ${aspectClass}`}
        >
          <div
            ref={parallaxRef}
            className="absolute inset-x-0 -top-[8%] h-[116%] transform-gpu will-change-transform"
          >
            <Image
              src={room.cover_image_url}
              alt={`${room.name} interior in ${room.location_label}`}
              fill
              priority={priority}
              loading={priority ? "eager" : "lazy"}
              sizes="(max-width: 768px) 100vw, 48vw"
              unoptimized={room.cover_image_url.startsWith("/uploads/")}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              style={{ objectPosition: room.cover_focal_point || "50% 50%" }}
            />
          </div>

          {/* Floating Cursor Pill ("Apartment Details ↗") */}
          <div
            aria-hidden="true"
            className={`pointer-events-none hidden md:flex absolute z-20 -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-[2px] bg-[#FFF0CA] px-3 py-1.5 text-[13px] text-[#0E1201] shadow-lg transition-opacity duration-200 ${
              cursor.active ? "opacity-100" : "opacity-0"
            }`}
            style={{ left: cursor.x, top: cursor.y }}
          >
            <span>Apartment Details</span>
            <span>↗</span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <div ref={titleWordsRef} className="overflow-hidden">
            <h3 className="text-[20px] md:text-[21.6px] font-normal leading-[1.1] text-[#FFF0CA]">
              {room.name.split(" ").map((word, idx) => (
                <span key={idx} className="inline-block overflow-hidden mr-[0.26em]">
                  <span
                    data-title-word
                    className="inline-block origin-bottom-left will-change-transform"
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h3>
          </div>

          {/* Spec Pills Matching Reference */}
          <div className="flex flex-wrap items-center gap-1.5 text-[13px] leading-none text-[#FFF0CA]/85">
            <span className="rounded-[2px] bg-[#FFF0CA]/[0.07] px-2.5 py-1.5">
              {room.area_sqm} m²
            </span>
            <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#FFF0CA]/[0.07] px-2.5 py-1.5">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <circle cx="6" cy="3.5" r="2" stroke="currentColor" strokeWidth="1.1" />
                <path
                  d="M2.2 10.5c.4-2 1.8-3 3.8-3s3.4 1 3.8 3"
                  stroke="currentColor"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                />
              </svg>
              <span>{room.max_guests}</span>
            </span>
            {room.has_parking && (
              <span className="rounded-[2px] bg-[#FFF0CA]/[0.07] px-2.5 py-1.5">
                Free Parking
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
