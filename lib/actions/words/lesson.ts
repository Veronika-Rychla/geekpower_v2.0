import { sql } from "@/app/database";

/** Throws unless the lesson, when there is one, belongs to the org. */
export async function assertLessonInOrg(
  lessonGuid: string | null,
  organizationGuid: string,
): Promise<void> {
  if (!lessonGuid) return;
  const [row] = await sql`
    SELECT 1 FROM content.lessons
    WHERE guid = ${lessonGuid} AND organization_guid = ${organizationGuid}
  `;
  if (!row) {
    throw new Error("Not found");
  }
}
