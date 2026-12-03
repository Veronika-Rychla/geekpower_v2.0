"use server";

import { revalidatePath } from "next/cache";

import { eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { bugReports } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { bugStatusSchema, type BugStatusInput } from "./schema";

/** The Admin sets a report's status and note. Reports from every org are the Admin's. */
export async function updateBugReport(
  guidInput: string,
  input: BugStatusInput,
): Promise<{ success: true }> {
  await requireAdmin();
  const guid = parseOrThrow(guidSchema, guidInput);
  const { status, adminNote } = parseOrThrow(bugStatusSchema, input);

  await db
    .update(bugReports)
    .set({ status, adminNote, updatedAt: sql`now()` })
    .where(eq(bugReports.guid, guid));

  revalidatePath("/bug-reports");
  revalidatePath("/dashboard");
  return { success: true };
}
