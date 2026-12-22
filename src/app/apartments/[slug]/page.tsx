import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowDown } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ApartmentCard } from "@/components/apartments/ApartmentCard";
import { WaveButton } from "@/components/ui/WaveButton";
import { getPublishedRooms, getRoomBySlug } from "@/lib/hotel-data";
import { ROOM_FEATURE_LABELS } from "@/types/hotel";

export async function generateStaticParams() {
  const rooms = await getPublishedRooms();
  return rooms.map((room) => ({ slug: room.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) {
    return { title: "Apartment Not Found | Aura Nest" };
  }
  return {
    title: `${room.name} | Aura Nest Mumbai`,
    description: room.short_description,
  };
}

async function ApartmentDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [room, allRooms] = await Promise.all([
    getRoomBySlug(slug),
    getPublishedRooms(),
  ]);

  if (!room) {
    notFound();
  }

  const sortedPhotos = [...room.gallery].sort((a, b) => a.order - b.order);
  const otherRooms = allRooms.filter((r) => r.slug !== room.slug).slice(0, 2);

  return (
    <>
      <Navbar
        ctaLabel="Check Availability"
        ctaHref={`/book?room=${room.slug}`}
      />
      <main id="main-content" tabIndex={-1} className="relative bg-[#0E1201]">
        {/* Sticky Title + Alternating Scroll Gallery (Responsive: clean stack on mobile, sticky over-title on desktop) */}
        <section className="relative mx-auto max-w-[1440px] px-5 md:px-12 pb-16 md:pb-28">
          {/* Hero Title */}
          <div className="pt-28 pb-10 md:pt-0 md:pb-0 md:sticky md:top-0 md:z-0 flex md:h-[88svh] flex-col items-center justify-center text-center md:pointer-events-none select-none">
            <div className="mb-4 md:mb-6 inline-flex items-center gap-2 rounded-[2px] bg-[#FFF0CA]/[0.07] px-3.5 py-2 text-[13px] text-[#FFF0CA]/80 backdrop-blur-sm casa-scroll-hint">
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Scroll to Explore</span>
            </div>
            <h1 className="text-[clamp(44px,12.5vw,180px)] font-normal leading-[0.95] tracking-[-0.025em] text-[#FFF0CA]">
              {room.name}
            </h1>
            <p className="mt-3 md:mt-4 text-[14px] md:text-[15px] text-[#FFF0CA]/60">
              {room.area_sqm} m² · Max {room.max_guests} Guests · From ₹
              {(room.nightly_rate_inr ?? 16500).toLocaleString("en-IN")} / night
            </p>
          </div>

          {/* Alternating Left / Right Gallery Photos */}
          <div className="relative z-10 space-y-6 md:space-y-44 mt-2 md:-mt-[24svh] pb-10 md:pb-16">
            {sortedPhotos.map((photo, idx) => {
              const isRight = idx % 2 === 1;
              return (
                <div
                  key={photo.id}
                  className={`flex ${isRight ? "justify-end" : "justify-start"}`}
                >
                  <figure className="relative w-full md:w-[62%] lg:w-[56%] aspect-[4/3] overflow-hidden rounded-[2px] bg-[#151A03] shadow-[0_30px_80px_rgba(0,0,0,0.65)]">
                    <Image
                      src={photo.url}
                      alt={`${room.name} — ${photo.caption}`}
                      fill
                      priority={idx === 0}
                      sizes="(max-width: 768px) 100vw, 56vw"
                      unoptimized={photo.url.startsWith("/uploads/")}
                      className="object-cover"
                      style={{ objectPosition: photo.focalPoint || "50% 50%" }}
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#0E1201]/80 via-[#0E1201]/20 to-transparent px-4 py-3.5 md:px-6 md:py-5 text-[13px] md:text-[15px] text-[#FFF0CA]">
                      <span>{photo.caption}</span>
                      <span className="tabular-nums">
                        {idx + 1} / {sortedPhotos.length}
                      </span>
                    </figcaption>
                  </figure>
                </div>
              );
            })}
          </div>

          {/* Check Availability CTA (Static below gallery on mobile; sticky pulsing at bottom on desktop) */}
          <div className="pt-4 md:pt-0 md:sticky md:bottom-10 z-20 flex justify-center md:pointer-events-none">
            <div className="pointer-events-auto rounded-[2px] bg-[#0E1201]/70 p-1 backdrop-blur-md">
              <WaveButton
                href={`/book?room=${room.slug}`}
                label="Check Availability"
                variant="light"
                size="lg"
                showArrow
                pulse
              />
            </div>
          </div>
        </section>

        {/* Description + 14-Row Features Table */}
        <section className="mx-auto max-w-[1440px] px-5 md:px-12 py-16 md:py-24 border-t border-[#FFF0CA]/15">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <p className="text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/45">
                Apartment Details
              </p>
              <h2 className="text-[26px] md:text-[36px] font-normal leading-[1.15] text-[#FFF0CA]">
                {room.short_description}
              </h2>
              <p className="text-[15px] md:text-[16px] leading-[1.6] text-[#FFF0CA]/75">
                {room.long_description}
              </p>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">
                  {room.name} apartment specifications and amenities
                </caption>
                <tbody>
                  {ROOM_FEATURE_LABELS.map(({ key, label }) => (
                    <tr
                      key={key}
                      className="border-b border-[#FFF0CA]/15 text-[14px] md:text-[15px]"
                    >
                      <th
                        scope="row"
                        className="py-3.5 pr-4 font-normal text-[#FFF0CA]/55 w-[42%]"
                      >
                        {label}
                      </th>
                      <td className="py-3.5 text-[#FFF0CA]">
                        {room.features[key]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Location + Open in Maps + Key Distances */}
        <section className="mx-auto max-w-[1440px] px-5 md:px-12 py-16 md:py-24 border-t border-[#FFF0CA]/15">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5 space-y-4">
              <p className="text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/45">
                Location
              </p>
              <h2 className="text-[28px] md:text-[48px] font-normal leading-[1.05] text-[#FFF0CA]">
                {room.location_label}
              </h2>
              <p className="text-[15px] text-[#FFF0CA]/75">{room.address}</p>
              <div className="pt-2">
                <WaveButton
                  href={room.maps_url}
                  label="Open in Maps"
                  variant="primary"
                  size="md"
                  showArrow
                />
              </div>
            </div>

            <div className="md:col-span-6 md:col-start-7">
              <ul className="divide-y divide-[#FFF0CA]/15 border-t border-b border-[#FFF0CA]/15">
                {room.distances.map((dist) => (
                  <li
                    key={dist.label}
                    className="flex items-center justify-between py-4 text-[15px]"
                  >
                    <span className="text-[#FFF0CA]">{dist.label}</span>
                    <span className="text-[#FFF0CA]/60">{dist.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Other Places to Stay (2 Cards + All Apartments CTA Matching Reference) */}
        <section className="mx-auto max-w-[1440px] px-5 md:px-12 py-16 md:py-28 border-t border-[#FFF0CA]/15">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <h2 className="text-[32px] md:text-[56px] font-normal text-[#FFF0CA]">
              Other Places to Stay
            </h2>
            <WaveButton
              href="/apartments"
              label="All Apartments"
              variant="outline"
              size="md"
              showArrow
            />
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-x-3">
            {otherRooms.map((other, idx) => (
              <ApartmentCard
                key={other.slug}
                room={other}
                aspectClass={idx === 1 ? "aspect-[666/486]" : "aspect-[666/708]"}
              />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default function ApartmentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0E1201] flex items-center justify-center text-[#FFF0CA]/60">
          Loading apartment...
        </div>
      }
    >
      <ApartmentDetailContent params={params} />
    </Suspense>
  );
}
