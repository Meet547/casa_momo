"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Check, Calendar, Users } from "lucide-react";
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
  cover_image_url: string;
  cover_focal_point: string;
  nightly_rate_eur: number;
  nights: number;
  cleaning_fee_eur: number;
  city_tax_eur: number;
  total_eur: number;
  available: boolean;
  pms_provider: string;
}

function addDays(base: Date, days: number) {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + days);
  return copy.toISOString().split("T")[0];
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
    initialRooms.map((room) => ({
      slug: room.slug,
      name: room.name,
      category: room.category,
      area_sqm: room.area_sqm,
      max_guests: room.max_guests,
      has_parking: room.has_parking,
      location_label: room.location_label,
      cover_image_url: room.cover_image_url,
      cover_focal_point: room.cover_focal_point,
      nightly_rate_eur: room.nightly_rate_eur,
      nights: 3,
      cleaning_fee_eur: 65,
      city_tax_eur: 15,
      total_eur: room.nightly_rate_eur * 3 + 65 + 15,
      available: true,
      pms_provider: "Aura Nest Direct",
    }))
  );

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedStay, setSelectedStay] = useState<AvailabilityResult | null>(
    null
  );
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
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
    <div className="space-y-12">
      {/* Date & Guest Search Bar */}
      <search>
        <form
          onSubmit={runSearch}
          className="grid grid-cols-1 gap-4 rounded-[12px] border border-[#FFF0CA]/15 bg-[#151A03] p-5 md:grid-cols-12 md:items-end md:p-7"
        >
          <div className="md:col-span-4 space-y-2">
            <label
              htmlFor="arrival"
              className="flex items-center gap-2 text-[13px] uppercase tracking-[0.06em] text-[#FFF0CA]/65"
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
              className="w-full min-h-[48px] rounded-[6px] border border-[#FFF0CA]/20 bg-[#0E1201] px-4 text-[16px] text-[#FFF0CA]"
            />
          </div>

          <div className="md:col-span-4 space-y-2">
            <label
              htmlFor="departure"
              className="flex items-center gap-2 text-[13px] uppercase tracking-[0.06em] text-[#FFF0CA]/65"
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
              className="w-full min-h-[48px] rounded-[6px] border border-[#FFF0CA]/20 bg-[#0E1201] px-4 text-[16px] text-[#FFF0CA]"
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label
              htmlFor="guests"
              className="flex items-center gap-2 text-[13px] uppercase tracking-[0.06em] text-[#FFF0CA]/65"
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              Guests
            </label>
            <select
              id="guests"
              name="guests"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full min-h-[48px] rounded-[6px] border border-[#FFF0CA]/20 bg-[#0E1201] px-4 text-[16px] text-[#FFF0CA]"
            >
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <WaveButton
              type="submit"
              label={loading ? "Checking..." : "Search"}
              variant="light"
              size="md"
              className="w-full"
            />
          </div>
        </form>
      </search>

      {/* Live Availability List */}
      <div className="space-y-6" aria-live="polite">
        <div className="flex items-center justify-between text-[14px] text-[#FFF0CA]/65">
          <span>
            Showing {results.length} available apartment
            {results.length === 1 ? "" : "s"} for {guests} guest
            {guests === 1 ? "" : "s"}
          </span>
          <span>Best Direct Rate · No Booking Fees</span>
        </div>

        {results.length === 0 ? (
          <div className="rounded-[10px] border border-[#FFF0CA]/15 bg-[#151A03] p-10 text-center">
            <p className="text-[18px] text-[#FFF0CA]">
              No single apartment fits {guests} guests with these filters.
            </p>
            <p className="mt-2 text-[14px] text-[#FFF0CA]/65">
              Adjust your guest count or reach out directly at office@auranest.at
              to book neighboring suites.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {results.map((item) => {
              const isHighlighted = item.slug === preselectedSlug;
              return (
                <article
                  key={item.slug}
                  className={`grid grid-cols-1 md:grid-cols-12 gap-6 rounded-[10px] border p-4 md:p-6 transition-colors ${
                    isHighlighted
                      ? "border-[#BC6F45] bg-[#191F05]"
                      : "border-[#FFF0CA]/15 bg-[#151A03]"
                  }`}
                >
                  <div className="md:col-span-4 relative aspect-[4/3] overflow-hidden rounded-[6px] bg-[#0E1201]">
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

                  <div className="md:col-span-5 flex flex-col justify-between py-1">
                    <div>
                      <div className="flex items-center gap-3 text-[12px] uppercase tracking-[0.08em] text-[#BC6F45]">
                        <span>{item.category}</span>
                        <span>·</span>
                        <span>{item.pms_provider}</span>
                      </div>
                      <h2 className="mt-1.5 text-[24px] md:text-[29px] font-normal text-[#FFF0CA]">
                        <Link
                          href={`/apartments/${item.slug}`}
                          className="hover:underline"
                        >
                          {item.name}
                        </Link>
                      </h2>
                      <p className="mt-1 text-[14px] text-[#FFF0CA]/60">
                        {item.location_label}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3 text-[13px] text-[#FFF0CA]/80">
                      <span>{item.area_sqm} m²</span>
                      <span>·</span>
                      <span>Max {item.max_guests} Guests</span>
                      {item.has_parking && (
                        <>
                          <span>·</span>
                          <span>Free Parking</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-3 flex flex-col justify-between md:items-end md:text-right border-t md:border-t-0 md:border-l border-[#FFF0CA]/10 pt-4 md:pt-1 md:pl-6">
                    <div>
                      <p className="text-[28px] font-normal text-[#FFF0CA]">
                        €{item.total_eur}
                      </p>
                      <p className="text-[13px] text-[#FFF0CA]/55">
                        €{item.nightly_rate_eur} / night × {item.nights} nights
                      </p>
                      <p className="text-[12px] text-[#FFF0CA]/45 mt-0.5">
                        Incl. €{item.cleaning_fee_eur} cleaning & €
                        {item.city_tax_eur} Graz city tax
                      </p>
                    </div>

                    <div className="mt-5 w-full md:w-auto">
                      <WaveButton
                        type="button"
                        onClick={() => openCheckout(item)}
                        label="Check dates"
                        variant="primary"
                        size="md"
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

      {/* Native <dialog> Direct Booking / PMS Checkout Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="checkout-dialog-title"
        className="m-auto w-full max-w-lg rounded-[12px] border border-[#FFF0CA]/20 bg-[#0E1201] p-6 md:p-8 text-[#FFF0CA] shadow-2xl"
      >
        {selectedStay && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#FFF0CA]/15 pb-4">
              <div>
                <p className="text-[12px] uppercase tracking-[0.08em] text-[#BC6F45]">
                  Direct Reservation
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
                className="rounded-full border border-[#FFF0CA]/20 px-3 py-1.5 text-[13px] text-[#FFF0CA]/80 hover:text-[#FFF0CA] cursor-pointer"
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
                  <p className="text-[13px] uppercase tracking-[0.08em] text-[#BC6F45]">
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
                  className="w-full rounded-full bg-[#FFF0CA] py-3 text-[15px] font-medium text-[#0E1201] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="rounded-[8px] bg-[#151A03] p-4 text-[14px] space-y-1.5 border border-[#FFF0CA]/10">
                  <div className="flex justify-between text-[#FFF0CA]/75">
                    <span>
                      €{selectedStay.nightly_rate_eur} × {selectedStay.nights}{" "}
                      nights
                    </span>
                    <span>
                      €{selectedStay.nightly_rate_eur * selectedStay.nights}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#FFF0CA]/75">
                    <span>Final cleaning</span>
                    <span>€{selectedStay.cleaning_fee_eur}</span>
                  </div>
                  <div className="flex justify-between text-[#FFF0CA]/75">
                    <span>Graz city tax</span>
                    <span>€{selectedStay.city_tax_eur}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#FFF0CA]/10 text-[16px] font-medium text-[#FFF0CA]">
                    <span>Total</span>
                    <span>€{selectedStay.total_eur}</span>
                  </div>
                </div>

                <div className="space-y-2">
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
                    placeholder="Elena Gruber"
                    className="w-full min-h-[48px] rounded-[6px] border border-[#FFF0CA]/20 bg-[#151A03] px-4 text-[16px] text-[#FFF0CA]"
                  />
                </div>

                <div className="space-y-2">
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
                    placeholder="elena@example.com"
                    className="w-full min-h-[48px] rounded-[6px] border border-[#FFF0CA]/20 bg-[#151A03] px-4 text-[16px] text-[#FFF0CA]"
                  />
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
                      : `Reserve Stay · €${selectedStay.total_eur}`
                  }
                  variant="light"
                  size="lg"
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
