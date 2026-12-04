/**
 * Runs in the browser before a photo is uploaded. Whatever the admin picks
 * (JPEG, PNG, WEBP, GIF, BMP, AVIF, or an iPhone HEIC photo), it is turned
 * into a web-friendly picture no wider or taller than MAX_SIDE and no bigger
 * than TARGET_BYTES, so it always fits through the upload limit and loads
 * quickly on the site.
 */

/** Longest side of the saved photo, in pixels: sharp on any screen, small to download. */
const MAX_SIDE = 2000;
/** Upper size of the saved photo. Must stay under serverActions.bodySizeLimit in next.config.ts. */
export const TARGET_BYTES = 2.5 * 1024 * 1024;

export type PreparedImage = { ok: true; file: File } | { ok: false; message: string };

function isHeic(file: File): boolean {
  return /image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
}

async function decode(file: Blob): Promise<ImageBitmap | null> {
  try {
    return await createImageBitmap(file);
  } catch {
    return null;
  }
}

/** True when any pixel is see-through, so the photo is saved as WEBP (keeps transparency) instead of JPEG. */
function hasTransparency(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  const { data } = ctx.getImageData(0, 0, width, height);
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function prepareImage(original: File): Promise<PreparedImage> {
  const unreadable = {
    ok: false as const,
    message: "That file couldn't be read as a picture. Please choose a photo file such as JPEG, PNG or HEIC.",
  };

  try {
    let bitmap = await decode(original);

    // Most browsers other than Safari can't open iPhone HEIC photos, so convert those to JPEG first.
    if (!bitmap && isHeic(original)) {
      const { default: heic2any } = await import("heic2any");
      const converted = await heic2any({ blob: original, toType: "image/jpeg", quality: 0.9 });
      bitmap = await decode(Array.isArray(converted) ? converted[0] : converted);
    }
    if (!bitmap) return unreadable;

    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return unreadable;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const type = hasTransparency(ctx, canvas.width, canvas.height) ? "image/webp" : "image/jpeg";
    const ext = type === "image/webp" ? "webp" : "jpg";

    // Start at high quality and step down only if the file is still too big.
    let blob: Blob | null = null;
    for (const quality of [0.88, 0.8, 0.7, 0.6, 0.5]) {
      blob = await toBlob(canvas, type, quality);
      if (blob && blob.size <= TARGET_BYTES) break;
    }
    if (!blob) return unreadable;
    if (blob.size > TARGET_BYTES) {
      return { ok: false, message: "That photo is too detailed to shrink enough. Please try a different photo." };
    }

    const name = (original.name.replace(/\.[^.]+$/, "") || "photo") + "." + ext;
    return { ok: true, file: new File([blob], name, { type }) };
  } catch {
    return unreadable;
  }
}

/** For file pickers: every picture type, plus HEIC, which some systems don't list as an image. */
export const IMAGE_ACCEPT = "image/*,.heic,.heif";
