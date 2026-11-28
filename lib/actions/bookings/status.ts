"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { sql } from "@/app/database";
import { requireBookingManager } from "@/lib/guards";
import { sendBookingStatusEmail } from "@/lib/email";
import { getDictionary } from "@/lib/dictionary";
import {
  BOOKING_EMAIL_MESSAGE_MAX_LENGTH,
  BOOKING_EMAIL_SIGNATURE_MAX_LENGTH,
  BOOKING_EMAIL_SUBJECT_MAX_LENGTH,
  type BookingEmailText,
} from "@/lib/types";
import { getMeetingUrl } from "@/lib/bookings";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { toEmailedBooking } from "@/lib/actions/bookings/emailed-booking";

/** Which status each teacher action moves a booking from. */
const BOOKING_TRANSITIONS = {
  confirmed: ["pending"],
  declined: ["pending"],
  cancelled: ["confirmed"],
} as const;

const bookingEmailSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(1)
    .max(BOOKING_EMAIL_SUBJECT_MAX_LENGTH)
    .regex(/^[^\r\n]*$/),
  message: z.string().trim().min(1).max(BOOKING_EMAIL_MESSAGE_MAX_LENGTH),
  signature: z.string().trim().max(BOOKING_EMAIL_SIGNATURE_MAX_LENGTH),
});

/**
 * Confirms or declines a pending booking, or cancels a confirmed one; declining and
 * cancelling free the slot. The visitor is emailed after the response is sent; a
 * confirmation uses the teacher's `emailInput` instead of the standard wording if given.
 */
export async function setBookingStatus(
  guidInput: string,
  statusInput: keyof typeof BOOKING_TRANSITIONS,
  emailInput?: BookingEmailText,
): Promise<{ success: true } | { success: false; error: string }> {
  const teacher = await requireBookingManager();
  const guid = parseOrThrow(guidSchema, guidInput);
  const status = parseOrThrow(
    z.enum(["confirmed", "declined", "cancelled"]),
    statusInput,
  );
  const from = [...BOOKING_TRANSITIONS[status]];

  // Checked before the status changes, so a rejected text leaves the request pending
  let text: BookingEmailText | undefined;
  if (status === "confirmed" && emailInput !== undefined) {
    const parsed = bookingEmailSchema.safeParse(emailInput);
    if (!parsed.success) {
      return {
        success: false,
        error: (await getDictionary()).bookings.email.invalid,
      };
    }
    text = parsed.data;
  }
  // Read before the status changes too, so a failure leaves the request pending
  const meetingUrl =
    status === "confirmed"
      ? await getMeetingUrl(teacher.organizationGuid)
      : null;

  const [row] = await sql`
    UPDATE bookings SET status = ${status}
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid} AND status = ANY(${from}::text[])
    RETURNING guid, starts_at, name, email, locale
  `;
  if (!row) {
    return {
      success: false,
      error: (await getDictionary()).bookings.actionFailed,
    };
  }

  const booking = toEmailedBooking(row);
  after(async () => {
    try {
      await sendBookingStatusEmail(booking, status, { meetingUrl, text });
    } catch (error) {
      console.error("[bookings] status email failed", error);
    }
  });

  revalidatePath("/bookings", "layout");
  revalidatePath("/dashboard");
  return { success: true };
}
