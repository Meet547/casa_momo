import { cacheLife, cacheTag } from "next/cache";
import { DEFAULT_DATABASE, DEFAULT_SITE_COPY } from "@/data/seed";
import { readLocalDb } from "@/lib/local-db";
import {
  createSupabasePublicClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import {
  HotelDatabase,
  Review,
  Room,
  SiteCopy,
  SiteMediaSlot,
} from "@/types/hotel";

async function fetchDatabaseRaw(): Promise<HotelDatabase> {
  if (!isSupabaseServerConfigured()) {
    return readLocalDb();
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return readLocalDb();
  }

  try {
    const [mediaRes, roomsRes, reviewsRes, settingsRes] = await Promise.all([
      supabase.from("site_media").select("*").order("slot_key"),
      supabase
        .from("rooms")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("reviews")
        .select("*")
        .eq("is_featured", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("site_settings")
        .select("*")
        .eq("key", "site_copy")
        .maybeSingle(),
    ]);

    const site_media =
      mediaRes.data && mediaRes.data.length > 0
        ? (mediaRes.data as SiteMediaSlot[])
        : DEFAULT_DATABASE.site_media;

    const site_copy: SiteCopy = {
      ...DEFAULT_SITE_COPY,
      ...((settingsRes.data?.data as Partial<SiteCopy> | undefined) || {}),
    };

    const rooms =
      roomsRes.data && roomsRes.data.length > 0
        ? (roomsRes.data as Room[])
        : DEFAULT_DATABASE.rooms;

    const reviews =
      reviewsRes.data && reviewsRes.data.length > 0
        ? (reviewsRes.data as Review[])
        : DEFAULT_DATABASE.reviews;

    return { site_media, site_copy, rooms, reviews };
  } catch {
    return readLocalDb();
  }
}

export async function getHotelDatabase(): Promise<HotelDatabase> {
  "use cache";
  cacheTag("hotel-media");
  cacheLife("max");
  return fetchDatabaseRaw();
}

export async function getSiteMediaMap(): Promise<Record<string, SiteMediaSlot>> {
  const db = await getHotelDatabase();
  return Object.fromEntries(db.site_media.map((slot) => [slot.slot_key, slot]));
}

export async function getSiteCopy(): Promise<SiteCopy> {
  const db = await getHotelDatabase();
  return db.site_copy;
}

export async function getPublishedRooms(): Promise<Room[]> {
  const db = await getHotelDatabase();
  return db.rooms
    .filter((room) => room.is_published)
    .sort((a, b) => a.display_order - b.display_order);
}

export async function getRoomBySlug(slug: string): Promise<Room | null> {
  const rooms = await getPublishedRooms();
  return rooms.find((room) => room.slug === slug) ?? null;
}

export async function getFeaturedReviews(): Promise<Review[]> {
  const db = await getHotelDatabase();
  return db.reviews
    .filter((review) => review.is_featured)
    .sort((a, b) => a.display_order - b.display_order);
}
