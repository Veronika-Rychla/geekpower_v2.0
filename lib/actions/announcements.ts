"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { announcements } from "@/lib/db/schema";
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

  await db.insert(announcements).values({
    ...parsed.data,
    authorGuid: teacher.guid,
    organizationGuid: teacher.organizationGuid,
  });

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

  await db
    .update(announcements)
    .set({ ...parsed.data, updatedAt: sql`now()` })
    .where(
      and(
        eq(announcements.guid, guid),
        eq(announcements.organizationGuid, teacher.organizationGuid),
      ),
    );

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteAnnouncement(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await db
    .delete(announcements)
    .where(
      and(
        eq(announcements.guid, guid),
        eq(announcements.organizationGuid, teacher.organizationGuid),
      ),
    );

  revalidatePath("/dashboard");
  return { success: true };
}
