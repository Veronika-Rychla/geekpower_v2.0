"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { and, eq, gte, inArray, lt, notExists, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { bookingAvailability, bookings } from "@/lib/db/schema";
import { requireBookingManager } from "@/lib/guards";
import { addDays, isDateString, pragueTimeToIso, weekStart } from "@/lib/dates";
import { AVAILABILITY_CELL_MINUTES } from "@/lib/types";
import { parseOrThrow } from "@/lib/actions/input";

const MAX_WEEK_CELLS = (7 * 24 * 60) / AVAILABILITY_CELL_MINUTES;

/**
 * Replaces the open hours of the week starting on the Monday `weekInput` ("YYYY-MM-DD",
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

  const cell = bookingAvailability;
  // Every cell of the week, except those under an active booking
  const clear = db.delete(cell).where(
    and(
      eq(cell.organizationGuid, org),
      gte(cell.startsAt, sql`${from}::timestamptz`),
      lt(cell.startsAt, sql`${to}::timestamptz`),
      notExists(
        db
          .select()
          .from(bookings)
          .where(
            and(
              eq(bookings.organizationGuid, cell.organizationGuid),
              inArray(bookings.status, ["pending", "confirmed"]),
              gte(cell.startsAt, bookings.startsAt),
              lt(cell.startsAt, sql`${bookings.startsAt} + interval '1 hour'`),
            ),
          ),
      ),
    ),
  );
  // Drizzle can't insert no rows: a week with no open hours only clears.
  await (normalized.length === 0
    ? clear
    : db.batch([
        clear,
        db
          .insert(cell)
          .values(
            normalized.map((startsAt) => ({
              organizationGuid: org,
              startsAt: sql<Date>`${startsAt}::timestamptz`,
              createdBy: teacher.guid,
            })),
          )
          .onConflictDoNothing(),
      ]));

  revalidatePath("/bookings", "layout");
  return { success: true };
}
