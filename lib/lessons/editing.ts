import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { courses, lessons, sublessons, users } from "@/lib/db/schema";
import { type SavedStamp, savedByName } from "./versions";
import { toIso } from "@/lib/dates";

export interface LessonSummary {
  guid: string;
  slug: string;
  title: string;
  courseSlug: string;
}

const lessonSummary = {
  guid: lessons.guid,
  slug: lessons.slug,
  title: lessons.title,
  courseSlug: courses.slug,
};

export async function getLessonSummary(
  organizationGuid: string,
  lessonGuid: string,
): Promise<LessonSummary | null> {
  const [row] = await db
    .select(lessonSummary)
    .from(lessons)
    .innerJoin(courses, eq(courses.guid, lessons.courseGuid))
    .where(
      and(
        eq(lessons.guid, lessonGuid),
        eq(lessons.organizationGuid, organizationGuid),
      ),
    );
  return row ?? null;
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
  const [row] = await db
    .select({
      guid: sublessons.guid,
      slug: sublessons.slug,
      title: sublessons.title,
      body: sublessons.body,
      isDraft: sublessons.isDraft,
      savedAt:
        sql`COALESCE(${sublessons.updatedAt}, ${sublessons.createdAt})`.mapWith(
          sublessons.createdAt,
        ),
      firstName: users.firstName,
      lastName: users.lastName,
      lesson: lessonSummary,
    })
    .from(sublessons)
    .innerJoin(lessons, eq(lessons.guid, sublessons.lessonGuid))
    .innerJoin(courses, eq(courses.guid, lessons.courseGuid))
    .leftJoin(users, eq(users.guid, sublessons.updatedBy))
    .where(
      and(
        eq(sublessons.guid, sublessonGuid),
        eq(lessons.organizationGuid, organizationGuid),
      ),
    );
  if (!row) {
    return null;
  }
  const { savedAt, firstName, lastName, ...sublesson } = row;
  return {
    ...sublesson,
    saved: {
      savedAt: toIso(savedAt),
      savedBy: savedByName({ firstName, lastName }),
    },
  };
}
