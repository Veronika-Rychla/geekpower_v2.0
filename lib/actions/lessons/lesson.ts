"use server";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { courses, lessons } from "@/lib/db/schema";
import { field, nextPosition } from "@/lib/db/queries";
import { requireTeacher } from "@/lib/guards";
import {
  guidSchema,
  errorMessages,
  parseOrThrow,
  parseForForm,
} from "@/lib/actions/input";
import {
  lessonDetailsSchema,
  type LessonDetailsInput,
} from "@/lib/actions/lessons/schemas";
import {
  type ContentResult,
  revalidateLessonContent,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";

/** Adds a lesson at the end of one of the org's courses. */
export async function createLesson(
  input: LessonDetailsInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const e = await errorMessages();
  const parsed = parseForForm(lessonDetailsSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, courseGuid } = parsed.data;

  try {
    // INSERT … SELECT from the course, so a course outside the org inserts nothing.
    const created = await db
      .insert(lessons)
      .select(
        db
          .select({
            guid: field(sql`gen_random_uuid()`, "guid"),
            organizationGuid: courses.organizationGuid,
            courseGuid: courses.guid,
            slug: field(slug, "slug"),
            title: field(title, "title"),
            position: field(
              nextPosition(
                lessons,
                lessons.position,
                eq(lessons.courseGuid, courses.guid),
              ),
              "position",
            ),
            isDraft: field(isDraft, "is_draft"),
            createdAt: field(sql`now()`, "created_at"),
            updatedAt: field(null, "updated_at"),
          })
          .from(courses)
          .where(
            and(
              eq(courses.guid, courseGuid),
              eq(courses.organizationGuid, teacher.organizationGuid),
            ),
          ),
      )
      .returning({ guid: lessons.guid });
    if (created.length === 0) throw new Error("Not found");
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.lessonSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: "/courses" };
}

/** Deletes the lesson with its sections and every student's progress in it (FK cascades). */
export async function deleteLesson(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await db
    .delete(lessons)
    .where(
      and(
        eq(lessons.guid, guid),
        eq(lessons.organizationGuid, teacher.organizationGuid),
      ),
    );

  revalidateLessonContent();
  return { success: true };
}
