"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WaveButton } from "@/components/ui/WaveButton";
import { SiteCopy, SiteMediaSlot } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  heroVideo?: SiteMediaSlot;
  heroPoster?: SiteMediaSlot;
  copy?: SiteCopy;
}

export function HeroSection({
  heroVideo,
  heroPoster,
  copy = DEFAULT_SITE_COPY,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const videoElRef = useRef<HTMLVideoElement>(null);

  const [progress, setProgress] = useState(12);
  const [introPhase, setIntroPhase] = useState<"loading" | "portal" | "done">(
    "loading"
  );

  // Connected preloader: listens to real document.fonts.ready + hero <video> readiness
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const id = window.setTimeout(() => {
        setProgress(100);
        setIntroPhase("done");
      }, 0);
      return () => window.clearTimeout(id);
    }

    let cancelled = false;
    let fontsReady = false;
    let videoReady = false;
    const minDoneAt = Date.now() + 450;

    const finishLoading = () => {
      if (cancelled) return;
      const wait = Math.max(0, minDoneAt - Date.now());
      window.setTimeout(() => {
        if (cancelled) return;
        setProgress(100);
        setIntroPhase("portal");
        window.setTimeout(() => {
          if (!cancelled) setIntroPhase("done");
        }, 850);
      }, wait);
    };

    const tick = window.setInterval(() => {
      setProgress((prev) => {
        const cap = fontsReady && videoReady ? 99 : fontsReady ? 85 : 68;
        if (prev >= cap) return prev;
        return Math.min(cap, prev + 11);
      });
    }, 60);

    document.fonts.ready.then(() => {
      fontsReady = true;
      if (videoReady) finishLoading();
    });

    const vid = videoElRef.current;
    const onVideoReady = () => {
      videoReady = true;
      if (fontsReady) finishLoading();
    };

    if (vid && vid.readyState >= 2) {
      videoReady = true;
    } else if (vid) {
      vid.addEventListener("loadeddata", onVideoReady, { once: true });
      vid.addEventListener("canplay", onVideoReady, { once: true });
    }

    // Safety cap so slow connections never stall the site
    const safety = window.setTimeout(() => {
      fontsReady = true;
      videoReady = true;
      finishLoading();
    }, 1250);

    return () => {
      cancelled = true;
      window.clearInterval(tick);
      window.clearTimeout(safety);
      vid?.removeEventListener("loadeddata", onVideoReady);
      vid?.removeEventListener("canplay", onVideoReady);
    };
  }, []);

  useEffect(() => {
    if (!sectionRef.current || !videoWrapRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        videoWrapRef.current,
        { scale: 1, yPercent: 0 },
        {
          scale: 1.12,
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const videoSrc =
    heroVideo?.url ||
    "https://hn1voalbgqbviafn.public.blob.vercel-storage.com/Casa-Momo-Teaser-Compressed-4.mp4";
  const posterSrc = heroPoster?.url || "/media/hero-interior.png";
  const videoPosition = heroVideo?.focal_point || "50% 50%";
  const videoExpanded = introPhase === "portal" || introPhase === "done";
  const chromeVisible = introPhase === "done";

  return (
    <section
      ref={sectionRef}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#0E1201]"
    >
      {/* Connected Centered Loading Hairline & Percentage Bar */}
      <AnimatePresence>
        {introPhase === "loading" && (
          <motion.div
            role="status"
            aria-label="Loading Aura Nest experience"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 0.96,
              transition: { duration: 0.45, ease: [0, 0.75, 0.25, 0.98] },
            }}
            className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-3.5 px-6"
          >
            <div className="w-48 md:w-56 h-[1px] bg-[#FFF0CA]/20 overflow-hidden">
              <div
                className="h-full bg-[#FFF0CA] transition-all duration-150 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[12px] tracking-[0.16em] uppercase text-[#FFF0CA]/75 tabular-nums">
              {progress}% · Mumbai
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanding Superellipse Video Portal */}
      <motion.div
        initial={{
          clipPath: "inset(38% 44% 38% 44% round 160px)",
          opacity: 0,
          scale: 1.18,
        }}
        animate={
          videoExpanded
            ? {
                clipPath: "inset(0% 0% 0% 0% round 0px)",
                opacity: 1,
                scale: 1,
              }
            : {
                clipPath: "inset(38% 44% 38% 44% round 160px)",
                opacity: 0.12,
                scale: 1.18,
              }
        }
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 will-change-[clip-path,transform,opacity]"
      >
        <div ref={videoWrapRef} className="h-full w-full will-change-transform">
          <video
            ref={videoElRef}
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={posterSrc}
            className="h-full w-full object-cover"
            style={{ objectPosition: videoPosition }}
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0E1201]/45 via-[#0E1201]/12 to-[#0E1201]/75"
        />
      </motion.div>

      {/* Split Diagonal EL PACRE Serif AURA / NEST Wordmark + Bottom-Left H1 & CTA */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-5 pt-16 pb-8 md:px-12 md:pt-8 md:pb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0, 0.75, 0.25, 0.98] }}
          className="select-none pointer-events-none pt-3 md:pt-0"
        >
          <span
            aria-hidden="true"
            className="block font-display text-[#FFF0CA] leading-[0.88] tracking-[-0.02em] text-[max(12.2vw,62px)]"
          >
            AURA
          </span>
        </motion.div>

        <div className="flex flex-col-reverse md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={chromeVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.7, ease: [0, 0.75, 0.25, 0.98] }}
            className="space-y-4 max-w-[384px] pb-1"
          >
            <h1 className="text-[20px] md:text-[28.8px] font-normal leading-[1.2] tracking-[-0.2px] text-[#FFF0CA]">
              {copy.hero_eyebrow}
            </h1>
            <WaveButton
              href="/book"
              label={copy.hero_cta_label}
              variant="light"
              size="lg"
              showArrow
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.26, ease: [0, 0.75, 0.25, 0.98] }}
            className="select-none pointer-events-none self-end"
          >
            <span
              aria-hidden="true"
              className="block font-display text-[#FFF0CA] leading-[0.88] tracking-[-0.02em] text-[max(12.2vw,62px)] text-right"
            >
              NEST
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
