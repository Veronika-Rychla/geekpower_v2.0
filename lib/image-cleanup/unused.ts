import "server-only";

import { sql, type SQL } from "drizzle-orm";
import { db } from "@/app/database";
import {
  blogPosts,
  bugReports,
  extraSections,
  extraSectionVersions,
  sublessons,
  sublessonVersions,
} from "@/lib/db/schema";
import type { StoredImage } from "@/lib/cloudinary";

/** Every text an uploaded image's URL can be stored in. */
const PLACES: SQL[] = [
  sql`SELECT ${blogPosts.message} FROM ${blogPosts}`,
  sql`SELECT ${sublessons.body} FROM ${sublessons}`,
  sql`SELECT ${sublessonVersions.body} FROM ${sublessonVersions}`,
  sql`SELECT ${extraSections.body} FROM ${extraSections}`,
  sql`SELECT ${extraSectionVersions.body} FROM ${extraSectionVersions}`,
  sql`SELECT array_to_string(${bugReports.screenshots}, ' ') FROM ${bugReports}`,
];

/**
 * The images older than `minAge` (a Postgres interval, e.g. '7 days') that no post,
 * section, section version or bug report mentions. Matched on the public ID, so any URL
 * form of the image (with or without transformations or version) counts as a use.
 */
export async function findUnusedImages(
  images: StoredImage[],
  minAge: string,
): Promise<string[]> {
  if (images.length === 0) return [];
  const candidates = sql.join(
    images.map(
      ({ publicId, createdAt }) =>
        sql`(${publicId}::text, ${createdAt}::timestamptz)`,
    ),
    sql`, `,
  );
  const texts = sql.join(PLACES, sql` UNION ALL `);

  const result = await db.execute<{ id: string }>(sql`
    WITH texts (text) AS (${texts})
    SELECT c.id
    FROM (VALUES ${candidates}) AS c (id, created_at)
    WHERE c.created_at < now() - ${minAge}::interval
      AND NOT EXISTS (
        SELECT 1 FROM texts WHERE strpos(texts.text, c.id) > 0
      )
  `);
  return result.rows.map((row) => row.id);
}
