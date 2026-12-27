// Square crops for product and category photos. The crop editor and the
// export below share cropRect(), so the preview always matches what is saved.

// zoom: 1 shows the largest square that fits; x and y are the crop's centre as
// fractions of the image's width and height.
export type Crop = { zoom: number; x: number; y: number };

export const DEFAULT_CROP: Crop = { zoom: 1, x: 0.5, y: 0.5 };
export const MAX_ZOOM = 3;

// The server stores photos at 400×400. A crop smaller than this gets upscaled.
export const SAVED_SIZE = 400;

// Formats every supported browser can open for cropping. The original can be
// large because only the cropped, compressed version is uploaded.
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_PHOTO_BYTES = 15_000_000;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

// The square a crop selects, in the image's own pixels.
export function cropRect(width: number, height: number, crop: Crop) {
  const size = Math.min(width, height) / crop.zoom;
  return {
    size,
    x: clamp(crop.x * width - size / 2, 0, width - size),
    y: clamp(crop.y * height - size / 2, 0, height - size),
  };
}

// Moves a crop by dx, dy image pixels without letting it leave the image.
export function panCrop(width: number, height: number, crop: Crop, dx: number, dy: number): Crop {
  const { x, y, size } = cropRect(width, height, crop);
  return {
    ...crop,
    x: (clamp(x + dx, 0, width - size) + size / 2) / width,
    y: (clamp(y + dy, 0, height - size) + size / 2) / height,
  };
}

function toJpeg(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The photo could not be encoded."))),
      "image/jpeg",
      quality,
    ),
  );
}

// Server actions accept at most 1MB, so the upload is kept comfortably under that.
const MAX_UPLOAD_BYTES = 900_000;

// Crops in the browser and returns a JPEG small enough to upload. The server
// still resizes it to 400×400; sending up to 1000px leaves room to raise that.
export async function cropImage(file: File, crop: Crop): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const { x, y, size } = cropRect(bitmap.width, bitmap.height, crop);
  const output = Math.round(clamp(size, SAVED_SIZE, 1000));

  const canvas = document.createElement("canvas");
  canvas.width = output;
  canvas.height = output;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("The photo could not be processed.");

  // JPEG has no transparency: without this, transparent PNG areas turn black.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, output, output);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, x, y, size, size, 0, 0, output, output);
  bitmap.close();

  let blob = await toJpeg(canvas, 0.85);
  if (blob.size > MAX_UPLOAD_BYTES) blob = await toJpeg(canvas, 0.7);

  const name = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([blob], `${name}.jpg`, { type: "image/jpeg" });
}
