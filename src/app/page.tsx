import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { ManifestoSection } from "@/components/home/ManifestoSection";
import { FullWidthInteriorSection } from "@/components/home/FullWidthInteriorSection";
import { StaggeredApartmentGrid } from "@/components/apartments/StaggeredApartmentGrid";
import { HostIntroSection } from "@/components/home/HostIntroSection";
import { TunnelParallaxSection } from "@/components/home/TunnelParallaxSection";
import { BeliefAndRevealSection } from "@/components/home/BeliefAndRevealSection";
import { PhilosophySection } from "@/components/home/PhilosophySection";
import { ReviewMarqueeSection } from "@/components/reviews/ReviewMarqueeSection";
import { LocationIntroSection } from "@/components/home/LocationIntroSection";
import {
  getFeaturedReviews,
  getPublishedRooms,
  getSiteCopy,
  getSiteMediaMap,
} from "@/lib/hotel-data";

export default async function HomePage() {
  const [mediaMap, copy, rooms, reviews] = await Promise.all([
    getSiteMediaMap(),
    getSiteCopy(),
    getPublishedRooms(),
    getFeaturedReviews(),
  ]);

  return (
    <>
      <Navbar transparentOverHero ctaLabel="Book Now" ctaHref="/book" />
      <main id="main-content" tabIndex={-1}>
        <HeroSection
          heroVideo={mediaMap.hero_video}
          heroPoster={mediaMap.hero_poster}
          copy={copy}
        />
        <ManifestoSection copy={copy} />
        <FullWidthInteriorSection media={mediaMap.home_fullwidth_interior} />
        <StaggeredApartmentGrid rooms={rooms} />
        <HostIntroSection media={mediaMap.host_portrait} copy={copy} />
        <TunnelParallaxSection media={mediaMap.tunnel_cutouts} copy={copy} />
        <BeliefAndRevealSection
          roundedReveal={mediaMap.rounded_reveal_feature}
          croppedStrip={mediaMap.cropped_strip_photos}
          copy={copy}
        />
        <PhilosophySection copy={copy} />
        <ReviewMarqueeSection reviews={reviews} copy={copy} />
        <LocationIntroSection media={mediaMap.location_facade} copy={copy} />
      </main>
      <Footer />
    </>
  );
}
