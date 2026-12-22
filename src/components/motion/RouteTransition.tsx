"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

export function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const [curtainOpen, setCurtainOpen] = useState(false);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (pathname?.startsWith("/admin")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

    const startTimer = window.setTimeout(() => setCurtainOpen(true), 0);
    const endTimer = window.setTimeout(() => setCurtainOpen(false), 480);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname]);

  return (
    <>
      <AnimatePresence>
        {curtainOpen && (
          <motion.div
            aria-hidden="true"
            initial={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            exit={{
              clipPath: "inset(0% 0% 100% 0%)",
              opacity: 0.9,
              transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1] },
            }}
            className="pointer-events-none fixed inset-0 z-[68] flex flex-col items-center justify-center gap-3 bg-[#0E1201]"
          >
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0, 0.75, 0.25, 0.98] }}
              className="font-display text-[38px] md:text-[52px] tracking-[0.04em] text-[#FFF0CA]"
            >
              AURA NEST
            </motion.span>
            <div className="w-24 h-[1px] bg-[#FFF0CA]/30" />
          </motion.div>
        )}
      </AnimatePresence>

      {children}
    </>
  );
}
