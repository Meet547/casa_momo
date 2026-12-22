import type { Metadata } from "next";
import Image from "next/image";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PhilosophySection } from "@/components/home/PhilosophySection";
import { HostIntroSection } from "@/components/home/HostIntroSection";
import { LocationIntroSection } from "@/components/home/LocationIntroSection";
import { getSiteCopy, getSiteMediaMap } from "@/lib/hotel-data";

export const metadata: Metadata = {
  title: "About | Aura Nest Mumbai",
  description:
    "Meet Kabir and discover the design, warmth, and vintage philosophy behind Aura Nest in Mumbai.",
};

export default async function AboutPage() {
  const [mediaMap, copy] = await Promise.all([getSiteMediaMap(), getSiteCopy()]);
  const showcase = mediaMap.about_showcase;
  const showcaseUrl = showcase?.url || "/media/about-showcase.png";

  return (
    <>
      <Navbar ctaLabel="Book Now" ctaHref="/book" />
      <main id="main-content" tabIndex={-1} className="pt-32 md:pt-40">
        <section className="mx-auto max-w-[1440px] px-5 md:px-10 pb-8">
          <p className="mb-3 text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/45">
            About Aura Nest
          </p>
          <h1 className="max-w-4xl text-[36px] md:text-[72px] font-normal leading-[1.0] tracking-[-0.025em] text-[#FFF0CA]">
            Quiet architecture, warm materials, and personal hospitality.
          </h1>
        </section>

        <PhilosophySection surface="dark" copy={copy} />
        <HostIntroSection media={mediaMap.host_portrait} copy={copy} />

        {/* Full Editorial Photo */}
        <section className="bg-[#0E1201] px-5 md:px-10 py-10">
          <div className="mx-auto max-w-[1440px]">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] bg-[#151A03]">
              <Image
                src={showcaseUrl}
                alt={showcase?.caption || "Curated vintage vessels and oak sideboard"}
                fill
                sizes="100vw"
                unoptimized={showcaseUrl.startsWith("/uploads/")}
                className="object-cover"
                style={{ objectPosition: showcase?.focal_point || "50% 50%" }}
              />
            </div>
            <p className="mt-4 text-[13px] md:text-[15px] text-[#FFF0CA]/55">
              {showcase?.caption || "Curated vintage vessels and warm oak textures"}
            </p>
          </div>
        </section>

        <LocationIntroSection media={mediaMap.location_facade} surface="dark" copy={copy} />
      </main>
      <Footer />
    </>
  );
}
