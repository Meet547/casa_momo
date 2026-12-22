"use server";

import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { cookies } from "next/headers";
import fs from "node:fs/promises";
import path from "node:path";
import { readLocalDb, writeLocalDb } from "@/lib/local-db";
import {
  createSupabaseAuthServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { Review, Room, SiteCopy, SiteMediaSlot } from "@/types/hotel";

const DEMO_ADMIN_COOKIE = "aura_nest_demo_admin";

async function requireAdminSession() {
  if (isSupabaseServerConfigured()) {
    const supabase = await createSupabaseAuthServerClient();
    const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
    if (!data.user) {
      throw new Error("Unauthorized: Please sign in to save changes.");
    }
    return { mode: "supabase" as const, supabase: supabase! };
  }

  const cookieStore = await cookies();
  if (cookieStore.get(DEMO_ADMIN_COOKIE)?.value !== "authenticated") {
    throw new Error("Unauthorized: Please sign in to the Admin Studio first.");
  }
  return { mode: "local" as const, supabase: null };
}

function invalidateHotelCache() {
  updateTag("hotel-media");
  revalidateTag("hotel-media", "max");
  revalidatePath("/", "layout");
}

export async function signInDemoAdmin(passcode: string) {
  const expected = process.env.DEMO_ADMIN_PASSCODE || "auranest";
  if (passcode.trim().toLowerCase() !== expected.toLowerCase()) {
    return { ok: false, error: "Invalid studio passcode. Hint: auranest" };
  }
  const cookieStore = await cookies();
  cookieStore.set(DEMO_ADMIN_COOKIE, "authenticated", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return { ok: true };
}

export async function signOutAdmin() {
  if (isSupabaseServerConfigured()) {
    const supabase = await createSupabaseAuthServerClient();
    await supabase?.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_ADMIN_COOKIE);
  return { ok: true };
}

export async function uploadMediaAsset(formData: FormData): Promise<{
  ok: boolean;
  url?: string;
  error?: string;
}> {
  try {
    const session = await requireAdminSession();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "uploads").replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    );

    if (!(file instanceof File)) {
      return { ok: false, error: "No valid file provided." };
    }

    const safeName = file.name
      .toLowerCase()
      .replace(/[^a-z0-9.-]/g, "-")
      .replace(/-+/g, "-");
    const filename = `${Date.now()}-${safeName}`;

    if (session.mode === "supabase") {
      const storagePath = `${folder}/${filename}`;
      const arrayBuffer = await file.arrayBuffer();
      const { error } = await session.supabase.storage
        .from("hotel-assets")
        .upload(storagePath, arrayBuffer, {
          contentType: file.type || "image/webp",
          upsert: true,
        });

      if (error) {
        return { ok: false, error: error.message };
      }

      const { data: publicUrlData } = session.supabase.storage
        .from("hotel-assets")
        .getPublicUrl(storagePath);

      return { ok: true, url: publicUrlData.publicUrl };
    }

    // Local fallback storage in public/uploads/
    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
    await fs.mkdir(uploadDir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(uploadDir, filename), buffer);

    return { ok: true, url: `/uploads/${folder}/${filename}` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Upload failed",
    };
  }
}

export async function saveSiteCopy(copy: SiteCopy): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const session = await requireAdminSession();
    const updatedCopy: SiteCopy = {
      ...copy,
      updated_at: new Date().toISOString(),
    };

    if (session.mode === "supabase") {
      const { error } = await session.supabase
        .from("site_settings")
        .upsert(
          {
            key: "site_copy",
            data: updatedCopy,
            updated_at: updatedCopy.updated_at,
          },
          { onConflict: "key" }
        );
      if (error) return { ok: false, error: error.message };
    } else {
      const db = await readLocalDb();
      db.site_copy = updatedCopy;
      await writeLocalDb(db);
    }

    invalidateHotelCache();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save site copy",
    };
  }
}

export async function saveSiteMediaSlot(slot: SiteMediaSlot): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const session = await requireAdminSession();
    const updatedSlot: SiteMediaSlot = {
      ...slot,
      updated_at: new Date().toISOString(),
    };

    if (session.mode === "supabase") {
      const { error } = await session.supabase
        .from("site_media")
        .upsert(updatedSlot, { onConflict: "slot_key" });
      if (error) return { ok: false, error: error.message };
    } else {
      const db = await readLocalDb();
      const idx = db.site_media.findIndex(
        (s) => s.slot_key === updatedSlot.slot_key
      );
      if (idx >= 0) {
        db.site_media[idx] = updatedSlot;
      } else {
        db.site_media.push(updatedSlot);
      }
      await writeLocalDb(db);
    }

    invalidateHotelCache();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save media slot",
    };
  }
}

export async function saveRoom(room: Room): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const session = await requireAdminSession();
    const updatedRoom: Room = {
      ...room,
      updated_at: new Date().toISOString(),
    };

    if (session.mode === "supabase") {
      const { error } = await session.supabase
        .from("rooms")
        .upsert(updatedRoom, { onConflict: "slug" });
      if (error) return { ok: false, error: error.message };
    } else {
      const db = await readLocalDb();
      const idx = db.rooms.findIndex((r) => r.slug === updatedRoom.slug);
      if (idx >= 0) {
        db.rooms[idx] = updatedRoom;
      } else {
        db.rooms.push(updatedRoom);
      }
      await writeLocalDb(db);
    }

    invalidateHotelCache();
    revalidatePath(`/apartments/${updatedRoom.slug}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save room",
    };
  }
}

export async function saveReview(review: Review): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const session = await requireAdminSession();

    if (session.mode === "supabase") {
      const { error } = await session.supabase
        .from("reviews")
        .upsert(review, { onConflict: "id" });
      if (error) return { ok: false, error: error.message };
    } else {
      const db = await readLocalDb();
      const idx = db.reviews.findIndex((r) => r.id === review.id);
      if (idx >= 0) {
        db.reviews[idx] = review;
      } else {
        db.reviews.push(review);
      }
      await writeLocalDb(db);
    }

    invalidateHotelCache();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save review",
    };
  }
}

export async function deleteReview(id: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const session = await requireAdminSession();
    if (session.mode === "supabase") {
      const { error } = await session.supabase
        .from("reviews")
        .delete()
        .eq("id", id);
      if (error) return { ok: false, error: error.message };
    } else {
      const db = await readLocalDb();
      db.reviews = db.reviews.filter((r) => r.id !== id);
      await writeLocalDb(db);
    }

    invalidateHotelCache();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete review",
    };
  }
}
