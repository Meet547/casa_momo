"use client";

import imageCompression from "browser-image-compression";

export interface CompressionResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
}

export async function compressToWebP(
  file: File
): Promise<CompressionResult> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
    return {
      file,
      originalBytes: file.size,
      compressedBytes: file.size,
    };
  }

  const compressedBlob = await imageCompression(file, {
    maxWidthOrHeight: 2200,
    maxSizeMB: 0.6,
    fileType: "image/webp",
    useWebWorker: true,
    initialQuality: 0.85,
  });

  const webpName = file.name.replace(/\.[^.]+$/, "") + ".webp";
  const webpFile = new File([compressedBlob], webpName, {
    type: "image/webp",
  });

  return {
    file: webpFile,
    originalBytes: file.size,
    compressedBytes: webpFile.size,
  };
}
