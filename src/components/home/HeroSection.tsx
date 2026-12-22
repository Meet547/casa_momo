"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WaveButton } from "@/components/ui/WaveButton";
import { SiteCopy, SiteMediaSlot } from "@/types/hotel";
import { DEFAULT_SITE_COPY } from "@/data/seed";

gsap.registerPlugin(ScrollTrigger);

// Module-scoped flag: resets on every full browser load/refresh, skips wait on SPA back-nav
let hasPlayedHeroPreloader = false;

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

  const [progress, setProgress] = useState(8);
  const [introPhase, setIntroPhase] = useState<"loading" | "reveal" | "done">(
    "loading"
  );

  // Silky 60fps rAF preloader + explicit Safari/Chrome autoplay enforcement
  useEffect(() => {
    const vid = videoElRef.current;
    if (vid) {
      vid.muted = true;
      vid.defaultMuted = true;
      vid.playsInline = true;
      vid.play().catch(() => {});
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || hasPlayedHeroPreloader) {
      hasPlayedHeroPreloader = true;
      const id = window.setTimeout(() => {
        setProgress(100);
        setIntroPhase("done");
      }, 0);
      return () => window.clearTimeout(id);
    }

    let cancelled = false;
    let fontsReady = false;
    let videoReady = Boolean(vid && vid.readyState >= 2);
    let current = 8;
    let target = 24;
    let rafId = 0;
    let holdTimer = 0;
    let revealTimer = 0;
    let finished = false;
    const startTime = performance.now();
    const minDurationMs = 820;
    const maxWaitMs = 2200;
    let lastTime = startTime;

    const onFontsReady = () => {
      fontsReady = true;
    };
    document.fonts.ready.then(onFontsReady);

    const onVideoReady = () => {
      videoReady = true;
      vid?.play().catch(() => {});
    };

    if (vid && !videoReady) {
      vid.addEventListener("loadedmetadata", onVideoReady, { once: true });
      vid.addEventListener("loadeddata", onVideoReady, { once: true });
      vid.addEventListener("canplay", onVideoReady, { once: true });
    }

    const step = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      const elapsed = now - startTime;

      // Compute smooth target milestone
      const timeProgress = Math.min(76, 12 + (elapsed / minDurationMs) * 64);
      if ((fontsReady && videoReady) || elapsed >= maxWaitMs) {
        target = elapsed >= minDurationMs ? 100 : Math.max(timeProgress, 88);
      } else if (fontsReady || videoReady) {
        target = Math.max(timeProgress, 78);
      } else {
        target = timeProgress;
      }

      // Exponential ease toward target so bar never jumps or stalls abruptly
      const easeRate = target === 100 ? 0.014 : 0.0085;
      current += (target - current) * Math.min(1, dt * easeRate);

      if (target === 100 && current >= 99.4 && !finished) {
        finished = true;
        current = 100;
        setProgress(100);
        hasPlayedHeroPreloader = true;

        holdTimer = window.setTimeout(() => {
          if (cancelled) return;
          setIntroPhase("reveal");
          vid?.play().catch(() => {});
          revealTimer = window.setTimeout(() => {
            if (!cancelled) setIntroPhase("done");
          }, 820);
        }, 140);
        return;
      }

      setProgress(current);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(holdTimer);
      window.clearTimeout(revealTimer);
      vid?.removeEventListener("loadedmetadata", onVideoReady);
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

  const videoSrc = heroVideo?.url || "/media/hero-teaser.mp4";
  const posterSrc = heroPoster?.url || "/media/hero-interior.png";
  const videoPosition = heroVideo?.focal_point || "50% 50%";
  const videoExpanded = introPhase === "reveal" || introPhase === "done";
  const chromeVisible = introPhase === "reveal" || introPhase === "done";
  const displayPercent = Math.min(100, Math.round(progress));

  return (
    <section
      ref={sectionRef}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#0E1201]"
    >
      {/* Unclipped Native Video Layer (Never blocked by Safari clip-path compositing) */}
      <div
        ref={videoWrapRef}
        className="absolute inset-0 transform-gpu will-change-transform"
      >
        <div
          className={`h-full w-full transform-gpu transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            videoExpanded ? "scale-100" : "scale-[1.06]"
          }`}
        >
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
      </div>

      {/* Full-Viewport Connected Preloader Curtain (sits cleanly above Navbar until reveal) */}
      <AnimatePresence>
        {!videoExpanded && (
          <motion.div
            role="status"
            aria-label="Loading Aura Nest experience"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
            }}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-5 bg-[#0E1201] px-6"
          >
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -8,
                transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
              }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[32px] md:text-[42px] tracking-[0.04em] text-[#FFF0CA]"
            >
              AURA NEST
            </motion.span>
            <motion.div
              exit={{
                opacity: 0,
                scaleX: 0.92,
                transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
              }}
              className="flex flex-col items-center gap-3"
            >
              <div className="w-52 md:w-64 h-[1px] bg-[#FFF0CA]/20 overflow-hidden">
                <div
                  className="h-full w-full origin-left bg-[#FFF0CA] will-change-transform"
                  style={{ transform: `scaleX(${progress / 100})` }}
                />
              </div>
              <span className="text-[11px] tracking-[0.18em] uppercase text-[#FFF0CA]/75 tabular-nums">
                {displayPercent}% · Mumbai
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Split Diagonal EL PACRE Serif AURA / NEST Wordmark + Bottom-Left H1 & CTA */}
      <div className="relative z-20 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-5 pt-16 pb-8 md:px-12 md:pt-8 md:pb-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={chromeVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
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
            initial={{ opacity: 0, y: 20 }}
            animate={chromeVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.75, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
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
            initial={{ opacity: 0, y: 24 }}
            animate={chromeVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.8, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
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
