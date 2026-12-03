import "server-only";

import { and, desc, eq, notInArray, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { extraSectionVersions, extraSections, extras } from "@/lib/db/schema";
import { field } from "@/lib/db/queries";
import type { SectionContent } from "@/lib/actions/lessons/save-sublesson";

/** How many earlier versions of each section content.extra_section_versions keeps. */
const VERSIONS_KEPT = 10;

/**
 * Saves the Extra section `guid` if it's in the teacher's org, in one transaction. When the
 * title or body changes, the content being replaced is first copied to
 * content.extra_section_versions (the batch's first statement, so it sees the row as it was
 * before the UPDATE), then versions beyond the newest VERSIONS_KEPT are dropped. Returns the
 * Extra's slug, or null when no section matched.
 */
export async function saveExtraSection(
  guid: string,
  teacher: { guid: string; organizationGuid: string },
  { slug, title, body, isDraft }: SectionContent,
): Promise<string | null> {
  const inOrg = and(
    eq(extraSections.guid, guid),
    eq(extras.organizationGuid, teacher.organizationGuid),
  );
  const [, [row]] = await db.batch([
    db.insert(extraSectionVersions).select(
      db
        .select({
          guid: field(sql`gen_random_uuid()`, "guid"),
          sectionGuid: extraSections.guid,
          title: extraSections.title,
          body: extraSections.body,
          savedAt: field(
            sql`COALESCE(${extraSections.updatedAt}, ${extraSections.createdAt})`,
            "saved_at",
          ),
          savedBy: extraSections.updatedBy,
        })
        .from(extraSections)
        .innerJoin(extras, eq(extras.guid, extraSections.extraGuid))
        .where(
          and(
            inOrg,
            sql`(${extraSections.title}, ${extraSections.body}) IS DISTINCT FROM (${title}::text, ${body}::text)`,
          ),
        ),
    ),
    db
      .update(extraSections)
      .set({
        slug,
        title,
        body,
        isDraft,
        updatedAt: sql`now()`,
        updatedBy: teacher.guid,
      })
      .from(extras)
      .where(and(inOrg, eq(extras.guid, extraSections.extraGuid)))
      .returning({ extraSlug: extras.slug }),
    db
      .delete(extraSectionVersions)
      .where(
        and(
          eq(extraSectionVersions.sectionGuid, guid),
          notInArray(
            extraSectionVersions.guid,
            db
              .select({ guid: extraSectionVersions.guid })
              .from(extraSectionVersions)
              .where(eq(extraSectionVersions.sectionGuid, guid))
              .orderBy(desc(extraSectionVersions.savedAt))
              .limit(VERSIONS_KEPT),
          ),
        ),
      ),
  ]);
  return row?.extraSlug ?? null;
}
