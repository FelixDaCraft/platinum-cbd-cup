import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { toPng, toWebp } from "./convert-image";

/** Landscape pixels, as a phone stores a portrait shot, with its EXIF tag. */
const phonePhoto = (orientation?: number) => {
  const image = sharp({
    create: { width: 40, height: 30, channels: 3, background: "#808080" },
  }).jpeg();
  return (orientation ? image.withMetadata({ orientation }) : image).toBuffer();
};

describe("convert-image", () => {
  it.each([
    ["webp", toWebp],
    ["png", toPng],
  ] as const)("turns a phone photo upright in %s", async (format, convert) => {
    const meta = await sharp(await convert(await phonePhoto(6))).metadata();
    expect(meta).toMatchObject({ format, width: 30, height: 40 });
    expect(meta.orientation).toBeUndefined();
  });

  it("leaves a photo without orientation untouched", async () => {
    const meta = await sharp(await toWebp(await phonePhoto())).metadata();
    expect(meta).toMatchObject({ width: 40, height: 30 });
  });

  it("converts an SVG", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"/>');
    const meta = await sharp(await toWebp(svg, { svg: true })).metadata();
    expect(meta).toMatchObject({ format: "webp", width: 20, height: 10 });
  });
});
