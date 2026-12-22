"use client";

import { useRef, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2, Loader2 } from "lucide-react";
import { GalleryPhoto } from "@/types/hotel";
import { compressToWebP } from "@/lib/compress-image";
import { uploadMediaAsset } from "@/app/actions/media";

function SortablePhotoRow({
  photo,
  index,
  onUpdateCaption,
  onDelete,
}: {
  photo: GalleryPhoto;
  index: number;
  onUpdateCaption: (id: string, caption: string) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: photo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-[8px] border border-[#FFF0CA]/15 bg-[#0E1201] p-2.5"
    >
      <button
        type="button"
        aria-label={`Drag to reorder photo ${index + 1}`}
        {...attributes}
        {...listeners}
        className="cursor-grab p-1.5 text-[#FFF0CA]/45 hover:text-[#FFF0CA]"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.url}
        alt={photo.caption}
        className="h-14 w-20 shrink-0 rounded-[4px] object-cover bg-[#151A03]"
      />

      <div className="flex-1 min-w-0">
        <label className="sr-only" htmlFor={`caption-${photo.id}`}>
          Photo {index + 1} caption
        </label>
        <input
          id={`caption-${photo.id}`}
          type="text"
          value={photo.caption}
          onChange={(e) => onUpdateCaption(photo.id, e.target.value)}
          placeholder="Room caption (e.g. Living Room)"
          className="w-full rounded-[6px] border border-[#FFF0CA]/15 bg-[#151A03] px-3 py-2 text-[13px] text-[#FFF0CA]"
        />
      </div>

      <span className="hidden sm:inline text-[12px] text-[#FFF0CA]/40 tabular-nums px-1">
        #{index + 1}
      </span>

      <button
        type="button"
        onClick={() => onDelete(photo.id)}
        aria-label={`Remove ${photo.caption}`}
        className="rounded-full p-2 text-[#FFF0CA]/55 hover:bg-[#BC6F45]/20 hover:text-[#BC6F45] cursor-pointer"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function SortableGalleryManager({
  slug,
  photos,
  onChange,
}: {
  slug: string;
  photos: GalleryPhoto[];
  onChange: (next: GalleryPhoto[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sorted = [...photos].sort((a, b) => a.order - b.order);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = sorted.findIndex((p) => p.id === active.id);
    const newIdx = sorted.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(sorted, oldIdx, newIdx).map((item, idx) => ({
      ...item,
      order: idx,
    }));
    onChange(reordered);
  };

  const handleAddFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const additions: GalleryPhoto[] = [];
      for (const rawFile of Array.from(files)) {
        const compressed = await compressToWebP(rawFile);
        const fd = new FormData();
        fd.append("file", compressed.file);
        fd.append("folder", `rooms-${slug}`);
        const res = await uploadMediaAsset(fd);
        if (res.ok && res.url) {
          additions.push({
            id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            url: res.url,
            caption: rawFile.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
            order: sorted.length + additions.length,
            focalPoint: "50% 50%",
          });
        }
      }
      if (additions.length > 0) {
        onChange([...sorted, ...additions]);
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-[14px] font-medium text-[#FFF0CA]">
            Gallery Photos ({sorted.length})
          </h4>
          <p className="text-[12px] text-[#FFF0CA]/55">
            Drag handles to reorder. Photo #1 is the opening view.
          </p>
        </div>

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#343520] px-4 py-2 text-[13px] text-[#FFF0CA] hover:bg-[#45472c] cursor-pointer"
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          <span>{uploading ? "Optimizing..." : "Add Photos"}</span>
        </button>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => handleAddFiles(e.target.files)}
        />
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sorted.map((p) => p.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {sorted.map((photo, idx) => (
              <SortablePhotoRow
                key={photo.id}
                photo={photo}
                index={idx}
                onUpdateCaption={(id, caption) =>
                  onChange(
                    sorted.map((p) => (p.id === id ? { ...p, caption } : p))
                  )
                }
                onDelete={(id) =>
                  onChange(
                    sorted
                      .filter((p) => p.id !== id)
                      .map((p, i) => ({ ...p, order: i }))
                  )
                }
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
