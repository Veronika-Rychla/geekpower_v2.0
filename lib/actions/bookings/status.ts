"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/app/database";
import { bookings } from "@/lib/db/schema";
import { requireBookingManager } from "@/lib/guards";
import { sendEmail } from "@/lib/email";
import { getDictionary } from "@/lib/dictionary";
import type { BookingEmailStatus, EmailText } from "@/lib/types";
import { getMeetingUrl } from "@/lib/bookings";
import { emailTextSchema } from "@/lib/actions/email-text-schema";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { toEmailedBooking } from "@/lib/actions/bookings/emailed-booking";
import {
  BOOKING_TRANSITIONS,
  bookingEmailStatusSchema,
} from "@/lib/actions/bookings/transitions";

/**
 * Confirms or declines a pending booking, or cancels a confirmed one; declining and
 * cancelling free the slot. The visitor is emailed after the response is sent, with the
 * teacher's `emailInput` instead of the standard wording if given.
 */
export async function setBookingStatus(
  guidInput: string,
  statusInput: BookingEmailStatus,
  emailInput?: EmailText,
): Promise<{ success: true } | { success: false; error: string }> {
  const teacher = await requireBookingManager();
  const guid = parseOrThrow(guidSchema, guidInput);
  const status = parseOrThrow(bookingEmailStatusSchema, statusInput);
  const from = BOOKING_TRANSITIONS[status];

  // Checked before the status changes, so a rejected text leaves the booking as it was
  let text: EmailText | undefined;
  if (emailInput !== undefined) {
    const parsed = emailTextSchema.safeParse(emailInput);
    if (!parsed.success) {
      return {
        success: false,
        error: (await getDictionary()).emailDialog.invalid,
      };
    }
    text = parsed.data;
  }
  // Read before the status changes too, so a failure leaves the booking as it was
  const meetingUrl =
    status === "confirmed"
      ? await getMeetingUrl(teacher.organizationGuid)
      : null;

  const [row] = await db
    .update(bookings)
    .set({ status })
    .where(
      and(
        eq(bookings.guid, guid),
        eq(bookings.organizationGuid, teacher.organizationGuid),
        inArray(bookings.status, from),
      ),
    )
    .returning({
      guid: bookings.guid,
      startsAt: bookings.startsAt,
      name: bookings.name,
      email: bookings.email,
      locale: bookings.locale,
    });
  if (!row) {
    return {
      success: false,
      error: (await getDictionary()).bookings.actionFailed,
    };
  }

  const booking = toEmailedBooking(row);
  after(() =>
    sendEmail("bookingStatus", { booking, status, meetingUrl }, { text }),
  );

  revalidatePath("/bookings", "layout");
  revalidatePath("/dashboard");
  return { success: true };
}
