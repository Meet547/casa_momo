"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteCopy, SiteMediaSlot } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

gsap.registerPlugin(ScrollTrigger);

// Asymmetric radial depth coordinates & depth multipliers for interactive mouse parallax
const CUTOUT_SPECS = [
  { startX: -14, startY: -10, endX: -48, endY: -38, rot: -8, depth: 1.4, studioDarkBg: true },
  { startX: 15, startY: -12, endX: 46, endY: -34, rot: 7, depth: 1.1, studioDarkBg: false },
  { startX: -16, startY: 12, endX: -50, endY: 28, rot: -6, depth: 1.5, studioDarkBg: true },
  { startX: 15, startY: 12, endX: 48, endY: 32, rot: 8, depth: 1.2, studioDarkBg: false },
  { startX: -3, startY: -16, endX: -14, endY: -44, rot: 4, depth: 0.9, studioDarkBg: false },
  { startX: 5, startY: 16, endX: 16, endY: 42, rot: -5, depth: 1.0, studioDarkBg: false },
];

const FALLBACK_CUTOUTS = [
  { id: "cutout-1", url: "/media/cutouts/cognac-chair.jpg", caption: "Cognac Lounge Chair" },
  { id: "cutout-2", url: "/media/cutouts/travertine-vase.jpg", caption: "Travertine & Vase" },
  { id: "cutout-3", url: "/media/cutouts/bauhaus-table.jpg", caption: "Bauhaus Side Table" },
  { id: "cutout-4", url: "/media/cutouts/paper-lamp.jpg", caption: "Paper Floor Lamp" },
  { id: "cutout-5", url: "/media/cutouts/terracotta-vessels.jpg", caption: "Terracotta Vessels" },
  { id: "cutout-6", url: "/media/cutouts/brass-key.jpg", caption: "Brass Key & Stone" },
];

