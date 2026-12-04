import { timingSafeEqual } from "node:crypto";

import { cleanUpUnusedImages } from "@/lib/image-cleanup";

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Deletes Cloudinary images nothing uses any more. Called daily by the Netlify scheduled
 * function `netlify/functions/cleanup-images.mts` with `Authorization: Bearer CRON_SECRET`.
 * `?dryRun=1` only reports what it would delete.
 */
export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const dryRun = new URL(request.url).searchParams.get("dryRun") === "1";
  try {
    const report = await cleanUpUnusedImages({ dryRun });
    console.log("Image cleanup", JSON.stringify({ dryRun, report }));
    return Response.json({ dryRun, report });
  } catch (error) {
    console.error("Image cleanup failed", error);
    return Response.json({ error: "Cleanup failed" }, { status: 500 });
  }
}
