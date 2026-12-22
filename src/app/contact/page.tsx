import type { Metadata } from "next";
import Image from "next/image";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RollLink } from "@/components/ui/RollLink";
import { WaveButton } from "@/components/ui/WaveButton";
import { getSiteCopy, getSiteMediaMap } from "@/lib/hotel-data";

export const metadata: Metadata = {
  title: "Contact | Aura Nest Mumbai",
  description:
    "Get in touch with Kabir at Aura Nest for direct stay inquiries, long-term stays, or local Mumbai tips.",
};

export default async function ContactPage() {
  const [mediaMap, copy] = await Promise.all([getSiteMediaMap(), getSiteCopy()]);
  const showcase = mediaMap.contact_showcase;
  const src = showcase?.url || "/media/contact-showcase.png";

  return (
    <>
      <Navbar ctaLabel="Book Now" ctaHref="/book" />
      <main id="main-content" tabIndex={-1} className="pt-32 md:pt-40 pb-24">
        <section className="mx-auto max-w-[1440px] px-5 md:px-10">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-center">
            <div className="md:col-span-6 space-y-8">
              <div>
                <p className="mb-3 text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/45">
                  Direct Concierge
                </p>
                <h1 className="text-[36px] md:text-[72px] font-normal leading-[1.0] tracking-[-0.025em] text-[#FFF0CA]">
                  Say Hello
                </h1>
              </div>

              <p className="max-w-md text-[15px] md:text-[16px] leading-[1.6] text-[#FFF0CA]/75">
                Planning an extended stay in Mumbai, arriving with a furry
                companion, or coordinating multiple apartments for a creative
                retreat? Write or call us directly.
              </p>

              <div className="space-y-4 border-t border-b border-[#FFF0CA]/15 py-6 text-[18px] md:text-[22px]">
                <div>
                  <p className="text-[12px] uppercase tracking-[0.08em] text-[#FFF0CA]/45 mb-1">
                    Email
                  </p>
                  <RollLink
                    href={`mailto:${copy.contact_email}`}
                    label={copy.contact_email}
                    external
                  />
                </div>
                <div>
                  <p className="text-[12px] uppercase tracking-[0.08em] text-[#FFF0CA]/45 mb-1">
                    Phone / WhatsApp
                  </p>
                  <RollLink
                    href={`tel:${copy.contact_phone.replace(/\s+/g, "")}`}
                    label={copy.contact_phone}
                    external
                  />
                </div>
                <div>
                  <p className="text-[12px] uppercase tracking-[0.08em] text-[#FFF0CA]/45 mb-1">
                    Residence Office
                  </p>
                  <p className="text-[15px] text-[#FFF0CA]/80">
                    {copy.contact_address}
                  </p>
                </div>
              </div>

              <div>
                <WaveButton
                  href="/book"
                  label="Check Availability"
                  variant="primary"
                  size="lg"
                />
              </div>
            </div>

            <div className="md:col-span-5 md:col-start-8">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[8px] bg-[#151A03]">
                <Image
                  src={src}
                  alt={showcase?.caption || "Vintage brass apartment key on travertine"}
                  fill
                  sizes="(max-width: 768px) 100vw, 42vw"
                  unoptimized={src.startsWith("/uploads/")}
                  className="object-cover"
                  style={{ objectPosition: showcase?.focal_point || "50% 50%" }}
                />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
