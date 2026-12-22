"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Room } from "@/types/hotel";
import { StaggeredApartmentGrid } from "@/components/apartments/StaggeredApartmentGrid";

const CATEGORIES: ("All" | Room["category"])[] = [
  "All",
  "Boutique",
  "Loft",
  "Garden",
  "Urban",
];

export function ApartmentsFilterClient({ rooms }: { rooms: Room[] }) {
  const [selected, setSelected] = useState<"All" | Room["category"]>("All");

  const filtered =
    selected === "All"
      ? rooms
      : rooms.filter((room) => room.category === selected);

  return (
    <div>
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 pt-4">
        <div
          role="group"
          aria-label="Filter apartments by type"
          className="flex flex-wrap items-center gap-2"
        >
          {CATEGORIES.map((cat) => {
            const active = selected === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(cat)}
                className={`rounded-[2px] px-4 py-2 text-[13px] md:text-[14px] min-h-[40px] transition-all duration-200 cursor-pointer ${
                  active
                    ? "bg-[#FFF0CA] text-[#0E1201] font-medium"
                    : "bg-[#151A03] text-[#FFF0CA]/75 border border-[#FFF0CA]/15 hover:border-[#FFF0CA]/40 hover:text-[#FFF0CA]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={selected}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <StaggeredApartmentGrid rooms={filtered} showSectionHeader={false} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
