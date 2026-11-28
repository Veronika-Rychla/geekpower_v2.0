"use server";

import { z } from "zod";
import { requireTeacher } from "@/lib/guards";
import {
  IMAGE_FOLDERS,
  signImageUpload,
  type ImageFolder,
  type SignedImageUpload,
} from "@/lib/cloudinary";
import { errorMessages, parseOrThrow } from "@/lib/actions/input";

/** Signed parameters for uploading one image (blog post or lesson) from the browser straight to Cloudinary. */
export async function createImageUpload(
  folderInput: ImageFolder,
): Promise<{ error: string } | SignedImageUpload> {
  await requireTeacher();
  const folder = parseOrThrow(z.enum(IMAGE_FOLDERS), folderInput);
  const upload = signImageUpload(folder);
  if (!upload) {
    console.error(
      "Cloudinary env vars are not set (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)",
    );
    return { error: (await errorMessages()).uploadNotConfigured };
  }
  return upload;
}
