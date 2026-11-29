"use server";

import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { getLessonSummary } from "@/lib/lessons";
import { guidSchema, errorMessages, parseOrThrow } from "@/lib/actions/input";
import {
  type ReorderResult,
  orderSchema,
  isSameSet,
} from "@/lib/actions/ordering";
import { revalidateLessonContent } from "@/lib/actions/lessons/content";

/*
 * Positions are UNIQUE and checked per row, so renumbering in place can collide
 * midway. Each reorder first shifts the whole group above its current maximum,
 * then writes the final 1..n, both in one transaction.
 */

/** Sets the display order of a course's lessons to `guidsInput` (every lesson's guid, drafts included). */
export async function reorderLessons(
  courseGuidInput: string,
  guidsInput: string[],
): Promise<ReorderResult> {
  const teacher = await requireTeacher();
  const courseGuid = parseOrThrow(guidSchema, courseGuidInput);
  const guids = parseOrThrow(orderSchema, guidsInput);
  const org = teacher.organizationGuid;

  // Another org's course has no lessons here, so nothing below can touch it.
  const current = await sql`
    SELECT guid::text AS guid FROM content.lessons
    WHERE course_guid::text = ${courseGuid} AND organization_guid = ${org}
  `;
  if (
    !isSameSet(
      guids,
      current.map((row) => row.guid as string),
    )
  )
    return { error: (await errorMessages()).reorderConflict };

  await sql.transaction([
    sql`
      UPDATE content.lessons
      SET position = position + (SELECT MAX(position) FROM content.lessons WHERE course_guid::text = ${courseGuid})
      WHERE course_guid::text = ${courseGuid} AND organization_guid = ${org}
    `,
    sql`
      UPDATE content.lessons l
      SET position = o.position
      FROM unnest(${guids}::text[]) WITH ORDINALITY AS o(guid, position)
      WHERE l.course_guid::text = ${courseGuid} AND l.guid::text = o.guid AND l.organization_guid = ${org}
    `,
  ]);

  revalidateLessonContent();
  return { success: true };
}

/** Sets the display order of a lesson's sections to `guidsInput` (every section's guid, drafts included). */
export async function reorderSublessons(
  lessonGuidInput: string,
  guidsInput: string[],
): Promise<ReorderResult> {
  const teacher = await requireTeacher();
  const lessonGuid = parseOrThrow(guidSchema, lessonGuidInput);
  const guids = parseOrThrow(orderSchema, guidsInput);

  if (!(await getLessonSummary(teacher.organizationGuid, lessonGuid))) {
    throw new Error("Not found");
  }

  const current =
    await sql`SELECT guid::text AS guid FROM content.sublessons WHERE lesson_guid::text = ${lessonGuid}`;
  if (
    !isSameSet(
      guids,
      current.map((row) => row.guid as string),
    )
  )
    return { error: (await errorMessages()).reorderConflict };

  await sql.transaction([
    sql`
      UPDATE content.sublessons
      SET position = position + (SELECT MAX(position) FROM content.sublessons WHERE lesson_guid::text = ${lessonGuid})
      WHERE lesson_guid::text = ${lessonGuid}
    `,
    sql`
      UPDATE content.sublessons s
      SET position = o.position
      FROM unnest(${guids}::text[]) WITH ORDINALITY AS o(guid, position)
      WHERE s.lesson_guid::text = ${lessonGuid} AND s.guid::text = o.guid
    `,
  ]);

  revalidateLessonContent();
  return { success: true };
}
