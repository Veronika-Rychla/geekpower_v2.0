import "server-only";

import {
  IMAGE_FOLDERS,
  destroyImageById,
  listImages,
  type ImageFolder,
} from "@/lib/cloudinary";
import { findUnusedImages } from "./unused";

/**
 * How long an unused image is kept. An editor's image is only in the text once the post
 * or section is saved, so give writers a week; an unsent bug screenshot only a day.
 */
const MIN_AGE: Record<ImageFolder, string> = {
  blog: "7 days",
  lessons: "7 days",
  "bug-reports": "1 day",
};

/** Deleted per run at most, so one run stays within the function's time limit. */
const MAX_DELETES = 100;
const PARALLEL = 10;

export interface FolderCleanup {
  stored: number;
  unused: string[];
  deleted: number;
  failed: number;
}

/**
 * Deletes images from Cloudinary that nothing in the database mentions any more.
 * With `dryRun`, only reports what it would delete.
 */
export async function cleanUpUnusedImages({ dryRun }: { dryRun: boolean }) {
  const report = {} as Record<ImageFolder, FolderCleanup>;
  let budget = dryRun ? Infinity : MAX_DELETES;

  for (const folder of IMAGE_FOLDERS) {
    const stored = await listImages(folder);
    const unused = await findUnusedImages(stored, MIN_AGE[folder]);
    const toDelete = unused.slice(0, Math.max(budget, 0));
    budget -= toDelete.length;
    const outcome = dryRun
      ? { deleted: 0, failed: 0 }
      : await destroy(toDelete);
    report[folder] = { stored: stored.length, unused, ...outcome };
  }
  return report;
}

async function destroy(publicIds: string[]) {
  let deleted = 0;
  let failed = 0;
  for (let i = 0; i < publicIds.length; i += PARALLEL) {
    const results = await Promise.allSettled(
      publicIds.slice(i, i + PARALLEL).map(destroyImageById),
    );
    for (const result of results) {
      if (result.status === "fulfilled") {
        deleted++;
      } else {
        failed++;
        console.error(result.reason);
      }
    }
  }
  return { deleted, failed };
}
