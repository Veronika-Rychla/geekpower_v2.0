import "server-only";

import { z } from "zod";
import { BOOKING_COURSES, BOOKING_LEVELS, BOOKING_GOALS } from "@/lib/types";
import { locales } from "@/lib/i18n";

export const bookingFormSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  course: z.enum(BOOKING_COURSES),
  level: z.enum(BOOKING_LEVELS).nullable().default(null),
  goals: z
    .array(z.enum(BOOKING_GOALS))
    .max(BOOKING_GOALS.length)
    .default([])
    .transform((goals) => [...new Set(goals)]),
  message: z.string().trim().max(5000).default(""),
  startsAt: z.iso.datetime({ offset: true }),
  locale: z.enum(locales).default("cs"),
});

export type BookingFormInput = z.infer<typeof bookingFormSchema>;
