"use server";

import { z } from "zod";
import { requireTeacher, requireUser } from "@/lib/guards";
import {
  IMAGE_FOLDERS,
  signImageUpload,
  type ImageFolder,
  type SignedImageUpload,
} from "@/lib/cloudinary";
import { hasAdminAccess } from "@/lib/utils";
import { errorMessages, parseOrThrow } from "@/lib/actions/input";

/** Blog and lesson images need a teacher; bug screenshots come from anyone who can report a bug. */
async function requireUploader(folder: ImageFolder) {
  if (folder !== "bug-reports") {
    await requireTeacher();
    return;
  }
  const user = await requireUser();
  if (hasAdminAccess(user.role)) {
    throw new Error("Not authorized");
  }
}

/** Signed parameters for uploading one image (blog post, lesson or bug screenshot) from the browser straight to Cloudinary. */
export async function createImageUpload(
  folderInput: ImageFolder,
): Promise<{ error: string } | SignedImageUpload> {
  const folder = parseOrThrow(z.enum(IMAGE_FOLDERS), folderInput);
  await requireUploader(folder);
  const upload = signImageUpload(folder);
  if (!upload) {
    console.error(
      "Cloudinary env vars are not set (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)",
    );
    return { error: (await errorMessages()).uploadNotConfigured };
  }
  return upload;
}
