import "server-only";

import { getConfig, sign, type ImageFolder } from "./config";

/** True if `url` is an image uploaded to our Cloudinary account, into `folder`. */
export function isUploadedImageUrl(url: string, folder: ImageFolder): boolean {
  const config = getConfig();
  if (!config) {
    return false;
  }
  const prefix = `https://res.cloudinary.com/${config.cloudName}/image/upload/`;
  return (
    url.startsWith(prefix) &&
    url.includes(`/${folder}/`) &&
    !/[\s"'<>]/.test(url)
  );
}

/**
 * The image's public ID: the path from the folder on, without the extension
 * (".../upload/f_auto,q_auto/v123/bug-reports/abc.png" → "bug-reports/abc").
 */
function publicIdOf(url: string, folder: ImageFolder): string {
  const path = url.slice(url.indexOf(`/${folder}/`) + 1);
  return path.replace(/\.[a-z0-9]+$/i, "");
}

/**
 * Deletes an image we uploaded to `folder`. Callers check the URL with `isUploadedImageUrl`
 * first. Throws when Cloudinary refuses.
 */
export function destroyImage(url: string, folder: ImageFolder): Promise<void> {
  return destroyImageById(publicIdOf(url, folder));
}

/**
 * Deletes an image by its public ID, and purges it from the CDN
 * (https://cloudinary.com/documentation/image_upload_api_reference#destroy).
 * Throws when Cloudinary refuses.
 */
export async function destroyImageById(publicId: string): Promise<void> {
  const config = getConfig();
  if (!config) {
    throw new Error("Cloudinary env vars are not set");
  }

  const params: Record<string, string> = {
    invalidate: "true",
    public_id: publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const body = new URLSearchParams({
    ...params,
    api_key: config.apiKey,
    signature: sign(params, config.apiSecret),
  });

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/destroy`,
    { method: "POST", body },
  );
  const result = (await response.json().catch(() => null)) as {
    result?: string;
  } | null;
  // "not found" is fine: it's already gone
  if (!response.ok || !["ok", "not found"].includes(result?.result ?? "")) {
    throw new Error(`Cloudinary destroy failed: ${result?.result}`);
  }
}
