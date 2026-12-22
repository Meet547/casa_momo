import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Imprint | Aura Nest Mumbai",
};

export default function ImprintPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="pt-36 pb-28 px-5 md:px-10">
        <article className="mx-auto max-w-3xl space-y-8 text-[#FFF0CA]">
          <header className="border-b border-[#FFF0CA]/15 pb-6">
            <p className="text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/45 mb-2">
              Corporate &amp; Legal Notice
            </p>
            <h1 className="text-[36px] md:text-[54px] font-normal leading-[1.05]">
              Imprint
            </h1>
          </header>

          <section className="space-y-2 text-[15px] leading-[1.6] text-[#FFF0CA]/80">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              Aura Nest Boutique Residences Pvt. Ltd.
            </h2>
            <p>Founder &amp; Host: Kabir Sharma</p>
            <p>14 Rope Walk Lane, Kala Ghoda, Fort, Mumbai 400001, India</p>
            <p>Email: office@auranest.in · Phone: +91 98204 51920</p>
            <p>Jurisdiction: Mumbai, Maharashtra</p>
            <p>GSTIN: 27AAACA0000A1Z5</p>
          </section>

          <section className="space-y-2 text-[15px] leading-[1.6] text-[#FFF0CA]/75">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              Guest Support &amp; Grievances
            </h2>
            <p>
              For any booking or residence assistance, please reach out directly
              to office@auranest.in or call +91 98204 51920.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
