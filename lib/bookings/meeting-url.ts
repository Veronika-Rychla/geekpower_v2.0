import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { organizations } from "@/lib/db/schema";

/** The org's permanent video-call link, sent in booking confirmations; null when none is saved. */
export async function getMeetingUrl(
  organizationGuid: string,
): Promise<string | null> {
  const [row] = await db
    .select({ meetingUrl: organizations.meetingUrl })
    .from(organizations)
    .where(eq(organizations.guid, organizationGuid));
  return row?.meetingUrl ?? null;
}
