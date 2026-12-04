import { PHOTO_PRESETS, QUALITY_STEPS, SIZE_STEPS, type PhotoPreset } from "./photo-limits";

/**
 * Comprimeert een foto in de browser vóór het uploaden: verkleinen en opslaan als JPEG, net zo lang
 * tot hij onder de doelgrootte zit (of de kleinste stap is bereikt). Locatiegegevens uit de foto vervallen.
 */
export async function preparePhoto(file: File, preset: PhotoPreset): Promise<Blob> {
  const { maxEdge, targetBytes } = PHOTO_PRESETS[preset];
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const canvas = document.createElement("canvas");
  try {
    let result: Blob | null = null;
    for (const size of SIZE_STEPS) {
      const scale = Math.min(1, (maxEdge * size) / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas");
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of QUALITY_STEPS) {
        result = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("blob"))), "image/jpeg", quality / 100),
        );
        if (result.size <= targetBytes) return result;
      }
    }
    return result as Blob;
  } finally {
    bitmap.close();
  }
}
