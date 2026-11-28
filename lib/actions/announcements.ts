"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { fill } from "@/lib/i18n";
import { ANNOUNCEMENT_TYPES, type AnnouncementType } from "@/lib/types";
import { ANNOUNCEMENT_TITLE_MAX_LENGTH } from "@/lib/actions/constants";
import {
  guidSchema,
  type ErrorMessages,
  errorMessages,
  parseOrThrow,
  parseForForm,
} from "@/lib/actions/input";

function announcementSchema(e: ErrorMessages) {
  return z.object({
    type: z.enum(ANNOUNCEMENT_TYPES),
    title: z
      .string()
      .trim()
      .min(1, e.titleRequired)
      .max(
        ANNOUNCEMENT_TITLE_MAX_LENGTH,
        fill(e.titleTooLong, { max: ANNOUNCEMENT_TITLE_MAX_LENGTH }),
      ),
    body: z.string().trim().min(1, e.textRequired).max(10_000),
  });
}

export async function createAnnouncement(input: {
  type: AnnouncementType;
  title: string;
  body: string;
}): Promise<{ error: string } | { success: true }> {
  const teacher = await requireTeacher();
  const parsed = parseForForm(announcementSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;

  await sql`
    INSERT INTO announcements (type, title, body, author_guid, organization_guid)
    VALUES (${parsed.data.type}, ${parsed.data.title}, ${parsed.data.body}, ${teacher.guid}, ${teacher.organizationGuid})
  `;

  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateAnnouncement(
  guidInput: string,
  input: { type: AnnouncementType; title: string; body: string },
): Promise<{ error: string } | { success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const parsed = parseForForm(announcementSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;

  await sql`
    UPDATE announcements
    SET type = ${parsed.data.type}, title = ${parsed.data.title}, body = ${parsed.data.body}, updated_at = now()
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
  `;

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteAnnouncement(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await sql`
    DELETE FROM announcements
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
  `;

  revalidatePath("/dashboard");
  return { success: true };
}
