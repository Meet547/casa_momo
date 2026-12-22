import fs from "node:fs/promises";
import path from "node:path";
import { DEFAULT_DATABASE, DEFAULT_SITE_COPY } from "@/data/seed";
import { HotelDatabase } from "@/types/hotel";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "casa-momo-db.json");

export async function readLocalDb(): Promise<HotelDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<HotelDatabase>;
    return {
      site_media:
        parsed.site_media && parsed.site_media.length > 0
          ? parsed.site_media
          : DEFAULT_DATABASE.site_media,
      site_copy: {
        ...DEFAULT_SITE_COPY,
        ...(parsed.site_copy || {}),
      },
      rooms:
        parsed.rooms && parsed.rooms.length > 0
          ? parsed.rooms
          : DEFAULT_DATABASE.rooms,
      reviews:
        parsed.reviews && parsed.reviews.length > 0
          ? parsed.reviews
          : DEFAULT_DATABASE.reviews,
    };
  } catch {
    await writeLocalDb(DEFAULT_DATABASE);
    return structuredClone(DEFAULT_DATABASE);
  }
}

export async function writeLocalDb(db: HotelDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}
