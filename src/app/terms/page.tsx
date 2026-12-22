import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Terms & Conditions | Aura Nest Mumbai",
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="pt-36 pb-28 px-5 md:px-10">
        <article className="mx-auto max-w-3xl space-y-8 text-[#FFF0CA]">
          <header className="border-b border-[#FFF0CA]/15 pb-6">
            <p className="text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/45 mb-2">
              Guest Policies
            </p>
            <h1 className="text-[36px] md:text-[54px] font-normal leading-[1.05]">
              Terms &amp; Conditions
            </h1>
          </header>

          <section className="space-y-3 text-[15px] leading-[1.65] text-[#FFF0CA]/80">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              Check-In &amp; Check-Out
            </h2>
            <p>
              Check-in is available via contactless keypad or personal welcome
              from 14:00 onwards. Check-out is until 11:00. Early check-in or
              late check-out may be arranged based on availability.
            </p>
          </section>

          <section className="space-y-3 text-[15px] leading-[1.65] text-[#FFF0CA]/80">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              Cancellation Policy
            </h2>
            <p>
              Direct bookings may be cancelled free of charge up to 7 days prior
              to arrival. Cancellations within 7 days of arrival or no-shows are
              charged at 50% of the total accommodation tariff.
            </p>
          </section>

          <section className="space-y-3 text-[15px] leading-[1.65] text-[#FFF0CA]/80">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              House Quiet &amp; Care
            </h2>
            <p>
              All Aura Nest residences are non-smoking indoors. Out of respect
              for neighbors in historic Mumbai precincts, quiet hours apply from
              22:00 to 07:00, and parties or commercial events are not permitted.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
