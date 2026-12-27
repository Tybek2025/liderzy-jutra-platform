import { BadRequestException } from "@nestjs/common";
import sharp from "sharp";

export const MAX_POST_IMAGE_BYTES = 4 * 1024 * 1024;
const MIN_IMAGE_DIMENSION = 64;
const MAX_IMAGE_DIMENSION = 6000;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);
const SANITIZED_MAX_SIDE = 1080;

const UNSAFE_IMAGE_MESSAGE =
  "Zdjęcie zostało zablokowane przez filtr bezpieczeństwa (wykryto potencjalną nagość lub nieodpowiednią treść).";

function isSkinPixel(r: number, g: number, b: number): boolean {
  // RGB heuristic
  const rgbMatch =
    r > 95 &&
    g > 40 &&
    b > 20 &&
    Math.max(r, g, b) - Math.min(r, g, b) > 15 &&
    Math.abs(r - g) > 15 &&
    r > g &&
    r > b;

  if (!rgbMatch) return false;

  // BT.601 YCbCr chrominance heuristic
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

  return cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173;
}

export async function validateAndSanitizePostImage(
  file: Express.Multer.File,
): Promise<{ buffer: Buffer; mimetype: string; originalname: string }> {
  if (!file?.buffer || file.buffer.length === 0) {
    throw new BadRequestException("Brak pliku obrazu lub plik jest pusty.");
  }

  if (file.buffer.length > MAX_POST_IMAGE_BYTES) {
    throw new BadRequestException("Zdjęcie jest za duże (maksymalnie 4 MB).");
  }

  let metadata: sharp.Metadata;
  try {
    metadata = await sharp(file.buffer, { failOn: "error" }).metadata();
  } catch {
    throw new BadRequestException("Nieprawidłowy lub uszkodzony plik obrazu.");
  }

  if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
    throw new BadRequestException("Dozwolone formaty zdjęć to wyłącznie JPEG, PNG lub WebP.");
  }

  const sourceWidth = metadata.width ?? 0;
  const sourceHeight = metadata.height ?? 0;
  if (
    sourceWidth < MIN_IMAGE_DIMENSION ||
    sourceHeight < MIN_IMAGE_DIMENSION ||
    sourceWidth > MAX_IMAGE_DIMENSION ||
    sourceHeight > MAX_IMAGE_DIMENSION
  ) {
    throw new BadRequestException(
      `Wymiary zdjęcia muszą mieścić się między ${MIN_IMAGE_DIMENSION}×${MIN_IMAGE_DIMENSION} a ${MAX_IMAGE_DIMENSION}×${MAX_IMAGE_DIMENSION} px.`,
    );
  }

  let rawData: Buffer;
  let info: sharp.OutputInfo;
  try {
    const result = await sharp(file.buffer)
      .rotate()
      .resize(128, 128, { fit: "inside" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    rawData = result.data;
    info = result.info;
  } catch {
    throw new BadRequestException("Nie udało się przeanalizować przesłanego obrazu.");
  }

  const width = info.width;
  const height = info.height;
  const channels = info.channels;

  if (width === 0 || height === 0 || channels < 3) {
    throw new BadRequestException("Nieprawidłowy format pikseli obrazu.");
  }

  const centerLeft = Math.floor(width * 0.2);
  const centerRight = Math.ceil(width * 0.8);
  const centerTop = Math.floor(height * 0.2);
  const centerBottom = Math.ceil(height * 0.8);

  let totalPixels = 0;
  let skinPixels = 0;
  let centerPixels = 0;
  let centerSkinPixels = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * channels;
      const r = rawData[offset] ?? 0;
      const g = rawData[offset + 1] ?? 0;
      const b = rawData[offset + 2] ?? 0;

      totalPixels += 1;
      const isSkin = isSkinPixel(r, g, b);
      if (isSkin) skinPixels += 1;

      if (x >= centerLeft && x < centerRight && y >= centerTop && y < centerBottom) {
        centerPixels += 1;
        if (isSkin) centerSkinPixels += 1;
      }
    }
  }

  const overallSkinRatio = totalPixels > 0 ? skinPixels / totalPixels : 0;
  const centerSkinRatio = centerPixels > 0 ? centerSkinPixels / centerPixels : 0;

  if ((overallSkinRatio > 0.46 && centerSkinRatio > 0.52) || overallSkinRatio > 0.56) {
    throw new BadRequestException(UNSAFE_IMAGE_MESSAGE);
  }

  // Re-encode to WebP without calling .withMetadata() to strip all EXIF/GPS metadata.
  const sanitizedBuffer = await sharp(file.buffer)
    .rotate()
    .resize(SANITIZED_MAX_SIDE, SANITIZED_MAX_SIDE, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 84 })
    .toBuffer();

  return {
    buffer: sanitizedBuffer,
    mimetype: "image/webp",
    originalname: "post-image.webp",
  };
}
