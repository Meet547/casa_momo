import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookingExperience } from "@/components/booking/BookingExperience";
import { getPublishedRooms } from "@/lib/hotel-data";

export const metadata: Metadata = {
  title: "Book Your Stay | Aura Nest Mumbai",
  description:
    "Check live availability and reserve your boutique apartment directly with Aura Nest in Mumbai.",
};

async function BookingLoader({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  const [{ room }, rooms] = await Promise.all([
    searchParams,
    getPublishedRooms(),
  ]);
  return <BookingExperience initialRooms={rooms} preselectedSlug={room} />;
}

export default function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  return (
    <>
      <Navbar ctaLabel="All Apartments" ctaHref="/apartments" />
      <main id="main-content" tabIndex={-1} className="pt-32 md:pt-40 pb-24">
        <section className="mx-auto max-w-[1440px] px-5 md:px-12">
          <div className="mb-10 max-w-2xl">
            <p className="mb-3 text-[12px] md:text-[13px] uppercase tracking-[0.1em] text-[#FFF0CA]/50">
              Direct Reservation · Best Rate Guarantee
            </p>
            <h1 className="text-[40px] md:text-[72px] font-normal leading-[0.98] tracking-[-0.025em] text-[#FFF0CA]">
              Book Your Stay
            </h1>
            <p className="mt-4 text-[15px] md:text-[17px] leading-[1.55] text-[#FFF0CA]/75">
              Select your dates and guest count to check live availability
              across all nine Mumbai residences. Flexible check-in and personal
              host support included.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="rounded-[4px] border border-[#FFF0CA]/15 bg-[#151A03] p-10 text-[#FFF0CA]/60">
                Loading live apartment availability...
              </div>
            }
          >
            <BookingLoader searchParams={searchParams} />
          </Suspense>
        </section>
      </main>
      <Footer />
    </>
  );
}
