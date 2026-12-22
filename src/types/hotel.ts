export type MediaSectionGroup = "hero" | "editorial" | "tunnel" | "story";

export interface MediaCollectionItem {
  id: string;
  url: string;
  caption: string;
  tag?: string;
  focalPoint?: string;
}

export interface SiteMediaSlot {
  slot_key: string;
  section_group: MediaSectionGroup;
  label: string;
  media_type: "image" | "video" | "collection";
  url: string;
  focal_point: string;
  recommended_ratio: string;
  caption: string;
  items?: MediaCollectionItem[];
  updated_at?: string;
}

export interface SiteCopy {
  hero_eyebrow: string;
  hero_cta_label: string;
  manifesto_line_1: string;
  manifesto_line_2: string;
  tunnel_line_1: string;
  tunnel_line_2: string;
  host_heading: string;
  host_bio_1: string;
  host_bio_2: string;
  belief_line_1: string;
  belief_line_2: string;
  philosophy_heading: string;
  philosophy_1_title: string;
  philosophy_1_body: string;
  philosophy_2_title: string;
  philosophy_2_body: string;
  philosophy_3_title: string;
  philosophy_3_body: string;
  reviews_verified_count: string;
  reviews_booking_score: string;
  reviews_airbnb_score: string;
  locations_heading: string;
  locations_body: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  footer_copyright: string;
  instagram_url: string;
  linkedin_url: string;
  updated_at?: string;
}

export interface RoomFeatures {
  apartment_size: string;
  maximum_guests: string;
  parking: string;
  bedrooms: string;
  bed_sizes: string;
  bathrooms: string;
  balcony_garden: string;
  view: string;
  kitchen: string;
  fresh_linen: string;
  washing_machine: string;
  tv: string;
  wifi: string;
  pets_allowed: string;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  order: number;
  focalPoint?: string;
}

export interface Room {
  id: string;
  slug: string;
  name: string;
  category: "Boutique" | "Loft" | "Garden" | "Urban";
  area_sqm: number;
  max_guests: number;
  has_parking: boolean;
  nightly_rate_inr: number;
  location_label: string;
  address: string;
  maps_url: string;
  distances: { label: string; time: string }[];
  short_description: string;
  long_description: string;
  features: RoomFeatures;
  cover_image_url: string;
  cover_focal_point: string;
  gallery: GalleryPhoto[];
  display_order: number;
  is_published: boolean;
  updated_at?: string;
}

export interface Review {
  id: string;
  guest_name: string;
  stay_label: string;
  rating: number;
  platform: "Booking.com" | "Airbnb" | "Google";
  quote: string;
  stay_date: string;
  is_featured: boolean;
  display_order: number;
}

export interface HotelDatabase {
  site_media: SiteMediaSlot[];
  site_copy: SiteCopy;
  rooms: Room[];
  reviews: Review[];
}

export const ROOM_FEATURE_LABELS: { key: keyof RoomFeatures; label: string }[] = [
  { key: "apartment_size", label: "Apartment Size" },
  { key: "maximum_guests", label: "Maximum Guests" },
  { key: "parking", label: "Parking" },
  { key: "bedrooms", label: "Bedrooms" },
  { key: "bed_sizes", label: "Bed Sizes" },
  { key: "bathrooms", label: "Bathrooms" },
  { key: "balcony_garden", label: "Balcony/Garden" },
  { key: "view", label: "View" },
  { key: "kitchen", label: "Kitchen" },
  { key: "fresh_linen", label: "Fresh Linen" },
  { key: "washing_machine", label: "Washing machine" },
  { key: "tv", label: "TV" },
  { key: "wifi", label: "Wi-Fi" },
  { key: "pets_allowed", label: "Pets allowed" },
];
