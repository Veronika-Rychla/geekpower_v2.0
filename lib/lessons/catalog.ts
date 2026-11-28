import "server-only";

import type { ContentRow, LessonMeta, SublessonRow } from "./types";
import { sql } from "@/app/database";

/** Numbers published items 1, 2, 3… in order; drafts don't take a number, so students never see gaps. */
function withDisplayTitles<T extends ContentRow>(
  rows: T[],
): (T & { displayTitle: string })[] {
  let number = 0;
  return rows.map((row) => ({
    ...row,
    displayTitle: row.is_draft
      ? row.title
      : `${String(++number).padStart(2, "0")} - ${row.title}`,
  }));
}

export async function loadCatalog(
  organizationGuid: string,
  includeDrafts: boolean,
  completion: Map<string, string | null>,
): Promise<LessonMeta[]> {
  const [lessonRows, sublessonRows] = (await Promise.all([
    sql`
      SELECT guid, slug, title, is_draft FROM content.lessons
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
  ])) as [ContentRow[], SublessonRow[]];

  return withDisplayTitles(lessonRows).map((lesson) => ({
    guid: lesson.guid,
    slug: lesson.slug,
    title: lesson.title,
    displayTitle: lesson.displayTitle,
    isDraft: lesson.is_draft,
    sublessons: withDisplayTitles(
      sublessonRows.filter((row) => row.lesson_guid === lesson.guid),
    ).map((row) => ({
      guid: row.guid,
      slug: row.slug,
      title: row.title,
      displayTitle: row.displayTitle,
      isDraft: row.is_draft,
      completedAt: completion.get(row.guid) ?? null,
    })),
  }));
}
