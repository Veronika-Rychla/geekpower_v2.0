import "server-only";

import { getConfig, sign, type ImageFolder } from "./config";

/** Everything the browser needs for one signed upload straight to Cloudinary. */
export interface SignedImageUpload {
  uploadUrl: string;
  /** Sent as multipart form fields next to `file`. */
  fields: Record<string, string>;
}

/** Stored images are capped at this width/height (larger uploads are scaled down on Cloudinary). */
const MAX_IMAGE_SIZE = 2000;

/**
 * Signs upload parameters. The signature stays valid for one hour, and the browser can't
 * change the signed params (folder, allowed formats, size cap). Returns null when env vars
 * are missing.
 */
export function signImageUpload(folder: ImageFolder): SignedImageUpload | null {
  const config = getConfig();
  if (!config) {
    return null;
  }

  const params: Record<string, string> = {
    allowed_formats: "jpg,jpeg,png,webp,gif",
    folder,
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: `c_limit,w_${MAX_IMAGE_SIZE},h_${MAX_IMAGE_SIZE}`,
  };

  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    fields: {
      ...params,
      api_key: config.apiKey,
      signature: sign(params, config.apiSecret),
    },
  };
}
