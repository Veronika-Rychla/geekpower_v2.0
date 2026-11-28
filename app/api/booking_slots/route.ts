import { getBookableSlots } from "@/lib/bookings";
import {
  publicJson,
  publicPreflight,
  rejectIfRateLimited,
} from "@/lib/public-api";

/**
 * GET /api/booking_slots
 * Public, no authentication. Responds 200 with { slots: string[] }: the ISO start times of
 * 60-min lessons a visitor can book now (next 4 weeks), soonest first. Never cached, so a
 * slot someone just booked disappears at once.
 */
export async function GET(request: Request) {
  const limited = rejectIfRateLimited(request);
  if (limited) return limited;

  const slots = await getBookableSlots();
  return publicJson(request, { slots }, 200, { cache: false });
}

export function OPTIONS(request: Request) {
  return publicPreflight(request);
}
