import "server-only";

import { sql } from "@/app/database";
import { BOOKING_MIN_NOTICE_HOURS, BOOKING_WINDOW_DAYS } from "./constants";
import { toIso } from "@/lib/dates";

/** Start times (ISO) a visitor can book now, soonest first. */
export async function getBookableSlots(): Promise<string[]> {
  const rows = await sql`
    SELECT a.starts_at
    FROM booking_availability a
    JOIN organizations o ON o.guid = a.organization_guid AND o.is_main
    WHERE a.starts_at >= now() + make_interval(hours => ${BOOKING_MIN_NOTICE_HOURS})
      AND a.starts_at < now() + make_interval(days => ${BOOKING_WINDOW_DAYS})
      AND EXISTS (
        SELECT 1 FROM booking_availability n
        WHERE n.organization_guid = a.organization_guid AND n.starts_at = a.starts_at + interval '30 minutes'
      )
      AND NOT EXISTS (
        SELECT 1 FROM bookings b
        WHERE b.organization_guid = a.organization_guid
          AND b.status IN ('pending', 'confirmed')
          AND tstzrange(b.starts_at, b.starts_at + interval '1 hour') && tstzrange(a.starts_at, a.starts_at + interval '1 hour')
      )
    ORDER BY a.starts_at
  `;
  return rows.map((row) => toIso(row.starts_at));
}
