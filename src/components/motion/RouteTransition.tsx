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

    const startTimer = window.setTimeout(() => setCurtainOpen(true), 0);
    const endTimer = window.setTimeout(() => setCurtainOpen(false), 210);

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
            initial={{ opacity: 0.94 }}
            animate={{ opacity: 0.94 }}
            exit={{
              opacity: 0,
              transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
            }}
            className="pointer-events-none fixed inset-0 z-[68] flex items-center justify-center bg-[#0E1201]"
          >
            <span className="-translate-y-10 font-display text-[34px] md:text-[44px] tracking-[0.04em] text-[#FFF0CA]">
              AURA NEST
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {children}
    </>
  );
}
