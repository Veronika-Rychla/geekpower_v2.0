"use server";

import { z } from "zod";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/app/database";
import { lessons, sublessonVersions, sublessons } from "@/lib/db/schema";
import { requireTeacher } from "@/lib/guards";
import { getDictionary } from "@/lib/dictionary";
import { compileLessonSource } from "@/lib/mdx/lesson-mdx";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { SUBLESSON_BODY_MAX_LENGTH } from "@/lib/actions/lessons/schemas";
import { revalidateLessonContent } from "@/lib/actions/lessons/content";

/** Compiles a section for the editor's live preview, or returns the compile error to show instead. */
export async function previewSublesson(
  sourceInput: string,
): Promise<{ compiledSource: string } | { error: string }> {
  await requireTeacher();
  const source = parseOrThrow(
    z.string().max(SUBLESSON_BODY_MAX_LENGTH),
    sourceInput,
  );

  const result = await compileLessonSource(source, (await getDictionary()).mdx);
  return "error" in result ? result : { compiledSource: result.compiledSource };
}

/** An earlier version's content, for the section editor to load in place of the current one. */
export async function getSublessonVersion(
  versionGuidInput: string,
): Promise<{ title: string; body: string } | null> {
  const teacher = await requireTeacher();
  const versionGuid = parseOrThrow(guidSchema, versionGuidInput);

  const [row] = await db
    .select({ title: sublessonVersions.title, body: sublessonVersions.body })
    .from(sublessonVersions)
    .innerJoin(sublessons, eq(sublessons.guid, sublessonVersions.sublessonGuid))
    .innerJoin(lessons, eq(lessons.guid, sublessons.lessonGuid))
    .where(
      and(
        eq(sublessonVersions.guid, versionGuid),
        eq(lessons.organizationGuid, teacher.organizationGuid),
      ),
    );
  return row ?? null;
}

/** Deletes the section and every student's progress in it (FK cascades). */
export async function deleteSublesson(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await db
    .delete(sublessons)
    .where(
      and(
        eq(sublessons.guid, guid),
        inArray(
          sublessons.lessonGuid,
          db
            .select({ guid: lessons.guid })
            .from(lessons)
            .where(eq(lessons.organizationGuid, teacher.organizationGuid)),
        ),
      ),
    );

  revalidateLessonContent();
  return { success: true };
}
