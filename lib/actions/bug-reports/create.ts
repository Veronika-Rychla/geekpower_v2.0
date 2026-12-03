"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";

import { eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { bugReports, users } from "@/lib/db/schema";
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

  // Not the Admin (checked above), so the user's org is their own.
  const [, [reporter]] = await db.batch([
    db.insert(bugReports).values({
      reporterGuid: user.guid,
      organizationGuid: user.organizationGuid,
      title,
      description,
      screenshots,
      pageUrl,
      userAgent,
    }),
    db
      .select({
        name: sql<string>`concat_ws(' ', ${users.firstName}, ${users.lastName})`,
      })
      .from(users)
      .where(eq(users.guid, user.guid)),
  ]);

  after(() => notifyBugReported({ title, reporterName: reporter.name }));
  revalidatePath("/bug-reports");
  revalidatePath("/dashboard");
  return { success: true };
}
