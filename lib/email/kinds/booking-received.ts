import "server-only";

import type { Booking } from "@/lib/types";
import { fill } from "@/lib/i18n";
import type { EmailContent } from "../types";
import { greeted, lessonTime, textsFor } from "./common";

/** The visitor's "the time is held, I'll confirm it", in the language they booked in. */
export function bookingReceived(booking: Booking): EmailContent {
  const t = textsFor(booking.locale);
  const e = t.bookingReceived;
  const vars = lessonTime(booking.startsAt, booking.locale);
  return {
    to: booking.email,
    subject: fill(e.subject, vars),
    message: greeted(booking.locale, booking.name, fill(e.body, vars), e.next),
    signature: t.common.veronikaSignature,
  };
}
