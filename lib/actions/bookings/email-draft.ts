"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/app/database";
import { bookings } from "@/lib/db/schema";
import { requireBookingManager } from "@/lib/guards";
import { bookingStatusDraft } from "@/lib/email";
import { getDictionary } from "@/lib/dictionary";
import type { BookingEmailDraft, BookingEmailStatus } from "@/lib/types";
import { getMeetingUrl } from "@/lib/bookings";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { toEmailedBooking } from "@/lib/actions/bookings/emailed-booking";
import {
  BOOKING_TRANSITIONS,
  bookingEmailStatusSchema,
} from "@/lib/actions/bookings/transitions";

/** The standard email for moving a booking to a status, to edit before sending it. */
export async function getBookingEmailDraft(
  guidInput: string,
  statusInput: BookingEmailStatus,
): Promise<
  | { success: true; draft: BookingEmailDraft }
  | { success: false; error: string }
> {
  const teacher = await requireBookingManager();
  const guid = parseOrThrow(guidSchema, guidInput);
  const status = parseOrThrow(bookingEmailStatusSchema, statusInput);
  const from = BOOKING_TRANSITIONS[status];

  const [row] = await db
    .select({
      guid: bookings.guid,
      startsAt: bookings.startsAt,
      name: bookings.name,
      email: bookings.email,
      locale: bookings.locale,
    })
    .from(bookings)
    .where(
      and(
        eq(bookings.guid, guid),
        eq(bookings.organizationGuid, teacher.organizationGuid),
        inArray(bookings.status, from),
      ),
    );
  if (!row) {
    return {
      success: false,
      error: (await getDictionary()).bookings.actionFailed,
    };
  }
  const meetingUrl =
    status === "confirmed"
      ? await getMeetingUrl(teacher.organizationGuid)
      : null;
  return {
    success: true,
    draft: bookingStatusDraft({
      booking: toEmailedBooking(row),
      status,
      meetingUrl,
    }),
  };
}
