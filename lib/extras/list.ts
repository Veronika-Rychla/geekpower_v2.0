import "server-only";

import { cache } from "react";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { extraSections, extras } from "@/lib/db/schema";
import type { AccessUser } from "@/lib/lessons/types";
import { withDisplayTitles } from "@/lib/lessons/catalog/display-titles";
import { hasTeacherAccess } from "@/lib/utils";
import type { ExtraMeta } from "./types";

/**
 * The org's Extras visible to this user, in display order. Teachers get all of
 * them; students get published ones with their published sections, leaving out
 * Extras with none. Cached per request.
 */
export const getExtras = cache(
  async (user: AccessUser): Promise<ExtraMeta[]> => {
    const includeDrafts = hasTeacherAccess(user.role);
    const org = user.organizationGuid;
    const [extraRows, sectionRows] = await Promise.all([
      db
        .select({
          guid: extras.guid,
          slug: extras.slug,
          title: extras.title,
          isDraft: extras.isDraft,
        })
        .from(extras)
        .where(
          and(
            eq(extras.organizationGuid, org),
            includeDrafts ? undefined : eq(extras.isDraft, false),
          ),
        )
        .orderBy(asc(extras.position)),
      db
        .select({
          guid: extraSections.guid,
          extraGuid: extraSections.extraGuid,
          slug: extraSections.slug,
          title: extraSections.title,
          isDraft: extraSections.isDraft,
        })
        .from(extraSections)
        .innerJoin(extras, eq(extras.guid, extraSections.extraGuid))
        .where(
          and(
            eq(extras.organizationGuid, org),
            includeDrafts ? undefined : eq(extraSections.isDraft, false),
          ),
        )
        .orderBy(asc(extraSections.position)),
    ]);

    const visible = extraRows.map((row) => ({
      guid: row.guid,
      slug: row.slug,
      title: row.title,
      isDraft: row.isDraft,
      sections: withDisplayTitles(
        sectionRows.filter((section) => section.extraGuid === row.guid),
      ).map((section) => ({
        guid: section.guid,
        slug: section.slug,
        title: section.title,
        displayTitle: section.displayTitle,
        isDraft: section.isDraft,
      })),
    }));
    return includeDrafts
      ? visible
      : visible.filter((extra) => extra.sections.length > 0);
  },
);

/** A single Extra, or null if it doesn't exist or this user can't access it. */
export async function getExtra(
  user: AccessUser,
  extraSlug: string,
): Promise<ExtraMeta | null> {
  const extras = await getExtras(user);
  return extras.find((extra) => extra.slug === extraSlug) ?? null;
}
