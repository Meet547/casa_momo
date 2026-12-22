import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ApartmentsFilterClient } from "@/components/apartments/ApartmentsFilterClient";
import { ReviewMarqueeSection } from "@/components/reviews/ReviewMarqueeSection";
import { LocationIntroSection } from "@/components/home/LocationIntroSection";
import {
  getFeaturedReviews,
  getPublishedRooms,
  getSiteCopy,
  getSiteMediaMap,
} from "@/lib/hotel-data";

export const metadata: Metadata = {
  title: "Apartments with Soul | Aura Nest Mumbai",
  description:
    "Explore all nine curated boutique apartments, lofts, garden suites, and urban studios by Aura Nest in Mumbai.",
};

export default async function ApartmentsPage() {
  const [rooms, reviews, mediaMap, copy] = await Promise.all([
    getPublishedRooms(),
    getFeaturedReviews(),
    getSiteMediaMap(),
    getSiteCopy(),
  ]);

  return (
    <>
      <Navbar ctaLabel="Book Now" ctaHref="/book" />
      <main id="main-content" tabIndex={-1} className="pt-32 md:pt-40">
        <section className="mx-auto max-w-[1440px] px-5 md:px-10 pb-8">
          <p className="mb-3 text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/45">
            9 Curated Stays · Mumbai
          </p>
          <h1 className="text-[36px] md:text-[72px] font-normal leading-[1.0] tracking-[-0.025em] text-[#FFF0CA]">
            Apartments with Soul
          </h1>
          <p className="mt-5 max-w-xl text-[15px] md:text-[16px] leading-[1.55] text-[#FFF0CA]/75">
            Each apartment is individually restored with natural oak, travertine,
            and original vintage furniture. Compare spaces, guest capacity, and
            courtyard parking directly below.
          </p>
        </section>

        <ApartmentsFilterClient rooms={rooms} />
        <ReviewMarqueeSection reviews={reviews} copy={copy} />
        <LocationIntroSection media={mediaMap.location_facade} copy={copy} />
      </main>
      <Footer />
    </>
  );
}
