"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteCopy, SiteMediaSlot } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

gsap.registerPlugin(ScrollTrigger);

const CUTOUT_SPECS = [
  { startX: -14, startY: -10, endX: -48, endY: -38, rot: -7, depth: 1.35 },
  { startX: 15, startY: -12, endX: 46, endY: -35, rot: 6, depth: 1.1 },
  { startX: -16, startY: 12, endX: -50, endY: 28, rot: -5, depth: 1.45 },
  { startX: 15, startY: 12, endX: 48, endY: 32, rot: 7, depth: 1.2 },
  { startX: -3, startY: -16, endX: -14, endY: -44, rot: 4, depth: 0.9 },
  { startX: 5, startY: 16, endX: 16, endY: 42, rot: -5, depth: 1.0 },
];

const REFERENCE_CUTOUTS = [
  { id: "cutout-1", url: "/media/cutouts/cognac-chair.jpg", caption: "1960s Cognac Leather Lounge Chair" },
  { id: "cutout-2", url: "/media/cutouts/mushroom-lamp.svg", caption: "Travertine Mushroom Table Lamp" },
  { id: "cutout-3", url: "/media/cutouts/bauhaus-table.jpg", caption: "Bauhaus Chrome & Oak Side Table" },
  { id: "cutout-4", url: "/media/cutouts/amphora-vase.svg", caption: "Hand-Thrown Clay Amphora" },
  { id: "cutout-5", url: "/media/cutouts/monstera-planter.svg", caption: "Terracotta Courtyard Botanical" },
  { id: "cutout-6", url: "/media/cutouts/brass-pendant.svg", caption: "Sculpted Brushed Brass Sconce" },
];

export function TunnelParallaxSection({
  media,
  copy = DEFAULT_SITE_COPY,
}: {
  media?: SiteMediaSlot;
  copy?: SiteCopy;
}) {
  const outerRef = useRef<HTMLElement>(null);
  const windowSvgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const hasLegacyRoomBoxes = media?.items?.some(
    (item) =>
      item.url.includes("travertine-vase.jpg") ||
      item.url.includes("paper-lamp.jpg") ||
      item.url.includes("terracotta-vessels.jpg") ||
      item.url.includes("brass-key.jpg")
  );

  const items =
    media?.items?.length && !hasLegacyRoomBoxes
      ? media.items
      : REFERENCE_CUTOUTS;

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

      // Exact clean arched European window scaling smoothly outward toward the viewer
      if (windowSvgRef.current) {
        tl.fromTo(
          windowSvgRef.current,
          { scale: 0.55, opacity: 0.25 },
          { scale: 2.35, opacity: 0.85, ease: "none" },
          0
        );
      }

      if (textRef.current) {
        tl.fromTo(
          textRef.current,
          { scale: 0.9, opacity: 0.6 },
          { scale: 1.05, opacity: 1, ease: "none" },
          0
        );
      }

      nodes.forEach((node, idx) => {
        const t = CUTOUT_SPECS[idx % CUTOUT_SPECS.length];
        tl.fromTo(
          node,
          {
            xPercent: t.startX * 2.8,
            yPercent: t.startY * 2.8,
            scale: 0.35,
            opacity: 0.25,
            rotate: 0,
          },
          {
            xPercent: t.endX * 5.2,
            yPercent: t.endY * 5.2,
            scale: 1.75,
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
      className="relative h-[420svh] bg-[#0E1201]"
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden px-5">
        {/* Clean Arched European Window SVG Matching Reference (No diagonal spiderweb lines) */}
        <svg
          ref={windowSvgRef}
          aria-hidden="true"
          viewBox="0 0 1200 900"
          preserveAspectRatio="xMidYMid meet"
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
          style={{
            transform: `translate3d(${pointer.x * -10}px, ${pointer.y * -8}px, 0)`,
            transition: "transform 0.35s ease-out",
          }}
        >
          {/* Outer arched window frame */}
          <path
            d="M 330 880 V 350 A 270 270 0 0 1 870 350 V 880 Z"
            fill="none"
            stroke="#FFF0CA"
            strokeWidth="1.25"
            strokeOpacity="0.45"
          />
          {/* Inner arched casement frame */}
          <path
            d="M 358 854 V 356 A 242 242 0 0 1 842 356 V 854 Z"
            fill="none"
            stroke="#FFF0CA"
            strokeWidth="1"
            strokeOpacity="0.3"
          />
          {/* Central vertical casement mullion */}
          <line
            x1="600"
            y1="114"
            x2="600"
            y2="854"
            stroke="#FFF0CA"
            strokeWidth="1"
            strokeOpacity="0.35"
          />
          {/* Horizontal transom bar at arch springline */}
          <line
            x1="358"
            y1="356"
            x2="842"
            y2="356"
            stroke="#FFF0CA"
            strokeWidth="1"
            strokeOpacity="0.35"
          />
          {/* Lower pane muntin bars */}
          <line
            x1="358"
            y1="605"
            x2="842"
            y2="605"
            stroke="#FFF0CA"
            strokeWidth="0.9"
            strokeOpacity="0.24"
          />
        </svg>

        {/* Background-Free Sculpted Objects & Studio Cutouts */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          {items.slice(0, 6).map((item, idx) => {
            const spec = CUTOUT_SPECS[idx % CUTOUT_SPECS.length];
            const isDarkStudioPhoto = !item.url.endsWith(".svg");
            return (
              <div
                key={item.id}
                data-tunnel-item
                className="absolute w-40 h-40 sm:w-52 sm:h-52 md:w-64 md:h-64 will-change-transform"
                style={{
                  transform: `translate(${spec.startX * 2}px, ${spec.startY * 2}px)`,
                }}
              >
                <div
                  className="h-full w-full"
                  style={{
                    transform: `translate3d(${pointer.x * 34 * spec.depth}px, ${
                      pointer.y * 26 * spec.depth
                    }px, 0)`,
                    transition: "transform 0.35s ease-out",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt=""
                    className={`h-full w-full object-contain ${
                      isDarkStudioPhoto ? "mix-blend-lighten" : ""
                    }`}
                    style={
                      isDarkStudioPhoto
                        ? {
                            maskImage:
                              "radial-gradient(circle, black 54%, transparent 94%)",
                            WebkitMaskImage:
                              "radial-gradient(circle, black 54%, transparent 94%)",
                          }
                        : undefined
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Centered Lay Grotesk Headline Matching Reference (No eyebrow, pure #0E1201) */}
        <div
          ref={textRef}
          className="relative z-10 text-center max-w-3xl pointer-events-none will-change-transform"
          style={{
            transform: `translate3d(${pointer.x * 8}px, ${pointer.y * 6}px, 0)`,
            transition: "transform 0.35s ease-out",
          }}
        >
          <h2 className="text-[42px] sm:text-[64px] md:text-[88px] font-normal leading-[1.0] tracking-[-0.025em] text-[#FFF0CA]">
            {copy.tunnel_line_1}
            <br />
            {copy.tunnel_line_2}
          </h2>
        </div>
      </div>
    </section>
  );
}
