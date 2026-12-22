import Image from "next/image";
import { WaveButton } from "@/components/ui/WaveButton";
import { SiteCopy, SiteMediaSlot } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

export function HostIntroSection({
  media,
  copy = DEFAULT_SITE_COPY,
}: {
  media?: SiteMediaSlot;
  copy?: SiteCopy;
}) {
  const src = media?.url || "/media/host-portrait.png";
  const focalPoint = media?.focal_point || "50% 25%";

  return (
    <section className="bg-[#0E1201] py-20 md:py-36 px-5 md:px-12">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 md:grid-cols-12 md:items-center">
        <div className="md:col-span-5 md:col-start-1">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-[#1a1f05]">
            <Image
              src={src}
              alt="Kabir, host of Aura Nest in Mumbai"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              unoptimized={src.startsWith("/uploads/")}
              className="object-cover"
              style={{ objectPosition: focalPoint }}
            />
          </div>
        </div>

        <div className="md:col-span-6 md:col-start-7 space-y-6">
          <h2 className="text-[clamp(44px,9.375vw,135px)] font-normal leading-[0.96] tracking-[-0.02em] text-[#FFF0CA]">
            {copy.host_heading}
          </h2>
          <div className="space-y-4 text-[16px] md:text-[18px] leading-[1.5] text-[#FFF0CA]/80 max-w-lg">
            <p>{copy.host_bio_1}</p>
            <p>{copy.host_bio_2}</p>
          </div>
          <div className="pt-3">
            <WaveButton
              href="/book"
              label={copy.hero_cta_label}
              variant="light"
              size="lg"
              showArrow
            />
          </div>
        </div>
      </div>
    </section>
  );
}
