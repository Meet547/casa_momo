import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Imprint | Casa Momo Graz",
};

export default function ImprintPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="pt-32 pb-28 px-5 md:px-10">
        <article className="mx-auto max-w-3xl space-y-8 text-[#FFF0CA]">
          <header className="border-b border-[#FFF0CA]/15 pb-6">
            <p className="text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/45 mb-2">
              Legal Notice (ECG / MedienG)
            </p>
            <h1 className="text-[36px] md:text-[54px] font-normal leading-[1.05]">
              Imprint
            </h1>
          </header>

          <section className="space-y-2 text-[15px] leading-[1.6] text-[#FFF0CA]/80">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              Casa Momo Boutique Residences e.U.
            </h2>
            <p>Owner: Moritz K.</p>
            <p>Schlögelgasse 12, 8010 Graz, Austria</p>
            <p>Email: office@casamomo.at · Phone: +43 664 123 4567</p>
            <p>Commercial Register: Landesgericht für ZRS Graz</p>
            <p>VAT ID: ATU00000000 · Supervisory Authority: Magistrat der Stadt Graz</p>
          </section>

          <section className="space-y-2 text-[15px] leading-[1.6] text-[#FFF0CA]/75">
            <h2 className="text-[20px] font-normal text-[#FFF0CA]">
              Dispute Resolution
            </h2>
            <p>
              Consumers have the option to submit complaints to the EU&apos;s
              online dispute resolution platform (ec.europa.eu/consumers/odr).
              You can also address any complaint directly to office@casamomo.at.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