export function TunnelParallaxSection({
  media,
  copy = DEFAULT_SITE_COPY,
}: {
  media?: SiteMediaSlot;
  copy?: SiteCopy;
}) {
  const outerRef = useRef<HTMLElement>(null);
  const archRef = useRef<SVGSVGElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [activeCaption, setActiveCaption] = useState<string | null>(null);

  const items =
    media?.items?.length &&
    !media.items[0].url.endsWith(".svg")
      ? media.items
      : FALLBACK_CUTOUTS;

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const nodes = outer.querySelectorAll<HTMLElement>("[data-tunnel-item]");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: outer,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.75,
        },
      });

      if (archRef.current) {
        tl.fromTo(
          archRef.current,
          { scale: 0.78, opacity: 0.32 },
          { scale: 1.55, opacity: 0.92, ease: "none" },
          0
        );
      }

      if (glowRef.current) {
        tl.fromTo(
          glowRef.current,
          { scale: 0.6, opacity: 0.45 },
          { scale: 1.35, opacity: 0.95, ease: "none" },
          0
        );
      }

      if (textRef.current) {
        tl.fromTo(
          textRef.current,
          { scale: 0.9, opacity: 0.85 },
          { scale: 1.06, opacity: 1, ease: "none" },
          0
        );
      }

      nodes.forEach((node, idx) => {
        const t = CUTOUT_SPECS[idx % CUTOUT_SPECS.length];
        tl.fromTo(
          node,
          {
            xPercent: t.startX * 3.0,
            yPercent: t.startY * 3.0,
            scale: 0.48,
            opacity: 0.55,
            rotate: 0,
          },
          {
            xPercent: t.endX * 5.0,
            yPercent: t.endY * 5.0,
            scale: 1.65,
            opacity: 1,
            rotate: t.rot,
            ease: "none",
          },
          idx * 0.04
        );
      });
    }, outerRef);

    return () => ctx.revert();
  }, [items.length]);

  return (
    <section
      ref={outerRef}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setPointer({ x: nx, y: ny });
      }}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative h-[340svh] bg-[#0E1201]"
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden px-5">
        {/* Warm Radial Atmospheric Room Glow */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
        >
          <div
            className="h-[72vmin] w-[72vmin] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(188,111,69,0.28) 0%, rgba(255,240,202,0.09) 42%, rgba(14,18,1,0) 74%)",
            }}
          />
        </div>

        {/* Illuminated Arched Window Corridor SVG */}
        <svg
          ref={archRef}
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
          style={{
            transform: `translate3d(${pointer.x * -14}px, ${pointer.y * -10}px, 0)`,
            transition: "transform 0.35s ease-out",
          }}
        >
          <path
            d="M 180 900 V 360 A 540 540 0 0 1 1260 360 V 900"
            fill="none"
            stroke="#FFF0CA"
            strokeWidth="1.25"
            strokeOpacity="0.28"
          />
          <path
            d="M 380 900 V 410 A 340 340 0 0 1 1060 410 V 900"
            fill="none"
            stroke="#FFF0CA"
            strokeWidth="1.35"
            strokeOpacity="0.4"
          />
          <path
            d="M 540 900 V 440 A 180 180 0 0 1 900 440 V 900"
            fill="none"
            stroke="#FFF0CA"
            strokeWidth="1.5"
            strokeOpacity="0.55"
          />
          <line x1="0" y1="0" x2="540" y2="330" stroke="#FFF0CA" strokeWidth="1" strokeOpacity="0.28" />
          <line x1="1440" y1="0" x2="900" y2="330" stroke="#FFF0CA" strokeWidth="1" strokeOpacity="0.28" />
          <line x1="0" y1="900" x2="540" y2="620" stroke="#FFF0CA" strokeWidth="1" strokeOpacity="0.28" />
          <line x1="1440" y1="900" x2="900" y2="620" stroke="#FFF0CA" strokeWidth="1" strokeOpacity="0.28" />
          <line x1="720" y1="0" x2="720" y2="900" stroke="#FFF0CA" strokeWidth="0.9" strokeOpacity="0.16" />
        </svg>

        {/* Studio Photographic Design Objects with Feathered Edge Blending & 3D Pointer Parallax */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {items.slice(0, 6).map((item, idx) => {
            const spec = CUTOUT_SPECS[idx % CUTOUT_SPECS.length];
            const isStudioIsolated =
              item.url.includes("cognac-chair") || item.url.includes("bauhaus-table");
            return (
              <div
                key={item.id}
                data-tunnel-item
                onMouseEnter={() => setActiveCaption(item.caption)}
                onMouseLeave={() => setActiveCaption(null)}
                className="pointer-events-auto absolute w-40 h-40 sm:w-52 sm:h-52 md:w-64 md:h-64 will-change-transform cursor-default"
                style={{
                  transform: `translate(${spec.startX * 2}px, ${spec.startY * 2}px)`,
                }}
              >
                <div
                  className="h-full w-full transition-transform duration-300 ease-out hover:scale-105"
                  style={{
                    transform: `translate3d(${pointer.x * 38 * spec.depth}px, ${
                      pointer.y * 28 * spec.depth
                    }px, 0)`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.caption}
                    className={`h-full w-full object-cover ${
                      isStudioIsolated ? "mix-blend-lighten" : ""
                    }`}
                    style={{
                      maskImage: isStudioIsolated
                        ? "radial-gradient(circle, black 54%, transparent 94%)"
                        : "radial-gradient(ellipse 68% 72% at 50% 50%, black 46%, transparent 94%)",
                      WebkitMaskImage: isStudioIsolated
                        ? "radial-gradient(circle, black 54%, transparent 94%)"
                        : "radial-gradient(ellipse 68% 72% at 50% 50%, black 46%, transparent 94%)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Luminous Centered Headline + Interactive Object Label */}
        <div
          ref={textRef}
          className="relative z-10 text-center max-w-3xl pointer-events-none will-change-transform"
          style={{
            transform: `translate3d(${pointer.x * 10}px, ${pointer.y * 8}px, 0)`,
            transition: "transform 0.35s ease-out",
          }}
        >
          <p className="mb-4 text-[12px] md:text-[13px] uppercase tracking-[0.14em] text-[#FFF0CA]/65 h-5">
            {activeCaption || "Curated Interiors & Vintage Objects"}
          </p>
          <h2 className="text-[42px] sm:text-[68px] md:text-[98px] font-normal leading-[0.95] tracking-[-0.025em] text-[#FFF0CA] drop-shadow-[0_12px_40px_rgba(14,18,1,0.9)]">
            {copy.tunnel_line_1}
            <br />
            <span className="font-display text-[#FFF0CA]">
              {copy.tunnel_line_2}
            </span>
          </h2>
        </div>
      </div>
    </section>
  );
}
