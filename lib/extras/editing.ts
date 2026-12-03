import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { extraSections, extras, users } from "@/lib/db/schema";
import { toIso } from "@/lib/dates";
import { savedByName } from "@/lib/lessons/versions";
import type { EditableExtraSection, ExtraSummary } from "./types";

const extraSummary = {
  guid: extras.guid,
  slug: extras.slug,
  title: extras.title,
};

export async function getExtraSummary(
  organizationGuid: string,
  extraGuid: string,
): Promise<ExtraSummary | null> {
  const [row] = await db
    .select(extraSummary)
    .from(extras)
    .where(
      and(
        eq(extras.guid, extraGuid),
        eq(extras.organizationGuid, organizationGuid),
      ),
    );
  return row ?? null;
}

export async function getEditableExtraSection(
  organizationGuid: string,
  sectionGuid: string,
): Promise<EditableExtraSection | null> {
  const [row] = await db
    .select({
      guid: extraSections.guid,
      slug: extraSections.slug,
      title: extraSections.title,
      body: extraSections.body,
      isDraft: extraSections.isDraft,
      savedAt:
        sql`COALESCE(${extraSections.updatedAt}, ${extraSections.createdAt})`.mapWith(
          extraSections.createdAt,
        ),
      firstName: users.firstName,
      lastName: users.lastName,
      extra: extraSummary,
    })
    .from(extraSections)
    .innerJoin(extras, eq(extras.guid, extraSections.extraGuid))
    .leftJoin(users, eq(users.guid, extraSections.updatedBy))
    .where(
      and(
        eq(extraSections.guid, sectionGuid),
        eq(extras.organizationGuid, organizationGuid),
      ),
    );
  if (!row) {
    return null;
  }
  const { savedAt, firstName, lastName, ...section } = row;
  return {
    ...section,
    saved: {
      savedAt: toIso(savedAt),
      savedBy: savedByName({ firstName, lastName }),
    },
  };
}
