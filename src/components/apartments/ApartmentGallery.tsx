"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GalleryPhoto } from "@/types/hotel";

export function ApartmentGallery({
  roomName,
  photos,
}: {
  roomName: string;
  photos: GalleryPhoto[];
}) {
  const sorted = [...photos].sort((a, b) => a.order - b.order);
  const [index, setIndex] = useState(0);

  const prev = useCallback(() => {
    setIndex((i) => (i === 0 ? sorted.length - 1 : i - 1));
  }, [sorted.length]);

  const next = useCallback(() => {
    setIndex((i) => (i === sorted.length - 1 ? 0 : i + 1));
  }, [sorted.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next]);

  if (sorted.length === 0) return null;
  const active = sorted[index] ?? sorted[0];

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[#151A03]">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0.45 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.45 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image
              src={active.url}
              alt={`${roomName} — ${active.caption}`}
              fill
              priority={index === 0}
              sizes="(max-width: 768px) 100vw, 85vw"
              unoptimized={active.url.startsWith("/uploads/")}
              className="object-cover"
              style={{ objectPosition: active.focalPoint || "50% 50%" }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Bottom Overlay Controls & Caption Switcher */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#0E1201]/85 via-[#0E1201]/40 to-transparent px-4 py-4 md:px-7 md:py-6">
          <div className="flex items-center gap-4 text-[14px] md:text-[15px] text-[#FFF0CA]">
            <span className="tabular-nums font-medium">
              {index + 1} / {sorted.length}
            </span>
            <span aria-hidden="true" className="text-[#FFF0CA]/40">
              ·
            </span>
            <span>{active.caption}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0E1201]/70 text-[#FFF0CA] border border-[#FFF0CA]/20 hover:bg-[#343520] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0E1201]/70 text-[#FFF0CA] border border-[#FFF0CA]/20 hover:bg-[#343520] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Thumbnail Strip */}
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {sorted.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setIndex(idx)}
            aria-label={`View photo ${idx + 1}: ${photo.caption}`}
            className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-[4px] border transition-all cursor-pointer ${
              idx === index
                ? "border-[#FFF0CA] opacity-100"
                : "border-transparent opacity-50 hover:opacity-80"
            }`}
          >
            <Image
              src={photo.url}
              alt=""
              fill
              sizes="96px"
              unoptimized={photo.url.startsWith("/uploads/")}
              className="object-cover"
              style={{ objectPosition: photo.focalPoint || "50% 50%" }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
