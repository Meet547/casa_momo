"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Calendar, Check, ChevronDown, Users } from "lucide-react";
import { Room } from "@/types/hotel";
import { WaveButton } from "@/components/ui/WaveButton";

interface AvailabilityResult {
  slug: string;
  name: string;
  category: string;
  area_sqm: number;
  max_guests: number;
  has_parking: boolean;
  location_label: string;
  short_description: string;
  cover_image_url: string;
  cover_focal_point: string;
  nightly_rate_inr: number;
  nights: number;
  cleaning_fee_inr: number;
  gst_inr: number;
  total_inr: number;
  available: boolean;
  pms_provider: string;
}

function addDays(base: Date, days: number) {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + days);
  return copy.toISOString().split("T")[0];
}

function formatINR(amount?: number | null) {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return `₹${safe.toLocaleString("en-IN")}`;
}

export function BookingExperience({
  initialRooms,
  preselectedSlug,
}: {
  initialRooms: Room[];
  preselectedSlug?: string;
}) {
  const [arrival, setArrival] = useState(() => addDays(new Date(), 14));
  const [departure, setDeparture] = useState(() => addDays(new Date(), 17));
  const [guests, setGuests] = useState(2);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AvailabilityResult[]>(() =>
    initialRooms.map((room) => {
      const rate = room.nightly_rate_inr ?? 16500;
      const subtotal = rate * 3;
      const cleaningFee = 1500;
      const gst = Math.round(subtotal * 0.12);
      return {
        slug: room.slug,
        name: room.name,
        category: room.category,
        area_sqm: room.area_sqm,
        max_guests: room.max_guests,
        has_parking: room.has_parking,
        location_label: room.location_label,
        short_description: room.short_description,
        cover_image_url: room.cover_image_url,
        cover_focal_point: room.cover_focal_point,
        nightly_rate_inr: rate,
        nights: 3,
        cleaning_fee_inr: cleaningFee,
        gst_inr: gst,
        total_inr: subtotal + cleaningFee + gst,
        available: true,
        pms_provider: "Aura Nest Direct",
      };
    })
  );

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedStay, setSelectedStay] = useState<AvailabilityResult | null>(
    null
  );
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    code: string;
    message: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        arrival,
        departure,
        guests: String(guests),
      });
      const res = await fetch(`/api/booking?${qs.toString()}`);
      const data = await res.json();
      if (Array.isArray(data.results)) {
        setResults(data.results);
      }
    } finally {
      setLoading(false);
    }
  };

  const openCheckout = (stay: AvailabilityResult) => {
    setSelectedStay(stay);
    setConfirmation(null);
    setErrorMsg(null);
    dialogRef.current?.showModal();
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStay) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: selectedStay.slug,
          arrival,
          departure,
          guests,
          guestName,
          guestEmail,
          guestPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Unable to complete booking.");
      } else {
        setConfirmation({
          code: data.confirmationCode,
          message: data.message,
        });
      }
    } catch {
      setErrorMsg("Network error submitting booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Aligned Date & Guest Search Bar */}
      <search>
        <form
          onSubmit={runSearch}
          className="grid grid-cols-1 gap-4 rounded-[4px] border border-[#FFF0CA]/15 bg-[#151A03] p-5 md:grid-cols-12 md:items-end md:p-7"
        >
          <div className="md:col-span-4 space-y-2">
            <label
              htmlFor="arrival"
              className="flex items-center gap-2 text-[12px] uppercase tracking-[0.08em] text-[#FFF0CA]/60"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              Arrival
            </label>
            <input
              id="arrival"
              name="arrival"
              type="date"
              required
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
              style={{ colorScheme: "dark" }}
              className="w-full h-[52px] rounded-[2px] border border-[#FFF0CA]/20 bg-[#0E1201] px-4 text-[15px] text-[#FFF0CA]"
            />
          </div>

          <div className="md:col-span-4 space-y-2">
            <label
              htmlFor="departure"
              className="flex items-center gap-2 text-[12px] uppercase tracking-[0.08em] text-[#FFF0CA]/60"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              Departure
            </label>
            <input
              id="departure"
              name="departure"
              type="date"
              required
              value={departure}
              min={arrival}
              onChange={(e) => setDeparture(e.target.value)}
              style={{ colorScheme: "dark" }}
              className="w-full h-[52px] rounded-[2px] border border-[#FFF0CA]/20 bg-[#0E1201] px-4 text-[15px] text-[#FFF0CA]"
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label
              htmlFor="guests"
              className="flex items-center gap-2 text-[12px] uppercase tracking-[0.08em] text-[#FFF0CA]/60"
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              Guests
            </label>
            <div className="relative">
              <select
                id="guests"
                name="guests"
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                style={{ WebkitAppearance: "none", appearance: "none" }}
                className="w-full h-[52px] appearance-none bg-none rounded-[2px] border border-[#FFF0CA]/20 bg-[#0E1201] pl-4 pr-10 py-0 leading-[50px] text-[15px] text-[#FFF0CA]"
              >
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#FFF0CA]/60"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <WaveButton
              type="submit"
              label={loading ? "Checking..." : "Search"}
              variant="light"
              size="lg"
              showArrow
              className="w-full h-[52px]"
            />
          </div>
        </form>
      </search>

      {/* Live Availability List */}
      <div className="space-y-5" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] md:text-[14px] text-[#FFF0CA]/60 border-b border-[#FFF0CA]/10 pb-3">
          <span>
            Showing {results.length} available residence
            {results.length === 1 ? "" : "s"} for {guests} guest
            {guests === 1 ? "" : "s"}
          </span>
          <span>Best Direct INR Rate · Zero Platform Fees</span>
        </div>

        {results.length === 0 ? (
          <div className="rounded-[4px] border border-[#FFF0CA]/15 bg-[#151A03] p-10 text-center">
            <p className="text-[18px] text-[#FFF0CA]">
              No single residence fits {guests} guests with these filters.
            </p>
            <p className="mt-2 text-[14px] text-[#FFF0CA]/65">
              Adjust your guest count or reach out directly at office@auranest.in
              to book neighboring suites.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {results.map((item) => {
              const isHighlighted = item.slug === preselectedSlug;
              return (
                <article
                  key={item.slug}
                  className={`grid grid-cols-1 md:grid-cols-12 gap-6 rounded-[4px] border p-5 md:p-6 transition-colors ${
                    isHighlighted
                      ? "border-[#BC6F45] bg-[#191F05]"
                      : "border-[#FFF0CA]/15 bg-[#151A03] hover:border-[#FFF0CA]/30"
                  }`}
                >
                  <div className="md:col-span-4 relative aspect-[16/10] overflow-hidden rounded-[2px] bg-[#0E1201]">
                    <Image
                      src={item.cover_image_url}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      unoptimized={item.cover_image_url.startsWith("/uploads/")}
                      className="object-cover"
                      style={{ objectPosition: item.cover_focal_point }}
                    />
                  </div>

                  <div className="md:col-span-5 flex flex-col justify-between gap-4 py-0.5">
                    <div>
                      <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.08em] text-[#BC6F45]">
                        <span>{item.category}</span>
                        <span>·</span>
                        <span>{item.pms_provider}</span>
                      </div>
                      <h2 className="mt-1.5 text-[24px] md:text-[28px] font-normal leading-[1.15] text-[#FFF0CA]">
                        <Link
                          href={`/apartments/${item.slug}`}
                          className="hover:text-[#BC6F45] transition-colors"
                        >
                          {item.name}
                        </Link>
                      </h2>
                      <p className="mt-1 text-[13px] md:text-[14px] text-[#FFF0CA]/60">
                        {item.location_label}
                      </p>
                      <p className="mt-3 text-[14px] leading-[1.5] text-[#FFF0CA]/75 line-clamp-2">
                        {item.short_description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#FFF0CA]/85">
                      <span className="rounded-[2px] bg-[#FFF0CA]/[0.07] px-2.5 py-1">
                        {item.area_sqm} m²
                      </span>
                      <span className="rounded-[2px] bg-[#FFF0CA]/[0.07] px-2.5 py-1">
                        Max {item.max_guests} Guests
                      </span>
                      {item.has_parking && (
                        <span className="rounded-[2px] bg-[#FFF0CA]/[0.07] px-2.5 py-1">
                          Free Parking
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-3 flex flex-col justify-between md:items-end md:text-right border-t md:border-t-0 md:border-l border-[#FFF0CA]/10 pt-4 md:pt-0.5 md:pl-6">
                    <div>
                      <p className="text-[30px] md:text-[34px] font-normal leading-none tracking-[-0.02em] text-[#FFF0CA] tabular-nums">
                        {formatINR(item.total_inr)}
                      </p>
                      <p className="mt-2 text-[13px] text-[#FFF0CA]/65 tabular-nums">
                        {formatINR(item.nightly_rate_inr)} / night ×{" "}
                        {item.nights} nights
                      </p>
                      <p className="mt-1 text-[12px] text-[#FFF0CA]/45 tabular-nums">
                        Incl. {formatINR(item.cleaning_fee_inr)} hospitality &amp;{" "}
                        {formatINR(item.gst_inr)} GST (12%)
                      </p>
                    </div>

                    <div className="mt-5 w-full md:w-auto">
                      <WaveButton
                        type="button"
                        onClick={() => openCheckout(item)}
                        label="Check Dates"
                        variant="light"
                        size="md"
                        showArrow
                        className="w-full md:w-auto"
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Native <dialog> Direct Booking Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="checkout-dialog-title"
        className="m-auto w-full max-w-lg rounded-[4px] border border-[#FFF0CA]/20 bg-[#0E1201] p-6 md:p-8 text-[#FFF0CA] shadow-2xl"
      >
        {selectedStay && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#FFF0CA]/15 pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#BC6F45]">
                  Direct Reservation · Mumbai
                </p>
                <h2
                  id="checkout-dialog-title"
                  className="mt-1 text-[24px] font-normal text-[#FFF0CA]"
                >
                  {selectedStay.name}
                </h2>
                <p className="text-[13px] text-[#FFF0CA]/65 mt-1">
                  {arrival} → {departure} · {selectedStay.nights} nights ·{" "}
                  {guests} guest{guests === 1 ? "" : "s"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="rounded-[2px] border border-[#FFF0CA]/20 px-3 py-1.5 text-[13px] text-[#FFF0CA]/80 hover:text-[#FFF0CA] cursor-pointer"
              >
                Close
              </button>
            </div>

            {confirmation ? (
              <div className="space-y-5 py-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#343520] text-[#FFF0CA]">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[12px] uppercase tracking-[0.08em] text-[#BC6F45]">
                    Hold Reference: {confirmation.code}
                  </p>
                  <h3 className="mt-1 text-[22px] font-normal text-[#FFF0CA]">
                    We&apos;ve reserved your dates
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.5] text-[#FFF0CA]/75">
                    {confirmation.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className="w-full rounded-[2px] bg-[#FFF0CA] py-3 text-[15px] font-medium text-[#0E1201] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="rounded-[4px] bg-[#151A03] p-4 text-[14px] space-y-1.5 border border-[#FFF0CA]/10 tabular-nums">
                  <div className="flex justify-between text-[#FFF0CA]/75">
                    <span>
                      {formatINR(selectedStay.nightly_rate_inr)} ×{" "}
                      {selectedStay.nights} nights
                    </span>
                    <span>
                      {formatINR(
                        selectedStay.nightly_rate_inr * selectedStay.nights
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#FFF0CA]/75">
                    <span>Linen &amp; hospitality care</span>
                    <span>{formatINR(selectedStay.cleaning_fee_inr)}</span>
                  </div>
                  <div className="flex justify-between text-[#FFF0CA]/75">
                    <span>GST (12%)</span>
                    <span>{formatINR(selectedStay.gst_inr)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#FFF0CA]/10 text-[16px] font-medium text-[#FFF0CA]">
                    <span>Total Payable</span>
                    <span>{formatINR(selectedStay.total_inr)}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="guest-name"
                    className="block text-[13px] text-[#FFF0CA]/75"
                  >
                    Full name
                  </label>
                  <input
                    id="guest-name"
                    name="guestName"
                    type="text"
                    required
                    autoComplete="name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full min-h-[48px] rounded-[2px] border border-[#FFF0CA]/20 bg-[#151A03] px-4 text-[15px] text-[#FFF0CA]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="guest-email"
                      className="block text-[13px] text-[#FFF0CA]/75"
                    >
                      Email address
                    </label>
                    <input
                      id="guest-email"
                      name="guestEmail"
                      type="email"
                      required
                      autoComplete="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="priya@example.in"
                      className="w-full min-h-[48px] rounded-[2px] border border-[#FFF0CA]/20 bg-[#151A03] px-4 text-[15px] text-[#FFF0CA]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="guest-phone"
                      className="block text-[13px] text-[#FFF0CA]/75"
                    >
                      Phone (WhatsApp)
                    </label>
                    <input
                      id="guest-phone"
                      name="guestPhone"
                      type="tel"
                      autoComplete="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+91 98204 51920"
                      className="w-full min-h-[48px] rounded-[2px] border border-[#FFF0CA]/20 bg-[#151A03] px-4 text-[15px] text-[#FFF0CA]"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="text-[13px] text-[#BC6F45]">
                    {errorMsg}
                  </p>
                )}

                <WaveButton
                  type="submit"
                  disabled={submitting}
                  label={
                    submitting
                      ? "Reserving..."
                      : `Reserve Stay · ${formatINR(selectedStay.total_inr)}`
                  }
                  variant="light"
                  size="lg"
                  showArrow
                  className="w-full"
                />
              </form>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
