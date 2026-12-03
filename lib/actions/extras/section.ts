"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/app/database";
import { extraSectionVersions, extraSections, extras } from "@/lib/db/schema";
import { requireTeacher } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { revalidateExtras } from "@/lib/actions/extras/revalidate";

/** An earlier version's content, for the section editor to load in place of the current one. */
export async function getExtraSectionVersion(
  versionGuidInput: string,
): Promise<{ title: string; body: string } | null> {
  const teacher = await requireTeacher();
  const versionGuid = parseOrThrow(guidSchema, versionGuidInput);

  const [row] = await db
    .select({
      title: extraSectionVersions.title,
      body: extraSectionVersions.body,
    })
    .from(extraSectionVersions)
    .innerJoin(
      extraSections,
      eq(extraSections.guid, extraSectionVersions.sectionGuid),
    )
    .innerJoin(extras, eq(extras.guid, extraSections.extraGuid))
    .where(
      and(
        eq(extraSectionVersions.guid, versionGuid),
        eq(extras.organizationGuid, teacher.organizationGuid),
      ),
    );
  return row ?? null;
}

/** Deletes the section and its versions (FK cascade). */
export async function deleteExtraSection(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await db
    .delete(extraSections)
    .where(
      and(
        eq(extraSections.guid, guid),
        inArray(
          extraSections.extraGuid,
          db
            .select({ guid: extras.guid })
            .from(extras)
            .where(eq(extras.organizationGuid, teacher.organizationGuid)),
        ),
      ),
    );

  revalidateExtras();
  return { success: true };
}
