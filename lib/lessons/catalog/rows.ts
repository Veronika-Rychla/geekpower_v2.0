import "server-only";

import type { CourseRow, LessonRow, SublessonRow } from "../types";
import { sql } from "@/app/database";

/** The org's courses, lessons and sections (without their source), each in display order. */
export async function loadCatalogRows(
  organizationGuid: string,
  includeDrafts: boolean,
): Promise<[CourseRow[], LessonRow[], SublessonRow[]]> {
  return (await Promise.all([
    sql`
      SELECT guid, slug, title, description, is_draft FROM content.courses
      WHERE organization_guid = ${organizationGuid} AND (${includeDrafts} OR NOT is_draft)
      ORDER BY position
    `,
    sql`
      SELECT guid, course_guid, slug, title, is_draft FROM content.lessons
      WHERE organization_guid = ${organizationGuid} AND (${includeDrafts} OR NOT is_draft)
      ORDER BY position
    `,
    sql`
      SELECT s.guid, s.lesson_guid, s.slug, s.title, s.is_draft
      FROM content.sublessons s
      JOIN content.lessons l ON l.guid = s.lesson_guid
      WHERE l.organization_guid = ${organizationGuid} AND (${includeDrafts} OR NOT s.is_draft)
      ORDER BY s.position
    `,
  ])) as [CourseRow[], LessonRow[], SublessonRow[]];
}
