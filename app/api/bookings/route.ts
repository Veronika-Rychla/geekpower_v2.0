import { after } from "next/server";

import { bookingFormSchema, createBooking } from "@/lib/bookings";
import { sendEmail } from "@/lib/email";
import { notifyBookingRequest } from "@/lib/notifications";
import {
  publicJson,
  publicPreflight,
  rejectIfRateLimited,
} from "@/lib/public-api";
import { createRateLimiter } from "@/lib/rate-limit";

/** A person books a lesson a handful of times at most. */
const checkBookingRateLimit = createRateLimiter({
  limit: 5,
  windowSeconds: 600,
});

/** The fields plus a 5000-char message fit well within this. */
const MAX_BODY_BYTES = 16 * 1024;

/**
 * POST /api/bookings
 * Body (JSON): { name, email, course, level?, goals?, message?, startsAt, locale? }. Public, no authentication.
 * Responds 201 with { guid, startsAt }, 400 on invalid input, and 409 with
 * { error: "slot_taken" | "already_pending" } when the time can't be booked. A saved request
 * notifies the main org's teachers and emails the inbox and the visitor (lib/email).
 */
export async function POST(request: Request) {
  const limited = rejectIfRateLimited(request, checkBookingRateLimit);
  if (limited) return limited;

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return publicJson(request, { error: "Request body too large" }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return publicJson(request, { error: "Invalid JSON body" }, 400);
  }

  const parsed = bookingFormSchema.safeParse(body);
  if (!parsed.success) {
    return publicJson(
      request,
      {
        error: "Invalid booking",
        fields: [...new Set(parsed.error.issues.map((i) => i.path.join(".")))],
      },
      400,
    );
  }

  const result = await createBooking(parsed.data);
  if (!result.ok) {
    return publicJson(request, { error: result.error }, 409);
  }
  after(() =>
    Promise.all([
      notifyBookingRequest(result.booking),
      sendEmail("bookingToInbox", result.booking),
      sendEmail("bookingReceived", result.booking),
    ]),
  );
  return publicJson(
    request,
    { guid: result.booking.guid, startsAt: result.booking.startsAt },
    201,
  );
}

export function OPTIONS(request: Request) {
  return publicPreflight(request);
}
