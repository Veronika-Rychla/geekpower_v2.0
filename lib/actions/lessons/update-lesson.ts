"use server";

import { and, eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/app/database";
import { courses, lessons } from "@/lib/db/schema";
import { nextPosition } from "@/lib/db/queries";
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

/**
 * Saves a lesson's fields. Moving it to another course puts it at the end there;
 * its sections, unlocks and progress come along.
 */
export async function updateLesson(
  guidInput: string,
  input: LessonDetailsInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const e = await errorMessages();
  const parsed = parseForForm(lessonDetailsSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, courseGuid } = parsed.data;
  const org = teacher.organizationGuid;

  try {
    // The target course's lessons, apart from the lesson being updated.
    const others = alias(lessons, "others");
    const updated = await db
      .update(lessons)
      .set({
        slug,
        title,
        isDraft,
        updatedAt: sql`now()`,
        courseGuid: sql`${courses.guid}`,
        position: sql`CASE WHEN ${lessons.courseGuid} = ${courses.guid} THEN ${lessons.position}
          ELSE ${nextPosition(others, others.position, eq(others.courseGuid, courses.guid))} END`,
      })
      .from(courses)
      .where(
        and(
          eq(lessons.guid, guid),
          eq(lessons.organizationGuid, org),
          eq(courses.guid, courseGuid),
          eq(courses.organizationGuid, org),
        ),
      )
      .returning({ guid: lessons.guid });
    if (updated.length === 0) throw new Error("Not found");
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.lessonSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: "/courses" };
}
