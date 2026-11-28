"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/app/database";
import { requireBookingManager } from "@/lib/guards";
import { getDictionary } from "@/lib/dictionary";
import { MEETING_URL_MAX_LENGTH } from "@/lib/types";

// Empty removes the link. "meet.google.com/…" as typed or copied gets https:// added.
const meetingUrlSchema = z
  .string()
  .trim()
  .transform((url) => (url && !url.includes("://") ? `https://${url}` : url))
  .pipe(
    z.union([
      z.literal(""),
      z
        .url({ protocol: /^https$/, hostname: z.regexes.domain })
        .max(MEETING_URL_MAX_LENGTH)
        .regex(/^\S+$/),
    ]),
  );

/** Saves the org's permanent call link, sent in booking confirmations from now on. */
export async function setMeetingUrl(
  urlInput: string,
): Promise<{ success: true } | { success: false; error: string }> {
  const teacher = await requireBookingManager();
  const parsed = meetingUrlSchema.safeParse(urlInput);
  if (!parsed.success) {
    return {
      success: false,
      error: (await getDictionary()).bookings.meetingLink.invalid,
    };
  }

  await sql`
    UPDATE organizations SET meeting_url = ${parsed.data || null}
    WHERE guid = ${teacher.organizationGuid}
  `;

  revalidatePath("/dashboard");
  return { success: true };
}
