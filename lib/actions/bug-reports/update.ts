"use server";

import { revalidatePath } from "next/cache";

import { sql } from "@/app/database";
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

  await sql`
    UPDATE bug_reports
    SET status = ${status}, admin_note = ${adminNote}, updated_at = now()
    WHERE guid = ${guid}
  `;

  revalidatePath("/bug-reports");
  revalidatePath("/dashboard");
  return { success: true };
}
