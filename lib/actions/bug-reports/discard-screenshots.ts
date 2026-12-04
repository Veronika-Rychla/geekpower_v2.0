"use server";

import { z } from "zod";
import { arrayOverlaps } from "drizzle-orm";
import { db } from "@/app/database";
import { bugReports } from "@/lib/db/schema";
import { requireUser } from "@/lib/guards";
import { destroyImage, isUploadedImageUrl } from "@/lib/cloudinary";
import { hasAdminAccess } from "@/lib/utils";
import { parseOrThrow } from "@/lib/actions/input";
import { BUG_SCREENSHOTS_MAX_COUNT } from "@/lib/types";

const urlsSchema = z
  .array(
    z
      .string()
      .max(2000)
      .refine((url) => isUploadedImageUrl(url, "bug-reports")),
  )
  .max(BUG_SCREENSHOTS_MAX_COUNT);

/**
 * Deletes screenshots from Cloudinary that were uploaded for a report and then removed,
 * or left when the form closed unsent. A screenshot already in a report is never deleted.
 */
export async function discardBugScreenshots(urlsInput: string[]) {
  const user = await requireUser();
  if (hasAdminAccess(user.role)) {
    throw new Error("Not authorized");
  }
  const urls = parseOrThrow(urlsSchema, urlsInput);
  if (urls.length === 0) return;

  const reports = await db
    .select({ screenshots: bugReports.screenshots })
    .from(bugReports)
    .where(arrayOverlaps(bugReports.screenshots, urls));
  const kept = new Set(reports.flatMap((report) => report.screenshots ?? []));

  const results = await Promise.allSettled(
    urls
      .filter((url) => !kept.has(url))
      .map((url) => destroyImage(url, "bug-reports")),
  );
  for (const result of results) {
    if (result.status === "rejected") console.error(result.reason);
  }
}
