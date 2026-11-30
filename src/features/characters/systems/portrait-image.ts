import "server-only";

import sharp from "sharp";

export type PortraitImage = {
  bytes: Uint8Array;
  width: number;
  height: number;
};

/**
 * Fetches a character portrait and normalizes it to PNG, for embedding in a PDF (pdf-lib only
 * supports JPEG/PNG, but stored portraits may be WebP). Returns null on any failure — a broken
 * or unreachable image should never block the rest of the export.
 */
export async function fetchPortraitPng(url: string): Promise<PortraitImage | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;

    const original = Buffer.from(await response.arrayBuffer());
    const png = await sharp(original).png().toBuffer();
    const { width, height } = await sharp(png).metadata();
    if (!width || !height) return null;

    return { bytes: png, width, height };
  } catch (error) {
    console.error("Could not load portrait for PDF export:", error);
    return null;
  }
}
