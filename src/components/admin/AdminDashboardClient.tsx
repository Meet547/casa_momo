"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  Home,
  Image as ImageIcon,
  Layers,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import {
  HotelDatabase,
  MediaCollectionItem,
  ROOM_FEATURE_LABELS,
  Review,
  Room,
  SiteCopy,
  SiteMediaSlot,
} from "@/types/hotel";
import {
  deleteReview,
  saveReview,
  saveRoom,
  saveSiteCopy,
  saveSiteMediaSlot,
  signOutAdmin,
  uploadMediaAsset,
} from "@/app/actions/media";
import { compressToWebP } from "@/lib/compress-image";
import { MediaUploadFocalEditor } from "@/components/admin/MediaUploadFocalEditor";
import { SortableGalleryManager } from "@/components/admin/SortableGalleryManager";

type TabId = "copy" | "media" | "tunnel" | "rooms" | "reviews";

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "copy", label: "Texts & Copy", icon: FileText },
  { id: "media", label: "Hero & Editorial Media", icon: ImageIcon },
  { id: "tunnel", label: "Tunnel & Collections", icon: Layers },
  { id: "rooms", label: "Apartments", icon: Home },
  { id: "reviews", label: "Reviews & Preview", icon: Star },
];

export function AdminDashboardClient({
  initialDb,
  supabaseEnabled,
}: {
  initialDb: HotelDatabase;
  supabaseEnabled: boolean;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("copy");
  const [copy, setCopy] = useState<SiteCopy>(initialDb.site_copy);
  const [slots, setSlots] = useState<SiteMediaSlot[]>(initialDb.site_media);
  const [rooms, setRooms] = useState<Room[]>(initialDb.rooms);
  const [reviews, setReviews] = useState<Review[]>(initialDb.reviews);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialDb.rooms[0]?.slug || "boutique-n1"
  );
  const [previewRoute, setPreviewRoute] = useState<string>("/");
  const [previewNonce, setPreviewNonce] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const updateCopyField = (key: keyof SiteCopy, value: string) => {
    setCopy((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveCopy = async () => {
    setSavingKey("site-copy");
    const res = await saveSiteCopy(copy);
    setSavingKey(null);
    if (res.ok) {
      setPreviewNonce((n) => n + 1);
      notify("All website texts & contact details published live.");
      router.refresh();
    } else {
      notify(res.error || "Failed to save site copy.");
    }
  };

  const getSlot = (key: string) => slots.find((s) => s.slot_key === key);

  const updateSlotLocal = (key: string, patch: Partial<SiteMediaSlot>) => {
    setSlots((prev) =>
      prev.map((s) => (s.slot_key === key ? { ...s, ...patch } : s))
    );
  };

  const handleSaveSlot = async (key: string) => {
    const slot = getSlot(key);
    if (!slot) return;
    setSavingKey(key);
    const res = await saveSiteMediaSlot(slot);
    setSavingKey(null);
    if (res.ok) {
      setPreviewNonce((n) => n + 1);
      notify(`Saved "${slot.label}" and revalidated live site.`);
      router.refresh();
    } else {
      notify(res.error || "Failed to save slot.");
    }
  };

  const activeRoom = rooms.find((r) => r.slug === selectedSlug) || rooms[0];

  const updateActiveRoom = (patch: Partial<Room>) => {
    if (!activeRoom) return;
    setRooms((prev) =>
      prev.map((r) => (r.slug === activeRoom.slug ? { ...r, ...patch } : r))
    );
  };

  const handleSaveRoom = async () => {
    if (!activeRoom) return;
    setSavingKey(`room-${activeRoom.slug}`);
    const res = await saveRoom(activeRoom);
    setSavingKey(null);
    if (res.ok) {
      setPreviewNonce((n) => n + 1);
      notify(`Saved "${activeRoom.name}" and revalidated live pages.`);
      router.refresh();
    } else {
      notify(res.error || "Failed to save apartment.");
    }
  };

  const handleCreateRoom = () => {
    const num = rooms.length + 1;
    const slug = `suite-n${num}`;
    const newRoom: Room = {
      ...rooms[0],
      id: `room-${crypto.randomUUID()}`,
      slug,
      name: `Suite N°${num}`,
      display_order: num,
    };
    setRooms((prev) => [...prev, newRoom]);
    setSelectedSlug(slug);
    notify(`Created draft "${newRoom.name}". Click Save Apartment to publish.`);
  };

  const handleCollectionUpload = async (
    slotKey: string,
    itemId: string,
    file: File
  ) => {
    const compressed = await compressToWebP(file);
    const fd = new FormData();
    fd.append("file", compressed.file);
    fd.append("folder", slotKey);
    const uploaded = await uploadMediaAsset(fd);
    if (uploaded.ok && uploaded.url) {
      const slot = getSlot(slotKey);
      if (!slot) return;
      const items = (slot.items || []).map((it) =>
        it.id === itemId ? { ...it, url: uploaded.url! } : it
      );
      updateSlotLocal(slotKey, { items });
      notify("Image compressed to WebP & staged. Click Save Collection.");
    }
  };

  const handleAddCollectionItem = (slotKey: string) => {
    const slot = getSlot(slotKey);
    if (!slot) return;
    const nextItem: MediaCollectionItem = {
      id: `item-${crypto.randomUUID()}`,
      url: "/media/cutouts/cognac-chair.jpg",
      caption: "New Curated Object",
      tag: "Design",
    };
    updateSlotLocal(slotKey, { items: [...(slot.items || []), nextItem] });
  };

  const handleSaveReview = async (rev: Review) => {
    setSavingKey(`rev-${rev.id}`);
    const res = await saveReview(rev);
    setSavingKey(null);
    if (res.ok) {
      setPreviewNonce((n) => n + 1);
      notify(`Saved review from ${rev.guest_name}.`);
      router.refresh();
    } else {
      notify(res.error || "Failed to save review.");
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await deleteReview(id);
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      notify("Review deleted.");
      router.refresh();
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    router.refresh();
  };

  const renderTextField = (
    label: string,
    fieldKey: keyof SiteCopy,
    multiline = false
  ) => (
    <div key={fieldKey} className="space-y-1.5">
      <label
        htmlFor={`copy-${fieldKey}`}
        className="block text-[12px] uppercase tracking-[0.06em] text-[#FFF0CA]/60"
      >
        {label}
      </label>
      {multiline ? (
        <textarea
          id={`copy-${fieldKey}`}
          rows={3}
          value={copy[fieldKey] || ""}
          onChange={(e) => updateCopyField(fieldKey, e.target.value)}
          className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3.5 py-2.5 text-[14px] text-[#FFF0CA] leading-[1.5]"
        />
      ) : (
        <input
          id={`copy-${fieldKey}`}
          type="text"
          value={copy[fieldKey] || ""}
          onChange={(e) => updateCopyField(fieldKey, e.target.value)}
          className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3.5 py-2.5 text-[14px] text-[#FFF0CA]"
        />
      )}
    </div>
  );

  const renderSlotCard = (slotKey: string, folder: string) => {
    const slot = getSlot(slotKey);
    if (!slot) return null;
    return (
      <div
        key={slot.slot_key}
        className="rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FFF0CA]/10 pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#BC6F45]">
              {slot.slot_key} · {slot.recommended_ratio}
            </p>
            <h3 className="text-[20px] font-normal text-[#FFF0CA]">
              {slot.label}
            </h3>
          </div>
          <button
            type="button"
            disabled={savingKey === slot.slot_key}
            onClick={() => handleSaveSlot(slot.slot_key)}
            className="inline-flex items-center gap-2 rounded-[2px] bg-[#FFF0CA] px-4 py-2 text-[13px] font-medium text-[#0E1201] hover:bg-[#f2dca4] cursor-pointer disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {savingKey === slot.slot_key ? "Publishing..." : "Save & Publish"}
            </span>
          </button>
        </div>

        <MediaUploadFocalEditor
          label="Preview & Focal Point (click photo to reposition)"
          url={slot.url}
          focalPoint={slot.focal_point}
          ratioLabel={slot.recommended_ratio}
          mediaType={slot.media_type}
          folder={folder}
          onChangeUrl={(url) => updateSlotLocal(slot.slot_key, { url })}
          onChangeFocalPoint={(focal_point) =>
            updateSlotLocal(slot.slot_key, { focal_point })
          }
        />

        <div className="space-y-1.5">
          <label
            htmlFor={`cap-${slot.slot_key}`}
            className="block text-[12px] text-[#FFF0CA]/65"
          >
            Glass Pill / Caption Text
          </label>
          <input
            id={`cap-${slot.slot_key}`}
            type="text"
            value={slot.caption}
            onChange={(e) =>
              updateSlotLocal(slot.slot_key, { caption: e.target.value })
            }
            className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3.5 py-2.5 text-[14px] text-[#FFF0CA]"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0E1201] text-[#FFF0CA] pb-20">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-40 border-b border-[#FFF0CA]/15 bg-[#0E1201]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-10">
          <div className="flex items-center gap-4">
            <span className="font-display text-[28px] tracking-[0.02em] text-[#FFF0CA]">
              AURA NEST
            </span>
            <span className="rounded-[2px] border border-[#FFF0CA]/20 bg-[#151A03] px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-[#BC6F45]">
              CMS Studio · {supabaseEnabled ? "Supabase Live" : "Local Store"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={previewRoute}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#FFF0CA]/20 px-4 py-2 text-[13px] text-[#FFF0CA] hover:bg-[#151A03]"
            >
              <span>Open Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#343520] px-4 py-2 text-[13px] text-[#FFF0CA] hover:bg-[#44462b] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* 5-Tab Studio Navigation */}
        <div className="mx-auto max-w-[1440px] px-5 md:px-10 flex gap-2 overflow-x-auto pb-3">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 shrink-0 rounded-[2px] px-4 py-2 text-[13px] transition-colors cursor-pointer ${
                  active
                    ? "bg-[#FFF0CA] text-[#0E1201] font-medium"
                    : "bg-[#151A03] text-[#FFF0CA]/75 border border-[#FFF0CA]/15 hover:border-[#FFF0CA]/35"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-[2px] bg-[#FFF0CA] px-5 py-3 text-[13px] font-medium text-[#0E1201] shadow-2xl border border-[#0E1201]/15"
        >
          <CheckCircle2 className="h-4 w-4 text-[#343520]" />
          <span>{toast}</span>
        </div>
      )}

      <main className="mx-auto max-w-[1440px] px-5 md:px-10 pt-8 space-y-8">
        {/* TAB 1: All Website Texts & Copy */}
        {activeTab === "copy" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#BC6F45]">
                  Global Content Editor
                </p>
                <h1 className="text-[24px] font-normal text-[#FFF0CA]">
                  Edit Website Copy, Headings &amp; Contact Info
                </h1>
                <p className="text-[13px] text-[#FFF0CA]/65 mt-1">
                  Changes publish immediately across Homepage, About, Contact,
                  and Footer via on-demand cache revalidation.
                </p>
              </div>
              <button
                type="button"
                disabled={savingKey === "site-copy"}
                onClick={handleSaveCopy}
                className="inline-flex items-center gap-2 rounded-[2px] bg-[#FFF0CA] px-5 py-2.5 text-[14px] font-medium text-[#0E1201] hover:bg-[#f2dca4] cursor-pointer disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>
                  {savingKey === "site-copy"
                    ? "Publishing..."
                    : "Save All Texts & Publish"}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Hero & Manifesto */}
              <section className="rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6 space-y-4">
                <h2 className="text-[18px] font-normal text-[#FFF0CA] border-b border-[#FFF0CA]/10 pb-3">
                  Hero &amp; Manifesto
                </h2>
                {renderTextField("Hero Subtitle (H1)", "hero_eyebrow")}
                {renderTextField("Primary CTA Button Label", "hero_cta_label")}
                {renderTextField("Manifesto Line 1 (Left)", "manifesto_line_1", true)}
                {renderTextField("Manifesto Line 2 (Right)", "manifesto_line_2", true)}
              </section>

              {/* Tunnel & Belief Statement */}
              <section className="rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6 space-y-4">
                <h2 className="text-[18px] font-normal text-[#FFF0CA] border-b border-[#FFF0CA]/10 pb-3">
                  Tunnel &amp; Belief Statement
                </h2>
                {renderTextField("Tunnel Headline Line 1", "tunnel_line_1")}
                {renderTextField("Tunnel Headline Line 2 (Display Serif)", "tunnel_line_2")}
                {renderTextField("Cream Belief Line 1 (Left)", "belief_line_1", true)}
                {renderTextField("Cream Belief Line 2 (Right)", "belief_line_2", true)}
              </section>

              {/* Host Story */}
              <section className="rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6 space-y-4">
                <h2 className="text-[18px] font-normal text-[#FFF0CA] border-b border-[#FFF0CA]/10 pb-3">
                  Host Introduction
                </h2>
                {renderTextField("Host Heading", "host_heading")}
                {renderTextField("Host Story Paragraph 1", "host_bio_1", true)}
                {renderTextField("Host Story Paragraph 2", "host_bio_2", true)}
              </section>

              {/* My Philosophy 3 Cards */}
              <section className="rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6 space-y-4">
                <h2 className="text-[18px] font-normal text-[#FFF0CA] border-b border-[#FFF0CA]/10 pb-3">
                  My Philosophy (3 Cards)
                </h2>
                {renderTextField("Section Heading", "philosophy_heading")}
                <div className="grid grid-cols-1 gap-3 pt-1">
                  {renderTextField("Card 1 Title", "philosophy_1_title")}
                  {renderTextField("Card 1 Body", "philosophy_1_body", true)}
                  {renderTextField("Card 2 Title", "philosophy_2_title")}
                  {renderTextField("Card 2 Body", "philosophy_2_body", true)}
                  {renderTextField("Card 3 Title", "philosophy_3_title")}
                  {renderTextField("Card 3 Body", "philosophy_3_body", true)}
                </div>
              </section>

              {/* Locations & Reviews Stats */}
              <section className="rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6 space-y-4">
                <h2 className="text-[18px] font-normal text-[#FFF0CA] border-b border-[#FFF0CA]/10 pb-3">
                  Locations &amp; Review Scores
                </h2>
                {renderTextField("Locations Heading", "locations_heading")}
                {renderTextField("Locations Description", "locations_body", true)}
                <div className="grid grid-cols-3 gap-3">
                  {renderTextField("Verified Count", "reviews_verified_count")}
                  {renderTextField("Booking.com", "reviews_booking_score")}
                  {renderTextField("Airbnb", "reviews_airbnb_score")}
                </div>
              </section>

              {/* Contact & Footer */}
              <section className="rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6 space-y-4">
                <h2 className="text-[18px] font-normal text-[#FFF0CA] border-b border-[#FFF0CA]/10 pb-3">
                  Contact &amp; Footer Links
                </h2>
                {renderTextField("Contact Email", "contact_email")}
                {renderTextField("Contact Phone", "contact_phone")}
                {renderTextField("Office Address", "contact_address")}
                {renderTextField("Instagram URL", "instagram_url")}
                {renderTextField("LinkedIn URL", "linkedin_url")}
                {renderTextField("Footer Copyright", "footer_copyright")}
              </section>
            </div>
          </div>
        )}

        {/* TAB 2: Hero & Editorial Media */}
        {activeTab === "media" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {renderSlotCard("hero_video", "hero")}
            {renderSlotCard("hero_poster", "hero")}
            {renderSlotCard("home_fullwidth_interior", "editorial")}
            {renderSlotCard("rounded_reveal_feature", "editorial")}
            {renderSlotCard("host_portrait", "story")}
            {renderSlotCard("location_facade", "story")}
            {renderSlotCard("about_showcase", "story")}
            {renderSlotCard("contact_showcase", "story")}
          </div>
        )}

        {/* TAB 3: Tunnel & Photo Collections */}
        {activeTab === "tunnel" && (
          <div className="space-y-10">
            {(["tunnel_cutouts", "cropped_strip_photos"] as const).map(
              (colKey) => {
                const slot = getSlot(colKey);
                if (!slot) return null;
                return (
                  <div
                    key={colKey}
                    className="rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FFF0CA]/10 pb-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.08em] text-[#BC6F45]">
                          {slot.slot_key}
                        </p>
                        <h3 className="text-[20px] font-normal text-[#FFF0CA]">
                          {slot.label}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddCollectionItem(colKey)}
                          className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#343520] px-4 py-2 text-[13px] text-[#FFF0CA] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Object</span>
                        </button>
                        <button
                          type="button"
                          disabled={savingKey === colKey}
                          onClick={() => handleSaveSlot(colKey)}
                          className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#FFF0CA] px-4 py-2 text-[13px] font-medium text-[#0E1201] cursor-pointer"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>
                            {savingKey === colKey
                              ? "Publishing..."
                              : "Save Collection"}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(slot.items || []).map((item) => (
                        <div
                          key={item.id}
                          className="rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] p-4 space-y-3"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#151A03]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.url}
                              alt={item.caption}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <input
                            type="text"
                            value={item.caption}
                            onChange={(e) => {
                              const items = (slot.items || []).map((it) =>
                                it.id === item.id
                                  ? { ...it, caption: e.target.value }
                                  : it
                              );
                              updateSlotLocal(colKey, { items });
                            }}
                            placeholder="Object caption"
                            className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#151A03] px-3 py-1.5 text-[13px]"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={item.tag || ""}
                              onChange={(e) => {
                                const items = (slot.items || []).map((it) =>
                                  it.id === item.id
                                    ? { ...it, tag: e.target.value }
                                    : it
                                );
                                updateSlotLocal(colKey, { items });
                              }}
                              placeholder="Tag"
                              className="w-28 rounded-[4px] border border-[#FFF0CA]/15 bg-[#151A03] px-2.5 py-1.5 text-[12px]"
                            />
                            <label className="inline-flex items-center gap-1 rounded-[2px] bg-[#343520] px-3 py-1.5 text-[12px] cursor-pointer">
                              <Upload className="h-3 w-3" />
                              <span>Swap</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleCollectionUpload(colKey, item.id, f);
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() => {
                                const items = (slot.items || []).filter(
                                  (it) => it.id !== item.id
                                );
                                updateSlotLocal(colKey, { items });
                              }}
                              className="p-1.5 text-[#FFF0CA]/50 hover:text-[#BC6F45] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}

        {/* TAB 4: Apartments CRUD */}
        {activeTab === "rooms" && activeRoom && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <aside className="lg:col-span-3 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[13px] uppercase tracking-[0.08em] text-[#FFF0CA]/55">
                  Apartments ({rooms.length})
                </h2>
                <button
                  type="button"
                  onClick={handleCreateRoom}
                  className="inline-flex items-center gap-1 rounded-[2px] bg-[#343520] px-3 py-1 text-[12px] text-[#FFF0CA] cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>New</span>
                </button>
              </div>
              <div className="space-y-1.5">
                {rooms.map((r) => (
                  <button
                    key={r.slug}
                    type="button"
                    onClick={() => setSelectedSlug(r.slug)}
                    className={`w-full flex items-center justify-between rounded-[4px] px-4 py-3 text-left text-[14px] transition-colors cursor-pointer ${
                      r.slug === activeRoom.slug
                        ? "bg-[#FFF0CA] text-[#0E1201] font-medium"
                        : "bg-[#151A03] text-[#FFF0CA]/80 border border-[#FFF0CA]/10 hover:border-[#FFF0CA]/30"
                    }`}
                  >
                    <span>{r.name}</span>
                    <span className="text-[12px] opacity-65">
                      {r.area_sqm} m²
                    </span>
                  </button>
                ))}
              </div>
            </aside>

            <div className="lg:col-span-9 rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-6 md:p-8 space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#FFF0CA]/15 pb-5">
                <div>
                  <p className="text-[12px] uppercase tracking-[0.08em] text-[#BC6F45]">
                    /apartments/{activeRoom.slug}
                  </p>
                  <h3 className="text-[26px] font-normal text-[#FFF0CA]">
                    {activeRoom.name}
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/apartments/${activeRoom.slug}`}
                    target="_blank"
                    className="rounded-[2px] border border-[#FFF0CA]/20 px-4 py-2 text-[13px] text-[#FFF0CA]"
                  >
                    Preview Page
                  </Link>
                  <button
                    type="button"
                    disabled={savingKey === `room-${activeRoom.slug}`}
                    onClick={handleSaveRoom}
                    className="inline-flex items-center gap-2 rounded-[2px] bg-[#FFF0CA] px-5 py-2.5 text-[13px] font-medium text-[#0E1201] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>
                      {savingKey === `room-${activeRoom.slug}`
                        ? "Saving..."
                        : "Save Apartment"}
                    </span>
                  </button>
                </div>
              </div>

              <MediaUploadFocalEditor
                label="Cover Image & Click-to-Set Focal Point"
                url={activeRoom.cover_image_url}
                focalPoint={activeRoom.cover_focal_point}
                ratioLabel="4:5"
                folder={`rooms-${activeRoom.slug}`}
                onChangeUrl={(cover_image_url) =>
                  updateActiveRoom({ cover_image_url })
                }
                onChangeFocalPoint={(cover_focal_point) =>
                  updateActiveRoom({ cover_focal_point })
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[12px] text-[#FFF0CA]/65">
                    Name
                  </label>
                  <input
                    type="text"
                    value={activeRoom.name}
                    onChange={(e) => updateActiveRoom({ name: e.target.value })}
                    className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[14px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[12px] text-[#FFF0CA]/65">
                    Size (m²)
                  </label>
                  <input
                    type="number"
                    value={activeRoom.area_sqm}
                    onChange={(e) =>
                      updateActiveRoom({ area_sqm: Number(e.target.value) })
                    }
                    className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[14px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[12px] text-[#FFF0CA]/65">
                    Max Guests
                  </label>
                  <input
                    type="number"
                    value={activeRoom.max_guests}
                    onChange={(e) =>
                      updateActiveRoom({ max_guests: Number(e.target.value) })
                    }
                    className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[14px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[12px] text-[#FFF0CA]/65">
                    Nightly Rate (₹)
                  </label>
                  <input
                    type="number"
                    value={activeRoom.nightly_rate_inr}
                    onChange={(e) =>
                      updateActiveRoom({
                        nightly_rate_inr: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[12px] text-[#FFF0CA]/65">
                    Short Editorial Headline
                  </label>
                  <input
                    type="text"
                    value={activeRoom.short_description}
                    onChange={(e) =>
                      updateActiveRoom({ short_description: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[14px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[12px] text-[#FFF0CA]/65">
                    Long Description
                  </label>
                  <textarea
                    rows={3}
                    value={activeRoom.long_description}
                    onChange={(e) =>
                      updateActiveRoom({ long_description: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-[14px] text-[#FFF0CA]">
                <input
                  type="checkbox"
                  checked={activeRoom.has_parking}
                  onChange={(e) =>
                    updateActiveRoom({ has_parking: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#BC6F45]"
                />
                <span>Free Private Parking Available</span>
              </label>

              <div className="border-t border-[#FFF0CA]/15 pt-6">
                <SortableGalleryManager
                  slug={activeRoom.slug}
                  photos={activeRoom.gallery}
                  onChange={(gallery) => updateActiveRoom({ gallery })}
                />
              </div>

              <div className="border-t border-[#FFF0CA]/15 pt-6 space-y-4">
                <h4 className="text-[14px] font-medium text-[#FFF0CA]">
                  14-Row Specification Table
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ROOM_FEATURE_LABELS.map(({ key, label }) => (
                    <div key={key} className="space-y-1">
                      <label className="block text-[12px] text-[#FFF0CA]/60">
                        {label}
                      </label>
                      <input
                        type="text"
                        value={activeRoom.features[key]}
                        onChange={(e) =>
                          updateActiveRoom({
                            features: {
                              ...activeRoom.features,
                              [key]: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[13px]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: Reviews & Live Site Preview */}
        {activeTab === "reviews" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] font-normal text-[#FFF0CA]">
                  Featured Guest Reviews ({reviews.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setReviews((prev) => [
                      ...prev,
                      {
                        id: `rev-${crypto.randomUUID()}`,
                        guest_name: "New Guest",
                        stay_label: "Boutique N°1",
                        rating: 5.0,
                        platform: "Airbnb",
                        quote: "Memorable, calm stay in the heart of Mumbai.",
                        stay_date: "December 2026",
                        is_featured: true,
                        display_order: prev.length + 1,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#343520] px-4 py-2 text-[13px] text-[#FFF0CA] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Review</span>
                </button>
              </div>

              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={rev.guest_name}
                      onChange={(e) =>
                        setReviews((prev) =>
                          prev.map((r) =>
                            r.id === rev.id
                              ? { ...r, guest_name: e.target.value }
                              : r
                          )
                        )
                      }
                      placeholder="Guest name"
                      className="rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[13px]"
                    />
                    <input
                      type="text"
                      value={rev.stay_label}
                      onChange={(e) =>
                        setReviews((prev) =>
                          prev.map((r) =>
                            r.id === rev.id
                              ? { ...r, stay_label: e.target.value }
                              : r
                          )
                        )
                      }
                      placeholder="Apartment"
                      className="rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[13px]"
                    />
                    <select
                      value={rev.platform}
                      onChange={(e) =>
                        setReviews((prev) =>
                          prev.map((r) =>
                            r.id === rev.id
                              ? {
                                  ...r,
                                  platform: e.target.value as Review["platform"],
                                }
                              : r
                          )
                        )
                      }
                      className="rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[13px]"
                    >
                      <option value="Airbnb">Airbnb</option>
                      <option value="Booking.com">Booking.com</option>
                      <option value="Google">Google</option>
                    </select>
                  </div>

                  <textarea
                    rows={2}
                    value={rev.quote}
                    onChange={(e) =>
                      setReviews((prev) =>
                        prev.map((r) =>
                          r.id === rev.id ? { ...r, quote: e.target.value } : r
                        )
                      )
                    }
                    className="w-full rounded-[4px] border border-[#FFF0CA]/15 bg-[#0E1201] px-3 py-2 text-[13px]"
                  />

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[12px] text-[#FFF0CA]/55">
                      Rating: {rev.rating.toFixed(2)} / 5
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        className="rounded-[2px] p-2 text-[#FFF0CA]/55 hover:text-[#BC6F45] cursor-pointer"
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveReview(rev)}
                        className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#FFF0CA] px-4 py-1.5 text-[12px] font-medium text-[#0E1201] cursor-pointer"
                      >
                        <Save className="h-3 w-3" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Embedded Live Preview Panel */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[16px] text-[#FFF0CA]">
                  <Eye className="h-4 w-4 text-[#BC6F45]" />
                  <span>Live Site Preview</span>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Select route to preview"
                    value={previewRoute}
                    onChange={(e) => setPreviewRoute(e.target.value)}
                    className="rounded-[4px] border border-[#FFF0CA]/20 bg-[#151A03] px-3 py-1.5 text-[13px] text-[#FFF0CA]"
                  >
                    <option value="/">Homepage (/)</option>
                    <option value="/apartments">All Apartments (/apartments)</option>
                    <option value={`/apartments/${activeRoom?.slug || "boutique-n1"}`}>
                      {activeRoom?.name || "Boutique N°1"}
                    </option>
                    <option value="/book">Booking (/book)</option>
                    <option value="/about">About (/about)</option>
                    <option value="/contact">Contact (/contact)</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setPreviewNonce((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#343520] px-3 py-1.5 text-[12px] text-[#FFF0CA] cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-[6px] border border-[#FFF0CA]/20 bg-[#0E1201]">
                <iframe
                  key={`${previewRoute}-${previewNonce}`}
                  title="Live Aura Nest Website Preview"
                  src={previewRoute}
                  className="h-[680px] w-full"
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
