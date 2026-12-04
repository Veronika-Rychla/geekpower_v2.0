import "server-only";

import { getConfig, type ImageFolder } from "./config";

/** An image stored on Cloudinary. */
export interface StoredImage {
  /** The folder and name, e.g. "blog/abc123". */
  publicId: string;
  /** ISO 8601. */
  createdAt: string;
}

interface ListPage {
  resources?: { public_id: string; created_at: string }[];
  next_cursor?: string;
}

/**
 * Every image in `folder`, through the Admin API
 * (https://cloudinary.com/documentation/admin_api#get_resources), 500 a page.
 * Throws when the env vars are missing or Cloudinary refuses.
 */
export async function listImages(folder: ImageFolder): Promise<StoredImage[]> {
  const config = getConfig();
  if (!config) {
    throw new Error("Cloudinary env vars are not set");
  }
  const auth = Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString(
    "base64",
  );

  const images: StoredImage[] = [];
  let cursor: string | undefined;
  do {
    const query = new URLSearchParams({
      type: "upload",
      prefix: `${folder}/`,
      max_results: "500",
      ...(cursor && { next_cursor: cursor }),
    });
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${config.cloudName}/resources/image?${query}`,
      { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" },
    );
    if (!response.ok) {
      throw new Error(`Cloudinary list failed: ${response.status}`);
    }
    const page = (await response.json()) as ListPage;
    for (const image of page.resources ?? []) {
      images.push({ publicId: image.public_id, createdAt: image.created_at });
    }
    cursor = page.next_cursor;
  } while (cursor);
  return images;
}
