"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";

import { sql } from "@/app/database";
import { requireUser } from "@/lib/guards";
import { notifyBugReported } from "@/lib/notifications";
import { hasAdminAccess } from "@/lib/utils";
import { errorMessages, parseForForm } from "@/lib/actions/input";
import { bugReportSchema, type BugReportInput } from "./schema";

/** A student or teacher reports a bug; the Admins get a push notification. */
export async function createBugReport(
  input: BugReportInput,
): Promise<{ success: true } | { error: string }> {
  const user = await requireUser();
  if (hasAdminAccess(user.role)) {
    throw new Error("Not authorized");
  }
  const parsed = parseForForm(bugReportSchema(await errorMessages()), input);
  if ("error" in parsed) {
    return parsed;
  }
  const { title, description, screenshots, pageUrl, userAgent } = parsed.data;

  const [row] = await sql`
    WITH reporter AS (
      SELECT guid, organization_guid, concat_ws(' ', first_name, last_name) AS name
      FROM users WHERE guid = ${user.guid}
    ), inserted AS (
      INSERT INTO bug_reports
        (reporter_guid, organization_guid, title, description, screenshots, page_url, user_agent)
      SELECT guid, organization_guid, ${title}, ${description}, ${screenshots}::text[],
        ${pageUrl}, ${userAgent}
      FROM reporter
      RETURNING guid
    )
    SELECT inserted.guid, reporter.name FROM inserted, reporter
  `;

  after(() => notifyBugReported({ title, reporterName: row.name as string }));
  revalidatePath("/bug-reports");
  revalidatePath("/dashboard");
  return { success: true };
}
