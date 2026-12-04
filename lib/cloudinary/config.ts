import "server-only";

import { createHash } from "node:crypto";

/** Cloudinary folders an upload may go to. The browser picks one, and the signature pins it. */
export const IMAGE_FOLDERS = ["blog", "lessons", "bug-reports"] as const;
export type ImageFolder = (typeof IMAGE_FOLDERS)[number];

/** The account's credentials, or null when the env vars are missing. */
export function getConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }
  return { cloudName, apiKey, apiSecret };
}

/**
 * Signs API parameters per https://cloudinary.com/documentation/authentication_signatures:
 * every param except file/api_key/resource_type, sorted, joined as a query string, plus the
 * secret, SHA-1.
 */
export function sign(params: Record<string, string>, apiSecret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1")
    .update(toSign + apiSecret)
    .digest("hex");
}
