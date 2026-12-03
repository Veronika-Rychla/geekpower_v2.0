"use server";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { courses } from "@/lib/db/schema";
import { nextPosition } from "@/lib/db/queries";
import { requireTeacher } from "@/lib/guards";
import {
  guidSchema,
  errorMessages,
  parseOrThrow,
  parseForForm,
} from "@/lib/actions/input";
import { courseSchema, type CourseInput } from "@/lib/actions/courses/schemas";
import {
  type ContentResult,
  revalidateLessonContent,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";

/** Adds a course at the end of the org's courses. */
export async function createCourse(input: CourseInput): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const e = await errorMessages();
  const parsed = parseForForm(courseSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, description, isDraft } = parsed.data;
  const org = teacher.organizationGuid;

  try {
    await db.insert(courses).values({
      organizationGuid: org,
      slug,
      title,
      description,
      isDraft,
      position: nextPosition(
        courses,
        courses.position,
        eq(courses.organizationGuid, org),
      ),
    });
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.courseSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: `/courses/${slug}` };
}

export async function updateCourse(
  guidInput: string,
  input: CourseInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const e = await errorMessages();
  const parsed = parseForForm(courseSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, description, isDraft } = parsed.data;

  try {
    const updated = await db
      .update(courses)
      .set({ slug, title, description, isDraft, updatedAt: sql`now()` })
      .where(
        and(
          eq(courses.guid, guid),
          eq(courses.organizationGuid, teacher.organizationGuid),
        ),
      )
      .returning({ guid: courses.guid });
    if (updated.length === 0) throw new Error("Not found");
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.courseSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: `/courses/${slug}` };
}
