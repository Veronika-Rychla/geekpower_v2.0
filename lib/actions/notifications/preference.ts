"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/app/database";
import { notificationPreferences } from "@/lib/db/schema";
import { requireTeacher } from "@/lib/guards";
import { teacherEvents } from "@/lib/notifications";
import { parseOrThrow } from "@/lib/actions/input";

/** Switches one of the signed-in teacher's notifications on or off, on all their devices. */
export async function setNotificationPreference(
  eventInput: string,
  enabledInput: boolean,
) {
  const teacher = await requireTeacher();
  const event = parseOrThrow(z.enum(teacherEvents(true, true)), eventInput);
  const enabled = parseOrThrow(z.boolean(), enabledInput);

  await db
    .insert(notificationPreferences)
    .values({ userGuid: teacher.guid, event, enabled })
    .onConflictDoUpdate({
      target: [notificationPreferences.userGuid, notificationPreferences.event],
      set: { enabled },
    });

  revalidatePath("/settings");
}
