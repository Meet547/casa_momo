"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteCopy } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

gsap.registerPlugin(ScrollTrigger);

function DesignIcon() {
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 112 112"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-700 ease-out group-hover:scale-105"
    >
      <circle cx="42" cy="56" r="28" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="70" cy="56" r="28" stroke="currentColor" strokeWidth="1.25" />
      <circle
        cx="56"
        cy="56"
        r="2.5"
        fill="#FFF0CA"
        className="opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      />
    </svg>
  );
}

function WarmthIcon() {
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 112 112"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-700 ease-out group-hover:rotate-45"
    >
      <circle cx="56" cy="56" r="18" stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M56 12v14M56 86v14M12 56h14M86 56h14M24.9 24.9l9.9 9.9M77.2 77.2l9.9 9.9M87.1 24.9l-9.9 9.9M34.8 77.2l-9.9 9.9"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function VintageIcon() {
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 112 112"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-700 ease-out group-hover:-translate-y-1"
    >
      <path
        d="M28 96V46a28 28 0 0 1 56 0v50H28Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path d="M56 18v78M28 58h56" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

const PILLARS = [
  {
    badge: "1",
    title: "Design",
    body: "Restrained architectural bones, generous daylight, and tactile natural surfaces — oak, travertine, brushed steel, and limewash plaster.",
    surfaceClass: "bg-[#0E1201] text-[#BC6F45]",
    badgeClass: "bg-[#FFF0CA]/10 text-[#FFF0CA]",
    bodyClass: "text-[#BC6F45]/85",
    Icon: DesignIcon,
  },
  {
    badge: "2",
    title: "Warmth",
    body: "Rooms calibrated for human comfort: soft indirect evening lamps, Belgian linen bedding, espresso on the counter, and attentive personal hosting.",
    surfaceClass: "bg-[#BC6F45] text-[#FFF0CA]",
    badgeClass: "bg-[#FFF0CA]/15 text-[#FFF0CA]",
    bodyClass: "text-[#FFF0CA]/90",
    Icon: WarmthIcon,
  },
  {
    badge: "3",
    title: "Vintage",
    body: "Original mid-century seating, hand-thrown Styrian ceramics, and curated design pieces that give each apartment an unrepeatable soul.",
    surfaceClass: "bg-[#F5E4B8] text-[#0E1201]",
    badgeClass: "bg-[#0E1201]/10 text-[#0E1201]",
    bodyClass: "text-[#0E1201]/75",
    Icon: VintageIcon,
  },
];

export function PhilosophySection({
  surface = "cream",
  copy = DEFAULT_SITE_COPY,
}: {
  surface?: "cream" | "dark";
  copy?: SiteCopy;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const isCream = surface === "cream";

  const pillars = [
    {
      ...PILLARS[0],
      title: copy.philosophy_1_title,
      body: copy.philosophy_1_body,
    },
    {
      ...PILLARS[1],
      title: copy.philosophy_2_title,
      body: copy.philosophy_2_body,
    },
    {
      ...PILLARS[2],
      title: copy.philosophy_3_title,
      body: copy.philosophy_3_body,
    },
  ];

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 768) return;

    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-philo-card]"));
    const offsets = [0, 84, 168];

    const ctx = gsap.context(() => {
      cards.forEach((card, idx) => {
        if (offsets[idx] === 0) return;
        gsap.fromTo(
          card,
          { y: offsets[idx] },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              end: "center 48%",
              scrub: 0.5,
            },
          }
        );
      });
    }, gridRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      className={`${
        isCream
          ? "surface-cream bg-[#FFF0CA] text-[#0E1201]"
          : "bg-[#0E1201] text-[#FFF0CA]"
      } py-20 md:py-32`}
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 mb-12 md:mb-16">
        <h2 className="text-[36px] md:text-[72px] font-normal leading-[1.0] tracking-[-0.025em]">
          {copy.philosophy_heading}
        </h2>
      </div>

      {/* Full-bleed 3-Column Philosophy Grid with Staircase Scroll Stagger */}
      <div
        ref={gridRef}
        className="mx-auto max-w-[1440px] grid grid-cols-1 gap-3 md:grid-cols-3 px-0 md:px-0"
      >
        {pillars.map(({ badge, title, body, surfaceClass, badgeClass, bodyClass, Icon }) => (
          <article
            key={badge}
            data-philo-card
            className={`group flex flex-col justify-between p-8 md:p-10 min-h-[380px] md:h-[420px] rounded-none will-change-transform ${
              isCream
                ? surfaceClass
                : "bg-[#151A03] text-[#FFF0CA] border border-[#FFF0CA]/15"
            }`}
          >
            <div className="flex items-start justify-between">
              <Icon />
              <span
                className={`inline-flex h-6 min-w-6 items-center justify-center rounded-[2px] px-2 text-[13px] ${
                  isCream ? badgeClass : "bg-[#FFF0CA]/10 text-[#FFF0CA]"
                }`}
              >
                {badge}
              </span>
            </div>

            <div className="space-y-3 pt-10">
              <h3 className="text-[26px] md:text-[32px] font-normal leading-[1.1]">
                {title}
              </h3>
              <p
                className={`text-[15px] md:text-[17px] leading-[1.4] ${
                  isCream ? bodyClass : "text-[#FFF0CA]/75"
                }`}
              >
                {body}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
