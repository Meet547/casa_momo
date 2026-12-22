"use client";

import { useRef, useState } from "react";
import { Upload, Crosshair, Loader2 } from "lucide-react";
import { compressToWebP } from "@/lib/compress-image";
import { uploadMediaAsset } from "@/app/actions/media";

interface MediaUploadFocalEditorProps {
  label: string;
  url: string;
  focalPoint: string;
  ratioLabel: string;
  mediaType?: "image" | "video" | "collection";
  folder?: string;
  onChangeUrl: (url: string) => void;
  onChangeFocalPoint: (focalPoint: string) => void;
}

function getAspectClass(ratioLabel: string) {
  switch (ratioLabel) {
    case "16:9":
      return "aspect-[16/9]";
    case "3:4":
      return "aspect-[3/4]";
    case "1:1":
      return "aspect-square";
    default:
      return "aspect-[4/5]";
  }
}

function parseFocalPoint(fp: string): { x: number; y: number } {
  const parts = fp.split(" ").map((p) => parseFloat(p));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return { x: parts[0], y: parts[1] };
  }
  return { x: 50, y: 50 };
}

export function MediaUploadFocalEditor({
  label,
  url,
  focalPoint,
  ratioLabel,
  mediaType = "image",
  folder = "editorial",
  onChangeUrl,
  onChangeFocalPoint,
}: MediaUploadFocalEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const coords = parseFocalPoint(focalPoint);
  const aspectClass = getAspectClass(ratioLabel);

  const handleFile = async (rawFile: File) => {
    setError(null);
    setUploading(true);
    try {
      let uploadFile = rawFile;
      if (mediaType !== "video" && rawFile.type.startsWith("image/")) {
        const res = await compressToWebP(rawFile);
        uploadFile = res.file;
        const origKB = Math.round(res.originalBytes / 1024);
        const compKB = Math.round(res.compressedBytes / 1024);
        setStats(`Optimized: ${origKB}KB → ${compKB}KB WebP`);
      }

      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("folder", folder);

      const uploaded = await uploadMediaAsset(formData);
      if (!uploaded.ok || !uploaded.url) {
        setError(uploaded.error || "Upload failed");
      } else {
        onChangeUrl(uploaded.url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload error");
    } finally {
      setUploading(false);
    }
  };

  const handlePickFocal = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));
    onChangeFocalPoint(`${clampedX}% ${clampedY}%`);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-[#FFF0CA]">{label}</span>
        <span className="text-[12px] text-[#FFF0CA]/55">
          Locked Ratio {ratioLabel} · Focal {focalPoint}
        </span>
      </div>

      {/* Click-to-set Focal Point Preview */}
      <div
        onClick={handlePickFocal}
        title="Click anywhere on preview to set focal point"
        className={`relative w-full max-w-md overflow-hidden rounded-[8px] border border-[#FFF0CA]/20 bg-[#0E1201] cursor-crosshair ${aspectClass}`}
      >
        {mediaType === "video" ? (
          <video
            key={url}
            src={url}
            muted
            loop
            autoPlay
            playsInline
            className="h-full w-full object-cover"
            style={{ objectPosition: focalPoint }}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt={label}
            className="h-full w-full object-cover"
            style={{ objectPosition: focalPoint }}
          />
        )}

        {/* Crosshair indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FFF0CA] bg-[#0E1201]/70 text-[#FFF0CA] shadow"
          style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
        >
          <Crosshair className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        className={`flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-dashed px-4 py-3 text-[13px] transition-colors ${
          dragOver
            ? "border-[#BC6F45] bg-[#BC6F45]/15"
            : "border-[#FFF0CA]/25 bg-[#0E1201]/60"
        }`}
      >
        <div className="flex items-center gap-2.5 text-[#FFF0CA]/75">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#BC6F45]" />
          ) : (
            <Upload className="h-4 w-4 text-[#FFF0CA]/60" />
          )}
          <span>
            {uploading
              ? "Compressing & uploading..."
              : mediaType === "video"
              ? "Drop .mp4 / .webm (<5MB) or choose file"
              : "Drop photo (auto-converts to WebP ≤ 600KB)"}
          </span>
        </div>

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="rounded-full bg-[#343520] px-3.5 py-1.5 text-[12px] text-[#FFF0CA] hover:bg-[#44462b] cursor-pointer"
        >
          Replace File
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={mediaType === "video" ? "video/mp4,video/webm" : "image/*"}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>

      {stats && <p className="text-[12px] text-[#9fc16b]">{stats}</p>}
      {error && (
        <p role="alert" className="text-[12px] text-[#BC6F45]">
          {error}
        </p>
      )}
    </div>
  );
}
