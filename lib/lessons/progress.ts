import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import {
  courseProgress,
  interactions,
  lessonProgress,
  sublessonProgress,
} from "@/lib/db/schema";
import { toIsoOrNull } from "@/lib/dates";

/** Courses unlocked for this user, by course guid, with when. */
export async function getUnlockedCourses(
  userGuid: string,
): Promise<Map<string, string | null>> {
  const rows = await db
    .select({ guid: courseProgress.courseGuid, at: courseProgress.unlockedAt })
    .from(courseProgress)
    .where(eq(courseProgress.userGuid, userGuid));
  return new Map(rows.map((row) => [row.guid, toIsoOrNull(row.at)]));
}

/** Lessons unlocked for this user, by lesson guid, with when. They count only in an unlocked course. */
export async function getUnlockedLessons(
  userGuid: string,
): Promise<Map<string, string | null>> {
  const rows = await db
    .select({ guid: lessonProgress.lessonGuid, at: lessonProgress.unlockedAt })
    .from(lessonProgress)
    .where(eq(lessonProgress.userGuid, userGuid));
  return new Map(rows.map((row) => [row.guid, toIsoOrNull(row.at)]));
}

/** Completed sections of this user, by sublesson guid. */
export async function getSublessonCompletion(
  userGuid: string,
): Promise<Map<string, string | null>> {
  const rows = await db
    .select({
      guid: sublessonProgress.sublessonGuid,
      at: sublessonProgress.completedAt,
    })
    .from(sublessonProgress)
    .where(eq(sublessonProgress.userGuid, userGuid));
  return new Map(rows.map((row) => [row.guid, toIsoOrNull(row.at)]));
}

/** This user's saved responses for every interactive block in a section, keyed by interaction id. */
export async function getInteractions(
  userGuid: string,
  sublessonGuid: string,
): Promise<Record<string, { type: string; response: unknown }>> {
  const rows = await db
    .select({
      id: interactions.interactionId,
      type: interactions.type,
      response: interactions.response,
    })
    .from(interactions)
    .where(
      and(
        eq(interactions.userGuid, userGuid),
        eq(interactions.sublessonGuid, sublessonGuid),
      ),
    );
  return Object.fromEntries(
    rows.map(({ id, type, response }) => [id, { type, response }]),
  );
}
