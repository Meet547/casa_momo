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

  const available = rooms
    .filter((room) => room.max_guests >= guests)
    .map((room) => {
      const rate = room.nightly_rate_inr ?? 16500;
      const subtotal = rate * nights;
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
        nights,
        cleaning_fee_inr: cleaningFee,
        gst_inr: gst,
        total_inr: subtotal + cleaningFee + gst,
        available: true,
        pms_provider: process.env.SMOOBU_API_KEY ? "Smoobu Live" : "Aura Nest Direct",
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

    const confirmationCode = `AN-${Math.random()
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
        "Reservation hold confirmed. Our Mumbai concierge will send check-in details and UPI / Razorpay / Stripe payment link shortly.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid booking request." },
      { status: 400 }
    );
  }
}
