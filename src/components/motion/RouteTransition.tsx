"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

export function RouteTransition() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (pathname?.startsWith("/admin")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const startTimer = window.setTimeout(() => setTransitioning(true), 0);
    const endTimer = window.setTimeout(() => setTransitioning(false), 360);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname]);

  return (
    <AnimatePresence>
      {transitioning && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.9 }}
          animate={{ opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.38, ease: [0, 0.75, 0.25, 0.98] }}
          className="pointer-events-none fixed inset-0 z-[68] flex items-center justify-center bg-[#0E1201]"
        >
          <span className="font-display text-[32px] tracking-[0.06em] text-[#FFF0CA]/80">
            AURA NEST
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
