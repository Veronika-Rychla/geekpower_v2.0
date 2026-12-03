"use server";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { lessons, sublessons } from "@/lib/db/schema";
import { field, nextPosition } from "@/lib/db/queries";
import { requireTeacher } from "@/lib/guards";
import { getDictionary } from "@/lib/dictionary";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import {
  type SublessonInput,
  parseSublessonInput,
} from "@/lib/actions/lessons/schemas";
import {
  type ContentResult,
  revalidateLessonContent,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";

/** Adds a section at the end of one of the org's lessons. */
export async function createSublesson(
  lessonGuidInput: string,
  input: SublessonInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const lessonGuid = parseOrThrow(guidSchema, lessonGuidInput);
  const dictionary = await getDictionary();
  const parsed = await parseSublessonInput(input, dictionary);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, body } = parsed.data;

  let lessonSlug: string;
  try {
    // INSERT … SELECT from the lesson, so a lesson outside the org inserts nothing.
    const [row] = await db
      .insert(sublessons)
      .select(
        db
          .select({
            guid: field(sql`gen_random_uuid()`, "guid"),
            lessonGuid: lessons.guid,
            slug: field(slug, "slug"),
            title: field(title, "title"),
            body: field(body, "body"),
            position: field(
              nextPosition(
                sublessons,
                sublessons.position,
                eq(sublessons.lessonGuid, lessons.guid),
              ),
              "position",
            ),
            isDraft: field(isDraft, "is_draft"),
            createdAt: field(sql`now()`, "created_at"),
            updatedAt: field(null, "updated_at"),
            updatedBy: field(teacher.guid, "updated_by"),
          })
          .from(lessons)
          .where(
            and(
              eq(lessons.guid, lessonGuid),
              eq(lessons.organizationGuid, teacher.organizationGuid),
            ),
          ),
      )
      .returning({
        lessonSlug: sql<string>`(${db
          .select({ slug: lessons.slug })
          .from(lessons)
          .where(eq(lessons.guid, lessonGuid))})`,
      });
    if (!row) throw new Error("Not found");
    lessonSlug = row.lessonSlug;
  } catch (error) {
    if (isUniqueViolation(error))
      return { error: dictionary.errors.sectionSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: `/lessons/${lessonSlug}/${slug}` };
}
