"use server";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { extras } from "@/lib/db/schema";
import { nextPosition } from "@/lib/db/queries";
import { requireTeacher } from "@/lib/guards";
import {
  guidSchema,
  errorMessages,
  parseOrThrow,
  parseForForm,
} from "@/lib/actions/input";
import { lessonSchema, type LessonInput } from "@/lib/actions/lessons/schemas";
import {
  type ContentResult,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";
import { revalidateExtras } from "@/lib/actions/extras/revalidate";

/** The Extra `guid`, if it's in the org. */
const inOrg = (guid: string, organizationGuid: string) =>
  and(eq(extras.guid, guid), eq(extras.organizationGuid, organizationGuid));

/** Adds an Extra at the end of the org's Extras. Its fields are a lesson's: title, name in URL, draft. */
export async function createExtra(input: LessonInput): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const e = await errorMessages();
  const parsed = parseForForm(lessonSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft } = parsed.data;
  const org = teacher.organizationGuid;

  try {
    await db.insert(extras).values({
      organizationGuid: org,
      slug,
      title,
      isDraft,
      position: nextPosition(
        extras,
        extras.position,
        eq(extras.organizationGuid, org),
      ),
    });
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.extraSlugTaken };
    throw error;
  }

  revalidateExtras();
  return { success: true, href: "/extra" };
}

export async function updateExtra(
  guidInput: string,
  input: LessonInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const e = await errorMessages();
  const parsed = parseForForm(lessonSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft } = parsed.data;

  try {
    const updated = await db
      .update(extras)
      .set({ slug, title, isDraft, updatedAt: sql`now()` })
      .where(inOrg(guid, teacher.organizationGuid))
      .returning({ guid: extras.guid });
    if (updated.length === 0) throw new Error("Not found");
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.extraSlugTaken };
    throw error;
  }

  revalidateExtras();
  return { success: true, href: "/extra" };
}

/** Deletes the Extra with its sections and their versions (FK cascades). */
export async function deleteExtra(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await db.delete(extras).where(inOrg(guid, teacher.organizationGuid));

  revalidateExtras();
  return { success: true };
}
