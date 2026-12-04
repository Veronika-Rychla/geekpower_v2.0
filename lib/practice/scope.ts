import "server-only";

import { and, eq, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { words } from "@/lib/db/schema";
import { NO_LESSON } from "@/lib/types";

/** The start of today in Prague, as a timestamptz: where the new-card limit resets. */
export const PRAGUE_TODAY = sql`(date_trunc('day', now() AT TIME ZONE 'Europe/Prague') AT TIME ZONE 'Europe/Prague')`;

/**
 * The words a user may practise: the org's words that belong to no lesson or to a lesson
 * the user can open (`openLessonGuids`, from `getLessons(user)`), narrowed to `picked`
 * (lesson guids and `NO_LESSON`; empty: all).
 */
export function practiceWordScope(
  organizationGuid: string,
  openLessonGuids: string[],
  picked: string[] = [],
): SQL {
  const lessons =
    picked.length === 0
      ? openLessonGuids
      : openLessonGuids.filter((guid) => picked.includes(guid));
  const withoutLesson = picked.length === 0 || picked.includes(NO_LESSON);
  return and(
    eq(words.organizationGuid, organizationGuid),
    or(
      inArray(words.lessonGuid, lessons),
      withoutLesson ? isNull(words.lessonGuid) : undefined,
    ),
  )!;
}
