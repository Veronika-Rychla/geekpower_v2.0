import "server-only";

import { sql } from "@/app/database";
import { type SavedStamp, savedByName } from "./versions";
import { toIso } from "@/lib/dates";

export interface LessonSummary {
  guid: string;
  slug: string;
  title: string;
  courseSlug: string;
}

export async function getLessonSummary(
  organizationGuid: string,
  lessonGuid: string,
): Promise<LessonSummary | null> {
  const [row] = await sql`
    SELECT l.guid, l.slug, l.title, c.slug AS course_slug
    FROM content.lessons l
    JOIN content.courses c ON c.guid = l.course_guid
    WHERE l.guid = ${lessonGuid} AND l.organization_guid = ${organizationGuid}
  `;
  return row
    ? {
        guid: row.guid as string,
        slug: row.slug as string,
        title: row.title as string,
        courseSlug: row.course_slug as string,
      }
    : null;
}

export interface EditableSublesson {
  guid: string;
  lesson: LessonSummary;
  slug: string;
  title: string;
  body: string;
  isDraft: boolean;
  /** When and by whom the current content was saved. */
  saved: SavedStamp;
}

export async function getEditableSublesson(
  organizationGuid: string,
  sublessonGuid: string,
): Promise<EditableSublesson | null> {
  const [row] = await sql`
    SELECT s.guid, s.slug, s.title, s.body, s.is_draft,
           COALESCE(s.updated_at, s.created_at) AS saved_at, u.first_name, u.last_name,
           l.guid AS lesson_guid, l.slug AS lesson_slug, l.title AS lesson_title,
           c.slug AS course_slug
    FROM content.sublessons s
    JOIN content.lessons l ON l.guid = s.lesson_guid
    JOIN content.courses c ON c.guid = l.course_guid
    LEFT JOIN users u ON u.guid = s.updated_by
    WHERE s.guid = ${sublessonGuid} AND l.organization_guid = ${organizationGuid}
  `;
  if (!row) {
    return null;
  }
  return {
    guid: row.guid as string,
    lesson: {
      guid: row.lesson_guid as string,
      slug: row.lesson_slug as string,
      title: row.lesson_title as string,
      courseSlug: row.course_slug as string,
    },
    slug: row.slug as string,
    title: row.title as string,
    body: row.body as string,
    isDraft: row.is_draft as boolean,
    saved: { savedAt: toIso(row.saved_at), savedBy: savedByName(row) },
  };
}
