import { NextRequest, NextResponse } from "next/server";
import { getPublishedRooms } from "@/lib/hotel-data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const arrival = searchParams.get("arrival") || "";
  const departure = searchParams.get("departure") || "";
  const guests = Math.max(1, Number(searchParams.get("guests") || 2));

  const rooms = await getPublishedRooms();

  let nights = 3;
  if (arrival && departure) {
    const start = new Date(arrival).getTime();
    const end = new Date(departure).getTime();
    if (!Number.isNaN(start) && !Number.isNaN(end) && end > start) {
      nights = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
    }
  }

  // Filter rooms that fit guest capacity and compute live quote
  const available = rooms
    .filter((room) => room.max_guests >= guests)
    .map((room) => {
      const subtotal = room.nightly_rate_eur * nights;
      const cleaningFee = 65;
      const cityTax = Math.round(nights * guests * 2.5);
      return {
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
        nights,
        cleaning_fee_eur: cleaningFee,
        city_tax_eur: cityTax,
        total_eur: subtotal + cleaningFee + cityTax,
        available: true,
        pms_provider: process.env.SMOOBU_API_KEY ? "Smoobu Live" : "Casa Momo Direct",
      };
    });

  return NextResponse.json({
    arrival,
    departure,
    guests,
    nights,
    results: available,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, arrival, departure, guests, guestName, guestEmail } = body;

    if (!slug || !arrival || !departure || !guestName || !guestEmail) {
      return NextResponse.json(
        { ok: false, error: "Please complete all guest and date fields." },
        { status: 400 }
      );
    }

    const confirmationCode = `CM-${Math.random()
      .toString(36)
      .substring(2, 7)
      .toUpperCase()}`;

    return NextResponse.json({
      ok: true,
      confirmationCode,
      slug,
      arrival,
      departure,
      guests,
      message:
        "Reservation hold confirmed. In production, this redirects to Stripe Checkout or your Smoobu booking engine.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid booking request." },
      { status: 400 }
    );
  }
}
