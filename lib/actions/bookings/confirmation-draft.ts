"use server";

import { sql } from "@/app/database";
import { requireBookingManager } from "@/lib/guards";
import { bookingConfirmationDraft } from "@/lib/email";
import { getDictionary } from "@/lib/dictionary";
import type { BookingEmailDraft } from "@/lib/types";
import { getMeetingUrl } from "@/lib/bookings";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { toEmailedBooking } from "@/lib/actions/bookings/emailed-booking";

/** The standard confirmation email for a pending booking, to edit before confirming it. */
export async function getBookingConfirmationDraft(
  guidInput: string,
): Promise<
  | { success: true; draft: BookingEmailDraft }
  | { success: false; error: string }
> {
  const teacher = await requireBookingManager();
  const guid = parseOrThrow(guidSchema, guidInput);

  const [row] = await sql`
    SELECT guid, starts_at, name, email, locale FROM bookings
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid} AND status = 'pending'
  `;
  if (!row) {
    return {
      success: false,
      error: (await getDictionary()).bookings.actionFailed,
    };
  }
  const meetingUrl = await getMeetingUrl(teacher.organizationGuid);
  return {
    success: true,
    draft: bookingConfirmationDraft(toEmailedBooking(row), meetingUrl),
  };
}
