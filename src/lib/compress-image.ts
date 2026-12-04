import sharp from "sharp";
import { PHOTO_PRESETS, QUALITY_STEPS, SIZE_STEPS, type PhotoPreset } from "./photo-limits";

/** Boven dit aantal pixels openen we een afbeelding niet (bescherming tegen "zip bombs" als plaatje). */
const MAX_INPUT_PIXELS = 40_000_000;

/** De servervariant van preparePhoto: verkleinen en opslaan als JPEG onder de doelgrootte. */
export async function compressImage(input: Buffer, preset: PhotoPreset): Promise<Buffer> {
  const { maxEdge, targetBytes } = PHOTO_PRESETS[preset];
  let result: Buffer | null = null;
  for (const size of SIZE_STEPS) {
    const edge = Math.round(maxEdge * size);
    // Eerst één keer decoderen en verkleinen, daarna per kwaliteit alleen opnieuw inpakken.
    const { data, info } = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize({ width: edge, height: edge, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .toColourspace("srgb")
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (const quality of QUALITY_STEPS) {
      result = await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
        .jpeg({ quality, mozjpeg: true })
        .toBuffer();
      if (result.length <= targetBytes) return result;
    }
  }
  return result as Buffer;
}
