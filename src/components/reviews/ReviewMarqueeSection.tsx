"use client";

import { useState } from "react";
import { Review, SiteCopy } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

export function ReviewMarqueeSection({
  reviews,
  surface = "cream",
  copy = DEFAULT_SITE_COPY,
}: {
  reviews: Review[];
  surface?: "cream" | "dark";
  copy?: SiteCopy;
}) {
  const [paused, setPaused] = useState(false);
  const trackItems = [...reviews, ...reviews];
  const isCream = surface === "cream";

  return (
    <section
      className={`${
        isCream
          ? "surface-cream bg-[#FFF0CA] text-[#0E1201]"
          : "bg-[#0E1201] text-[#FFF0CA]"
      } py-24 md:py-36 overflow-hidden`}
    >
      {/* Accessible keyboard-focusable Pause/Play toggle matching WCAG 2.2.2 without cluttering layout */}
      <div className="mx-auto max-w-[1440px] px-5 md:px-12">
        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          className="sr-only focus:not-sr-only focus:mb-4 focus:inline-flex focus:rounded-[2px] focus:bg-[#0E1201] focus:px-4 focus:py-2 focus:text-[13px] focus:text-[#FFF0CA]"
        >
          {paused ? "Resume review marquee" : "Pause review marquee"}
        </button>
      </div>

      {/* Continuous Scrolling "Recent Reviews" + "6" Badge Header */}
      <div className="relative w-full overflow-hidden mb-12 md:mb-16">
        <div className="marquee-track-fast items-center gap-12 px-6">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex items-center gap-5 shrink-0">
              <h2 className="text-[40px] md:text-[72px] font-normal leading-[1.0] tracking-[-0.025em]">
                Recent Reviews
              </h2>
              <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-[2px] bg-[#BC6F45] px-2.5 text-[15px] text-[#FFF0CA]">
                6
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Variable-Height Horizontal Scrolling Review Cards */}
      <div className="relative w-full overflow-hidden">
        <div className="marquee-track items-start gap-3 px-5" data-paused={paused}>
          {trackItems.map((review, index) => (
            <article
              key={`${review.id}-${index}`}
              className={`w-[300px] sm:w-[370px] shrink-0 rounded-[2px] p-7 md:p-8 flex flex-col justify-between gap-8 ${
                isCream
                  ? "bg-[#BD8346]/10 text-[#0E1201]"
                  : "bg-[#151A03] text-[#FFF0CA] border border-[#FFF0CA]/15"
              }`}
            >
              <div className="space-y-4">
                <p
                  className={`text-[13px] tracking-[0.04em] ${
                    isCream ? "text-[#0E1201]/70" : "text-[#FFF0CA]/65"
                  }`}
                >
                  <span className="mr-2">★★★★★</span>
                  <span>{review.rating.toFixed(2)} / 5</span>
                </p>
                <p
                  className={`text-[15px] md:text-[17px] leading-[1.48] ${
                    isCream ? "text-[#0E1201]/90" : "text-[#FFF0CA]/90"
                  }`}
                >
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>
              <p
                className={`text-[14px] ${
                  isCream ? "text-[#0E1201]/65" : "text-[#FFF0CA]/60"
                }`}
              >
                {review.guest_name.split(" ")[0]}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* Centered 3-Column Rating Stats */}
      <div className="mx-auto max-w-[600px] px-5 pt-16 md:pt-24 text-center">
        <div className="grid grid-cols-3 gap-4 md:gap-8">
          <div>
            <p className="text-[28px] md:text-[43.2px] font-normal leading-none">
              {copy.reviews_verified_count}
            </p>
            <p
              className={`mt-2.5 text-[13px] md:text-[18px] ${
                isCream ? "text-[#0E1201]/60" : "text-[#FFF0CA]/60"
              }`}
            >
              Verified reviews
            </p>
          </div>
          <div>
            <p className="text-[28px] md:text-[43.2px] font-normal leading-none">
              {copy.reviews_booking_score}
            </p>
            <p
              className={`mt-2.5 text-[13px] md:text-[18px] ${
                isCream ? "text-[#0E1201]/60" : "text-[#FFF0CA]/60"
              }`}
            >
              Booking.com
            </p>
          </div>
          <div>
            <p className="text-[28px] md:text-[43.2px] font-normal leading-none">
              {copy.reviews_airbnb_score}
            </p>
            <p
              className={`mt-2.5 text-[13px] md:text-[18px] ${
                isCream ? "text-[#0E1201]/60" : "text-[#FFF0CA]/60"
              }`}
            >
              Airbnb.com
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
