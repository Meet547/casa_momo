import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy | Aura Nest Graz",
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="pt-32 pb-28 px-5 md:px-10">
        <article className="mx-auto max-w-3xl space-y-8 text-[#FFF0CA]">
          <header className="border-b border-[#FFF0CA]/15 pb-6">
            <p className="text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/45 mb-2">
              GDPR / DSGVO Compliance
            </p>
            <h1 className="text-[36px] md:text-[54px] font-normal leading-[1.05]">
              Privacy Policy
            </h1>
          </header>

          <section className="space-y-3 text-[15px] leading-[1.65] text-[#FFF0CA]/80">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              1. Data Collection During Your Visit &amp; Booking
            </h2>
            <p>
              We process personal data solely in accordance with GDPR and Austrian
              telecommunications regulations. When you submit a reservation
              inquiry or direct booking, your name, email address, stay dates,
              and legally required Austrian guest registration details
              (Meldezettel) are stored only for fulfilling your stay.
            </p>
          </section>

          <section className="space-y-3 text-[15px] leading-[1.65] text-[#FFF0CA]/80">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              2. Cookies &amp; Essential Storage
            </h2>
            <p>
              This website avoids intrusive third-party advertising trackers. Only
              strictly necessary session storage is used to remember preloader
              state, admin authentication, and booking search parameters.
            </p>
          </section>

          <section className="space-y-3 text-[15px] leading-[1.65] text-[#FFF0CA]/80">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              3. Your Rights
            </h2>
            <p>
              You have the right to access, rectify, erase, or restrict
              processing of your personal data at any time by writing to
              office@auranest.at.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
