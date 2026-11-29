// What visitors of the public website send, for the main org's teachers.
import "server-only";

import type { ContactFormInput } from "@/lib/contact";
import { formatDateTime } from "@/lib/dates";
import { fill } from "@/lib/i18n";
import type { Booking } from "@/lib/types";
import { deliver } from "../deliver";

export function notifyContactMessage({ name, message }: ContactFormInput) {
  return deliver("contact_message", null, (t) => ({
    title: t.contact_message.title,
    body: fill(t.contact_message.body, { name, message }),
    url: "/dashboard",
  }));
}

export function notifyBookingRequest({ name, startsAt }: Booking) {
  return deliver("booking_request", null, (t, locale) => ({
    title: t.booking_request.title,
    body: fill(t.booking_request.body, {
      name,
      date: formatDateTime(startsAt, locale),
    }),
    url: "/bookings",
  }));
}
