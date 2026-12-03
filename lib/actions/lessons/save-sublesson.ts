import "server-only";

import { and, desc, eq, notInArray, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { lessons, sublessonVersions, sublessons } from "@/lib/db/schema";
import { field } from "@/lib/db/queries";

/** How many earlier versions of each section content.sublesson_versions keeps. */
const SUBLESSON_VERSIONS_KEPT = 10;

export interface SectionContent {
  slug: string;
  title: string;
  body: string;
  isDraft: boolean;
}

/**
 * Saves the section `guid` if it's in the teacher's org, in one transaction. When the title
 * or body changes, the content being replaced is first copied to content.sublesson_versions
 * (the batch's first statement, so it sees the row as it was before the UPDATE), then
 * versions beyond the newest SUBLESSON_VERSIONS_KEPT are dropped. Returns the lesson's slug,
 * or null when no section matched.
 */
export async function saveSublesson(
  guid: string,
  teacher: { guid: string; organizationGuid: string },
  { slug, title, body, isDraft }: SectionContent,
): Promise<string | null> {
  const inOrg = and(
    eq(sublessons.guid, guid),
    eq(lessons.organizationGuid, teacher.organizationGuid),
  );
  const [, [row]] = await db.batch([
    db.insert(sublessonVersions).select(
      db
        .select({
          guid: field(sql`gen_random_uuid()`, "guid"),
          sublessonGuid: sublessons.guid,
          title: sublessons.title,
          body: sublessons.body,
          savedAt: field(
            sql`COALESCE(${sublessons.updatedAt}, ${sublessons.createdAt})`,
            "saved_at",
          ),
          savedBy: sublessons.updatedBy,
        })
        .from(sublessons)
        .innerJoin(lessons, eq(lessons.guid, sublessons.lessonGuid))
        .where(
          and(
            inOrg,
            sql`(${sublessons.title}, ${sublessons.body}) IS DISTINCT FROM (${title}::text, ${body}::text)`,
          ),
        ),
    ),
    db
      .update(sublessons)
      .set({
        slug,
        title,
        body,
        isDraft,
        updatedAt: sql`now()`,
        updatedBy: teacher.guid,
      })
      .from(lessons)
      .where(and(inOrg, eq(lessons.guid, sublessons.lessonGuid)))
      .returning({ lessonSlug: lessons.slug }),
    db
      .delete(sublessonVersions)
      .where(
        and(
          eq(sublessonVersions.sublessonGuid, guid),
          notInArray(
            sublessonVersions.guid,
            db
              .select({ guid: sublessonVersions.guid })
              .from(sublessonVersions)
              .where(eq(sublessonVersions.sublessonGuid, guid))
              .orderBy(desc(sublessonVersions.savedAt))
              .limit(SUBLESSON_VERSIONS_KEPT),
          ),
        ),
      ),
  ]);
  return row?.lessonSlug ?? null;
}
