"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/app/database";
import { requireBookingManager } from "@/lib/guards";
import { addDays, isDateString, pragueTimeToIso, weekStart } from "@/lib/dates";
import { AVAILABILITY_CELL_MINUTES } from "@/lib/types";
import { parseOrThrow } from "@/lib/actions/input";

const MAX_WEEK_CELLS = (7 * 24 * 60) / AVAILABILITY_CELL_MINUTES;

/**
 * Replaces the open half hours of the week starting on the Monday `weekInput` ("YYYY-MM-DD",
 * Prague). Cells under an active booking stay open whatever the grid sent, so saving can't
 * pull the time out from under a booked lesson.
 */
export async function setWeekAvailability(
  weekInput: string,
  cellsInput: string[],
): Promise<{ success: true }> {
  const teacher = await requireBookingManager();
  if (!isDateString(weekInput) || weekStart(weekInput) !== weekInput) {
    throw new Error("Invalid input");
  }
  const cells = parseOrThrow(
    z.array(z.iso.datetime({ offset: true })).max(MAX_WEEK_CELLS),
    cellsInput,
  );
  const from = pragueTimeToIso(weekInput, 0, 0);
  const to = pragueTimeToIso(addDays(weekInput, 7), 0, 0);
  const normalized = [...new Set(cells.map((c) => new Date(c).toISOString()))];
  if (
    normalized.some(
      (c) =>
        c < from ||
        c >= to ||
        new Date(c).getUTCMinutes() % AVAILABILITY_CELL_MINUTES !== 0 ||
        new Date(c).getUTCSeconds() !== 0,
    )
  ) {
    throw new Error("Invalid input");
  }
  const org = teacher.organizationGuid;

  await sql.transaction([
    sql`
      DELETE FROM booking_availability a
      WHERE a.organization_guid = ${org}
        AND a.starts_at >= ${from}::timestamptz AND a.starts_at < ${to}::timestamptz
        AND NOT EXISTS (
          SELECT 1 FROM bookings b
          WHERE b.organization_guid = a.organization_guid AND b.status IN ('pending', 'confirmed')
            AND a.starts_at >= b.starts_at AND a.starts_at < b.starts_at + interval '1 hour'
        )
    `,
    sql`
      INSERT INTO booking_availability (organization_guid, starts_at, created_by)
      SELECT ${org}, cell, ${teacher.guid} FROM unnest(${normalized}::timestamptz[]) AS cell
      ON CONFLICT DO NOTHING
    `,
  ]);

  revalidatePath("/bookings", "layout");
  return { success: true };
}
