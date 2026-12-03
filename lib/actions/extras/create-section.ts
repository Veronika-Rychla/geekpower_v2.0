"use server";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { extraSections, extras } from "@/lib/db/schema";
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
  isUniqueViolation,
} from "@/lib/actions/lessons/content";
import { revalidateExtras } from "@/lib/actions/extras/revalidate";

/** Adds a section at the end of one of the org's Extras. Validated like a lesson section. */
export async function createExtraSection(
  extraGuidInput: string,
  input: SublessonInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const extraGuid = parseOrThrow(guidSchema, extraGuidInput);
  const dictionary = await getDictionary();
  const parsed = await parseSublessonInput(input, dictionary);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, body } = parsed.data;

  let extraSlug: string;
  try {
    // INSERT … SELECT from the Extra, so an Extra outside the org inserts nothing.
    const [row] = await db
      .insert(extraSections)
      .select(
        db
          .select({
            guid: field(sql`gen_random_uuid()`, "guid"),
            extraGuid: extras.guid,
            slug: field(slug, "slug"),
            title: field(title, "title"),
            body: field(body, "body"),
            position: field(
              nextPosition(
                extraSections,
                extraSections.position,
                eq(extraSections.extraGuid, extras.guid),
              ),
              "position",
            ),
            isDraft: field(isDraft, "is_draft"),
            createdAt: field(sql`now()`, "created_at"),
            updatedAt: field(null, "updated_at"),
            updatedBy: field(teacher.guid, "updated_by"),
          })
          .from(extras)
          .where(
            and(
              eq(extras.guid, extraGuid),
              eq(extras.organizationGuid, teacher.organizationGuid),
            ),
          ),
      )
      .returning({
        extraSlug: sql<string>`(${db
          .select({ slug: extras.slug })
          .from(extras)
          .where(eq(extras.guid, extraGuid))})`,
      });
    if (!row) throw new Error("Not found");
    extraSlug = row.extraSlug;
  } catch (error) {
    if (isUniqueViolation(error))
      return { error: dictionary.errors.extraSectionSlugTaken };
    throw error;
  }

  revalidateExtras();
  return { success: true, href: `/extra/${extraSlug}/${slug}` };
}
