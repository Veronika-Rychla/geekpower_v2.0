import "server-only";

import { sql } from "@/app/database";

/** The org's permanent video-call link, sent in booking confirmations; null when none is saved. */
export async function getMeetingUrl(
  organizationGuid: string,
): Promise<string | null> {
  const [row] = await sql`
    SELECT meeting_url FROM organizations WHERE guid = ${organizationGuid}
  `;
  return (row?.meeting_url as string | null | undefined) ?? null;
}
