/**
 * Conversion of uploaded pictures.
 *
 * WebP and PNG outputs drop the EXIF metadata, including the Orientation tag
 * phones rely on: the pixels must be turned upright first, otherwise a
 * portrait photo ends up lying on its side everywhere it is reused.
 */

import sharp from "sharp";

const WEBP_QUALITY = 92; // High quality to avoid pixelation
// Guards against decompression bombs: a 50MP source is already far above
// anything a logo or a press picture needs.
const MAX_INPUT_PIXELS = 50_000_000;

const WEBP_OPTIONS = {
  quality: WEBP_QUALITY,
  smartSubsample: true, // Better chroma subsampling
  effort: 4, // Balanced encoding effort (0-6, higher = better compression but slower)
};

const open = (buffer: Buffer) =>
  sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS, autoOrient: true });

export function toWebp(buffer: Buffer, { svg = false } = {}): Promise<Buffer> {
  // SVG needs special handling - convert to PNG first then WebP
  const image = svg ? open(buffer).png() : open(buffer);
  return image.webp(WEBP_OPTIONS).toBuffer();
}

export function toPng(buffer: Buffer): Promise<Buffer> {
  return open(buffer).png({ quality: 90 }).toBuffer();
}
