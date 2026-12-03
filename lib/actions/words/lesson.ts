import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { lessons } from "@/lib/db/schema";

/** Throws unless the lesson, when there is one, belongs to the org. */
export async function assertLessonInOrg(
  lessonGuid: string | null,
  organizationGuid: string,
): Promise<void> {
  if (!lessonGuid) return;
  const [row] = await db
    .select({ guid: lessons.guid })
    .from(lessons)
    .where(
      and(
        eq(lessons.guid, lessonGuid),
        eq(lessons.organizationGuid, organizationGuid),
      ),
    );
  if (!row) {
    throw new Error("Not found");
  }
}
