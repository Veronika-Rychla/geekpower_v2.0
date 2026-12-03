"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/app/database";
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

  await sql`
    INSERT INTO notification_preferences (user_guid, event, enabled)
    VALUES (${teacher.guid}, ${event}, ${enabled})
    ON CONFLICT (user_guid, event) DO UPDATE SET enabled = EXCLUDED.enabled
  `;

  revalidatePath("/settings");
}
